// utils/downloadClient.js
import { saveAs } from "file-saver";

/**
 * Firebase Storage URL'lerini (getDownloadURL sonucu) zipsiz indirir.
 * Content-Length varsa % ilerleme, yoksa belirsiz mod.
 */
export async function downloadFile(url, filename, onProgress) {
  try {
    const resp = await fetch(url, {
      method: "GET",
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
    });

    if (!resp.ok) {
      const t = await resp.text().catch(() => "");
      throw new Error(t || `İndirme başarısız: ${resp.status}`);
    }

    const totalHeader =
      resp.headers.get("Content-Length") || resp.headers.get("content-length");
    const total = totalHeader ? parseInt(totalHeader, 10) : 0;

    const reader = resp.body?.getReader();
    if (!reader) {
      const blob = await resp.blob();
      saveAs(blob, filename || "download");
      onProgress?.({ received: blob.size, total: blob.size });
      return;
    }

    let received = 0;
    const chunks = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.byteLength;
      onProgress?.({ received, total: total || 0 });
    }

    const blob = new Blob(chunks, {
      type: resp.headers.get("Content-Type") || "application/octet-stream",
    });
    saveAs(blob, filename || "download");
  } catch (err) {
    console.error("downloadFile error:", err);
    throw err;
  }
}