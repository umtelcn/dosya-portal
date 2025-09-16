// components/DownloadQueue.js
"use client";

import React, { useCallback, useMemo, useState } from "react";
import { downloadManySequential } from "@/utils/downloadClient";

/**
 * props:
 *  - files: [{ id, name, url }, ...]  // Firebase'den gelen listeden dönüştürülmüş
 *  - selectedIds: Set<string>         // seçilenler
 *  - onMarkDownloaded?: (id) => void  // indirilenleri etiketlemek için
 */
export default function DownloadQueue({ files, selectedIds, onMarkDownloaded }) {
  const [progressMap, setProgressMap] = useState({}); // {id: {received, total}}
  const [statusMap, setStatusMap] = useState({});     // {id: "pending" | "downloading" | "done" | "error"}
  const [running, setRunning] = useState(false);

  const items = useMemo(() => {
    const targets = selectedIds?.size
      ? files.filter((f) => selectedIds.has(f.id))
      : files; // hiç seçim yoksa “tümünü indir”
    return targets.map((f) => ({ id: f.id, name: f.name, url: f.url }));
  }, [files, selectedIds]);

  const startDownloads = useCallback(async () => {
    if (!items.length || running) return;
    setRunning(true);

    // başlat: pending
    const initialStatus = {};
    items.forEach((it) => (initialStatus[it.id] = "pending"));
    setStatusMap(initialStatus);

    await downloadManySequential(
      items,
      (item, p) => {
        // state: downloading + ilerleme
        setStatusMap((s) => ({ ...s, [item.id]: "downloading" }));
        setProgressMap((m) => ({ ...m, [item.id]: { received: p.received, total: p.total } }));
      },
      (item, err) => {
        setStatusMap((s) => ({ ...s, [item.id]: err ? "error" : "done" }));
        if (!err) onMarkDownloaded?.(item.id);
      }
    );

    setRunning(false);
  }, [items, running, onMarkDownloaded]);

  return (
    <div className="space-y-3">
      <button
        onClick={startDownloads}
        disabled={!items.length || running}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        {selectedIds?.size ? "Seçilenleri İndir" : "Tümünü İndir"}
      </button>

      {items.map((it) => {
        const pr = progressMap[it.id];
        const st = statusMap[it.id];
        const pct = pr?.total ? Math.round((pr.received / pr.total) * 100) : null;

        return (
          <div key={it.id} className="rounded-md border p-3 bg-white">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-800">{it.name}</p>
                <p className="text-xs text-slate-500">{st || "hazır"}</p>
              </div>
              <div className="w-40 text-right">
                {pct !== null ? (
                  <span className="text-sm text-slate-700">{pct}%</span>
                ) : st === "downloading" ? (
                  <span className="text-sm text-slate-500">indiriliyor…</span>
                ) : null}
              </div>
            </div>

            {/* ilerleme barı */}
            <div className="mt-2 h-2 w-full overflow-hidden rounded bg-slate-200">
              {pct !== null ? (
                <div
                  className="h-2 bg-emerald-600 transition-all"
                  style={{ width: `${pct}%` }}
                />
              ) : st === "downloading" ? (
                <div className="h-2 w-1/3 animate-pulse bg-emerald-600" />
              ) : null}
            </div>

            {st === "done" && (
              <p className="mt-2 text-xs text-emerald-700">İndirildi ✓</p>
            )}
            {st === "error" && (
              <p className="mt-2 text-xs text-rose-700">İndirme hatası</p>
            )}
          </div>
        );
      })}
    </div>
  );
}