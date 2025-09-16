// components/DesktopSharePage.js
"use client";

import React from "react";
import ProVideoPlayer from "@/components/ProVideoPlayer";

function IconCheckbox({ checked, className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="2" fill={checked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5"/>
      {checked ? <path d="M8 12l3 3 5-6" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/> : null}
    </svg>
  );
}

function IconDownload({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export default function DesktopSharePage({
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
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Modern glassmorphism header */}
      <div className="sticky top-0 z-10 bg-white/70 backdrop-blur-xl border-b border-white/20 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                {share?.name || share?.id || "Paylaşım"}
              </h1>
              {shareUrl && (
                <div className="flex items-center gap-3 mt-2">
                  <code className="text-xs text-gray-500 bg-gray-100/80 backdrop-blur px-3 py-1.5 rounded-lg border border-gray-200/50">
                    {shareUrl}
                  </code>
                  <button
                    onClick={async () => {
                      try { await navigator.clipboard.writeText(shareUrl); } catch {}
                    }}
                    className="text-xs text-gray-600 hover:text-gray-900 px-2 py-1 rounded-md hover:bg-gray-100/50 transition-all"
                  >
                    Kopyala
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={selectAll}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100/50 rounded-lg transition-all"
              >
                Hepsini Seç
              </button>
              <button
                onClick={clearSel}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100/50 rounded-lg transition-all"
              >
                Temizle
              </button>
              <button
                onClick={downloadSelected}
                className="px-5 py-2 text-sm bg-gradient-to-r from-gray-900 to-gray-700 text-white rounded-lg hover:from-gray-800 hover:to-gray-600 disabled:opacity-50 transition-all duration-300 shadow-md hover:shadow-lg"
                disabled={!share?.files?.length}
              >
                {selectedIds.size ? "Seçilenleri İndir" : "Tümünü İndir"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content grid */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {!share?.files?.length ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Bu paylaşımda henüz dosya yok.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {share.files.map((f) => {
              const st = statusMap[f.id] || "idle";
              const pr = progressMap[f.id];
              const pct = pr?.total ? Math.round((pr.received / pr.total) * 100) : null;
              const isSelected = selectedIds.has(f.id);

              return (
                <div key={f.id} className={`bg-white/80 backdrop-blur-sm rounded-xl overflow-hidden transition-all duration-500 ${
                  isSelected ? "ring-2 ring-blue-400 shadow-xl shadow-blue-400/30 scale-[1.02]" :
                  st === "done" ? "ring-2 ring-emerald-400 shadow-xl shadow-emerald-400/30" :
                  "border border-gray-200/60 hover:shadow-lg hover:shadow-black/5"
                }`}>
                  {/* Media with overlay controls */}
                  <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden rounded-xl">
                    {f.type === "video" ? (
                      <ProVideoPlayer src={f.url} />
                    ) : (
                      <img
                        src={f.url}
                        alt={f.name}
                        className="w-full h-auto"
                        style={{ objectFit: "contain" }}
                      />
                    )}
                    
                    {/* Overlay controls - top */}
                    <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 via-black/20 to-transparent p-4">
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => toggleOne(f.id)}
                          className={`w-9 h-9 flex items-center justify-center rounded-xl backdrop-blur-sm transition-all duration-300 ${
                            isSelected ? "bg-blue-500/90 text-white shadow-lg shadow-blue-500/50 scale-110" : "bg-white/20 text-white hover:bg-white/30 hover:scale-105"
                          }`}
                        >
                          <IconCheckbox checked={isSelected} className="w-5 h-5" />
                        </button>

                        <button
                          onClick={() => downloadOne(f)}
                          className={`w-9 h-9 flex items-center justify-center rounded-xl backdrop-blur-sm transition-all duration-300 disabled:opacity-50 ${
                            st === "done" ? "bg-emerald-500/90 text-white shadow-lg shadow-emerald-500/50" : "bg-white/20 text-white hover:bg-white/30 hover:scale-105"
                          }`}
                          disabled={st === "downloading"}
                        >
                          <IconDownload className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Progress bar - bottom */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-4">
                      <div className="text-sm text-white/90 mb-3 truncate font-medium">
                        {f.name}
                      </div>
                      
                      <div className="w-full bg-white/20 rounded-full h-2 backdrop-blur-sm">
                        {st === "downloading" && pct === null ? (
                          <div className="bg-gradient-to-r from-emerald-400 to-emerald-500 h-2 rounded-full animate-pulse w-1/3 shadow-sm" />
                        ) : pct !== null ? (
                          <div className="bg-gradient-to-r from-emerald-400 to-emerald-500 h-2 rounded-full transition-all duration-500 shadow-sm" style={{ width: `${pct}%` }} />
                        ) : st === "done" ? (
                          <div className="bg-gradient-to-r from-emerald-400 to-emerald-500 h-2 rounded-full w-full shadow-sm" />
                        ) : st === "error" ? (
                          <div className="bg-gradient-to-r from-red-400 to-red-500 h-2 rounded-full w-full shadow-sm" />
                        ) : (
                          <div className="bg-white/20 h-2 rounded-full" />
                        )}
                      </div>

                      {(st === "done" || st === "error" || pct !== null) && (
                        <div className="text-xs text-white/70 mt-2 font-medium">
                          {st === "done" ? "İndirildi ✓" : st === "error" ? "Hata" : `${pct}%`}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}