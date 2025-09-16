// functions/index.js
const { onRequest } = require("firebase-functions/v2/https");
const { onObjectFinalized } = require("firebase-functions/v2/storage"); // <-- v2 storage tetikleyicisi
const logger = require("firebase-functions/logger");
const admin = require("firebase-admin");
const archiver = require("archiver");

const path = require("path");
const os = require("os");
const fs = require("fs");
const ffmpeg = require("fluent-ffmpeg");
const ffmpegStatic = require("ffmpeg-static");

admin.initializeApp();
const db = admin.firestore();
const bucket = admin.storage().bucket();

// ffmpeg binary yolunu ayarla
ffmpeg.setFfmpegPath(ffmpegStatic);

// ----------------- 1) ZIP OLUŞTURMA -----------------
exports.createZip = onRequest(
  { region: "us-central1", cors: true }, // <-- kendi bölgeni buraya yazabilirsin
  async (req, res) => {
    if (req.method !== "POST") {
      return res.status(405).send("Method Not Allowed");
    }

    try {
      const payload = req.body && req.body.data ? req.body.data : {};
      const { shareId, filesToZip } = payload;

      if (!shareId) {
        return res.status(400).send("shareId eksik.");
      }

      const docRef = db.collection("shares").doc(shareId);
      const docSnap = await docRef.get();
      if (!docSnap.exists) {
        return res.status(404).send("Paylaşım bulunamadı.");
      }

      const allFiles = docSnap.data().files || [];
      const filesToProcess =
        Array.isArray(filesToZip) && filesToZip.length > 0
          ? allFiles.filter((f) => filesToZip.includes(f.name))
          : allFiles;

      if (filesToProcess.length === 0) {
        return res.status(400).send("Ziplenecek dosya bulunamadı.");
      }

      const zipFileName = `zips/${shareId}-${Date.now()}.zip`;
      const zipFile = bucket.file(zipFileName);

      const archive = archiver("zip", { zlib: { level: 9 } });
      const stream = zipFile.createWriteStream({
        resumable: false,
        contentType: "application/zip",
      });

      const streamDone = new Promise((resolve, reject) => {
        stream.on("finish", resolve);
        stream.on("close", resolve);
        stream.on("error", reject);
        archive.on("error", reject);
      });

      archive.pipe(stream);

      for (const file of filesToProcess) {
        if (!file?.path || !file?.name) continue;
        archive.append(bucket.file(file.path).createReadStream(), {
          name: file.name,
        });
      }

      archive.finalize();
      await streamDone;

      const [url] = await zipFile.getSignedUrl({
        action: "read",
        expires: "2030-01-01",
      });

      res.json({ data: { zipUrl: url } });
    } catch (err) {
      logger.error("ZIP oluşturma hatası:", err);
      res.status(500).send("Internal Server Error");
    }
  }
);

// ----------------- 2) THUMBNAIL OLUŞTURMA -----------------
exports.generateThumbnail = onObjectFinalized(
  { region: "us-central1", memory: "1GiB", timeoutSeconds: 180 },
  async (event) => {
    const object = event.data;
    const filePath = object.name;
    const contentType = object.contentType;
    const bucket = admin.storage().bucket(object.bucket);

    // sadece video dosyaları
    const looksLikeVideo = /\.(mp4|mov|m4v|webm|mkv)$/i.test(filePath || "");
    if (!contentType?.startsWith("video/") && !looksLikeVideo) {
      return logger.info("Video değil, atlanıyor:", { contentType, filePath });
    }
    if (filePath.startsWith("thumbnails/")) {
      return logger.info("Bu zaten thumbnail, atlanıyor:", filePath);
    }

    const parts = filePath.split("/");
    if (parts.length < 3 || parts[0] !== "uploads") {
      return logger.warn("Beklenmedik dosya yolu formatı:", filePath);
    }
    const shareId = parts[1];
    const fileName = parts[2];

    const tempFilePath = path.join(os.tmpdir(), fileName);
    const thumbFileName = `thumb_${path.parse(fileName).name}.png`;
    const tempThumbPath = path.join(os.tmpdir(), thumbFileName);

    try {
      await bucket.file(filePath).download({ destination: tempFilePath });

      await new Promise((resolve, reject) => {
        ffmpeg(tempFilePath)
          .on("end", resolve)
          .on("error", reject)
          .screenshots({
            timestamps: ["1"],
            filename: thumbFileName,
            folder: os.tmpdir(),
            size: "320x?",
          });
      });

      const thumbStoragePath = `thumbnails/${shareId}/${thumbFileName}`;
      await bucket.upload(tempThumbPath, {
        destination: thumbStoragePath,
        metadata: { contentType: "image/png" },
      });

      const [thumbUrl] = await bucket
        .file(thumbStoragePath)
        .getSignedUrl({ action: "read", expires: "2030-01-01" });

      const docRef = db.collection("shares").doc(shareId);
      const snap = await docRef.get();
      if (!snap.exists) return;

      const data = snap.data();
      const updatedFiles = (data.files || []).map((f) =>
        f.name === fileName ? { ...f, thumbnailUrl: thumbUrl } : f
      );

      await docRef.update({ files: updatedFiles });
    } catch (err) {
      logger.error("Thumbnail hatası:", err);
    } finally {
      if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
      if (fs.existsSync(tempThumbPath)) fs.unlinkSync(tempThumbPath);
    }
  }
);