// app/paylas/[id]/page.js
"use client";

import React, { useEffect, useMemo, useState, use } from "react";
import { db } from "@/lib/firebaseConfig";
import { doc, onSnapshot } from "firebase/firestore";
import { downloadFile } from "@/utils/downloadClient";
import DesktopSharePage from "@/components/DesktopSharePage";
import MobileSharePage from "@/components/MobileSharePage";

export default function SharePage({ params }) {
  // Next 15: params bir Promise olabilir → unwrap
  const resolved = typeof params?.then === "function" ? use(params) : params;
  const shareId = resolved?.id;

  const [share, setShare] = useState(null);
  const [absoluteUrl, setAbsoluteUrl] = useState("");

  // seçim, durum, ilerleme
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [statusMap, setStatusMap] = useState({});   // {id: "idle" | "downloading" | "done" | "error"}
  const [progressMap, setProgressMap] = useState({}); // {id: {received, total}}

  useEffect(() => {
    if (typeof window !== "undefined") setAbsoluteUrl(window.location.origin);
  }, []);

  // Firestore’dan dinleme
  useEffect(() => {
    if (!shareId) return;
    const ref = doc(db, "shares", shareId);
    const off = onSnapshot(ref, (snap) => {
      if (!snap.exists()) {
        setShare(null);
      } else {
        const data = snap.data();
        const files = (data?.files || []).map((f, idx) => ({
          id: f.path || `${shareId}-${idx}`,
          name: f.name,
          url: f.url,
          type: f.type || (f.name?.match(/\.(mp4|mov|m4v|webm|mkv)$/i) ? "video" : "image"),
        }));
        setShare({
          id: shareId,
          name: data?.name || shareId,
          files,
        });
      }
    });
    return () => off();
  }, [shareId]);

  const shareUrl = useMemo(() => {
    if (!absoluteUrl || !shareId) return "";
    return `${absoluteUrl}/paylas/${shareId}`;
  }, [absoluteUrl, shareId]);

  // ---- seçim işlemleri
  const toggleOne = (id) => {
    setSelectedIds((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };
  const selectAll = () => {
    if (!share?.files?.length) return;
    setSelectedIds(new Set(share.files.map((f) => f.id)));
  };
  const clearSel = () => setSelectedIds(new Set());

  // ---- tek dosya indir
  const downloadOne = async (file) => {
    setStatusMap((s) => ({ ...s, [file.id]: "downloading" }));
    try {
      await downloadFile(file.url, file.name, (p) =>
        setProgressMap((m) => ({ ...m, [file.id]: p }))
      );
      setStatusMap((s) => ({ ...s, [file.id]: "done" }));
    } catch {
      setStatusMap((s) => ({ ...s, [file.id]: "error" }));
    }
  };

  // ---- seçilenleri (ya da hiç seçim yoksa tümünü) sırayla indir (zipsiz)
  const downloadSelected = async () => {
    const targets = selectedIds.size
      ? share.files.filter((f) => selectedIds.has(f.id))
      : share.files;
    for (const f of targets) {
      if (statusMap[f.id] === "done") continue;
      // her indirmeyi bekleyerek sıraya koyuyoruz
      // eslint-disable-next-line no-await-in-loop
      await downloadOne(f);
    }
  };

  const commonProps = {
    share,
    shareUrl,
    selectedIds,
    statusMap,
    progressMap,
    toggleOne,
    selectAll,
    clearSel,
    downloadOne,
    downloadSelected,
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Mobil görünüm (≤ md) */}
      <div className="block md:hidden">
        <MobileSharePage {...commonProps} />
      </div>
      {/* Desktop görünüm (≥ md) */}
      <div className="hidden md:block">
        <DesktopSharePage {...commonProps} />
      </div>
    </main>
  );
}