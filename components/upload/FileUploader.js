"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { doc, setDoc, updateDoc, arrayUnion } from "firebase/firestore";
import { storage, db } from "@/lib/firebaseConfig";
import { useRouter } from "next/navigation";

// İkonları içe aktar
import { UploadCloud, Upload, Loader2 } from "lucide-react";

import UploadDropzone from "./UploadDropzone";
import UploadList from "./UploadList";

/* yardımcılar */
function slugify(input) {
  return (input || "")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-_]/g, "")
    .replace(/-+/g, "-")
    .slice(0, 50);
}
function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

export default function FileUploader() {
  const router = useRouter();
  const mounted = useMounted();

  // seçilen dosyalar
  const [items, setItems] = useState([]); // [{id, file}]
  const [progressMap, setProgressMap] = useState({}); // { id: % }

  // paylaşım adı / id
  const [title, setTitle] = useState("");
  const [shareId, setShareId] = useState(""); // SSR güvenli
  const derivedId = useMemo(() => slugify(title), [title]);

  const displayId = derivedId || shareId || "(otomatik)";
  const publicLink = useMemo(() => {
    if (!mounted) return "";
    const idForLink = derivedId || shareId;
    return idForLink ? `${window.location.origin}/upload-success/${idForLink}` : "";
  }, [mounted, derivedId, shareId]);

  /* dosya ekleme/çıkarma */
  const handleFiles = useCallback((fileList) => {
    const arr = Array.from(fileList || []);
    if (arr.length === 0) return;
    setItems((prev) => [
      ...prev,
      ...arr.map((f) => ({
        id: (crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`).replace(/[^a-z0-9-]/gi, ""),
        file: f,
      })),
    ]);
  }, []);
  const removeItem = (id) => setItems((prev) => prev.filter((x) => x.id !== id));

  /* yükleme */
  const [uploading, setUploading] = useState(false);

  const startUpload = async () => {
    if (items.length === 0 || uploading) return;
    setUploading(true);

    // 1) kesin id (tek sefer)
    const finalId = derivedId || shareId || Math.random().toString(36).slice(2, 9);
    if (!shareId) setShareId(finalId);
    console.log("[UPLOAD] finalId:", finalId);

    // 2) Firestore dokümanı
    const shareRef = doc(db, "shares", finalId);
    await setDoc(
      shareRef,
      { title: title || finalId, createdAt: Date.now(), files: [] },
      { merge: true }
    );

    // 3) tüm dosyaları paralel yükle → hepsi bitince yönlendir
    await Promise.all(
      items.map(({ id, file }) => {
        return new Promise((resolve, reject) => {
          const path = `uploads/${finalId}/${file.name}`;
          const storageRef = ref(storage, path);
          const metadata = { contentType: file.type || undefined };

          const task = uploadBytesResumable(storageRef, file, metadata);

          task.on(
            "state_changed",
            (snap) => {
              const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
              setProgressMap((prev) => ({ ...prev, [id]: pct }));
            },
            (err) => {
              console.error("Yükleme hatası:", err);
              setProgressMap((prev) => ({ ...prev, [id]: 0 }));
              reject(err);
            },
            async () => {
              const url = await getDownloadURL(task.snapshot.ref);
              const type = file.type?.startsWith("video")
                ? "video"
                : file.type?.startsWith("image")
                ? "image"
                : "file";

              await updateDoc(shareRef, {
                files: arrayUnion({ name: file.name, path, url, type, size: file.size || null }),
              });

              resolve();
            }
          );
        });
      })
    );

    // 4) başarı sayfasına git
    router.push(`/upload-success/${finalId}`);
  };

  // component'in JSX kısmı (stilize edilmiş)
  return (
    <div className="min-h-screen bg-[#fffbf4]">
      <div className="container mx-auto px-4 py-12 sm:py-16 lg:py-20 max-w-4xl">
        
        {/* Başlık */}
        <div className="text-center mb-12 sm:mb-16">
          <div 
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 shadow-xl bg-[#c66200] shadow-orange-900/40"
          >
            <UploadCloud className="w-8 h-8 text-[#fffbf4]" strokeWidth={2.5} />
          </div>
          <h1 className="text-4xl font-bold mb-4 text-[#c66200]">
            Dosya Yükleme
          </h1>
          <p className="text-lg font-semibold max-w-2xl mx-auto text-[#f1b000]">
            Dosyalarınızı güvenli bir şekilde yükleyin ve paylaşım linkini alın
          </p>
        </div>

        {/* Dosya Adı Kartı */}
        <div 
          className="rounded-2xl shadow-xl border-0 p-6 sm:p-8 mb-8 bg-[#c66200] shadow-orange-900/30"
        >
          <label className="block text-xl font-bold mb-5 text-[#fffbf4]">
            Paylaşım Adı (Opsiyonel)
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="örn: tatil-fotograflari-2024"
            className="w-full px-6 py-4 border-0 rounded-xl transition-all duration-300 text-lg font-bold bg-[#fffbf4] text-[#c66200] shadow-inner shadow-black/10 placeholder:text-[#c66200]/50
                       focus:outline-none focus:ring-4 focus:ring-[#f1b000]/50"
          />
        </div>

        {/* Yükleme Alanı */}
        <div className="space-y-8">
          <UploadDropzone onFiles={handleFiles} />
          {items.length > 0 && (
            <UploadList items={items} progressMap={progressMap} onRemove={removeItem} />
          )}
        </div>

        {/* Yükle Butonu */}
        {items.length > 0 && (
          <div className="mt-12 text-center">
            <button
              onClick={startUpload}
              disabled={uploading}
              className="inline-flex items-center justify-center px-10 py-5 font-bold rounded-xl shadow-xl transform transition-all duration-300 text-xl border-0
                         bg-[#f1b000] text-[#c66200] shadow-amber-400/40
                         hover:bg-[#fff852] hover:shadow-2xl hover:shadow-amber-400/60 hover:scale-105
                         disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none disabled:hover:scale-100 disabled:hover:bg-[#f1b000] disabled:hover:shadow-xl"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                  Yükleniyor...
                </>
              ) : (
                <>
                  <Upload className="w-6 h-6 mr-3" strokeWidth={3} />
                  {items.length} Dosyayı Yükle
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}