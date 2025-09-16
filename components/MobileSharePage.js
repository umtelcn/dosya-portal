// components/MobileSharePage.js
"use client";

import React from "react";
import ProVideoPlayer from "@/components/ProVideoPlayer";

// --- İKONLAR ---
// (İkonlarda değişiklik yok)

function IconCheckbox({ checked, className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="3" fill={checked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5"/>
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

function IconUpload({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d="M12 15v-12m0 0l4 4m-4-4l-4 4M4 21h16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
// --- /İKONLAR ---


export default function MobileSharePage({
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
    <div className="min-h-screen bg-gray-100 pb-28">
      
      {/* BAŞLIK: Gradyan yerine 'şık' beyaz tasarım */}
      <div className="sticky top-0 z-20 bg-white shadow-md border-b border-gray-200">
        <div className="px-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-0.5">Paylaşım</p>
              <h1 className="text-xl font-bold text-black truncate">
                {share?.name || share?.id || "Dosya Paylaşımı"}
              </h1>
            </div>
            
            {/* DOSYA YÜKLE BUTONU: Minimalist ikon buton olarak güncellendi */}
            <button className="ml-4 p-2.5 text-gray-700 rounded-xl hover:bg-gray-100 hover:text-black transition-all">
              <IconUpload className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-6">
        {!share?.files?.length ? (
          <div className="text-center py-16">
            <p className="text-gray-500">Bu paylaşımda henüz dosya yok.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {share.files.map((f) => {
              const st = statusMap[f.id] || "idle";
              const pr = progressMap[f.id];
              const pct = pr?.total ? Math.round((pr.received / pr.total) * 100) : null;
              const isSelected = selectedIds.has(f.id);

              return (
                <div 
                  key={f.id}
                  // VURGU RENGİ: 'Siyah' olarak güncellendi
                  className={`relative bg-white rounded-xl shadow-md border border-gray-200/50 overflow-hidden transition-all duration-300 ${
                    isSelected ? "ring-4 ring-black ring-inset shadow-xl shadow-black/20" :
                    st === "done" ? "ring-4 ring-green-500 ring-inset shadow-lg shadow-green-500/10" :
                    st === "error" ? "ring-4 ring-red-500 ring-inset shadow-lg shadow-red-500/10" :
                    "hover:shadow-lg"
                  }`}
                >
                  <div className="relative bg-gray-100 aspect-square">
                    {f.type === "video" ? (
                      <ProVideoPlayer src={f.url} />
                    ) : (
                      <img
                        src={f.url}
                        alt={f.name}
                        className="w-full h-full object-cover" 
                      />
                    )}
                  </div>
                  
                  <div className="absolute top-2.5 left-2.5 z-10">
                    <button
                      onClick={() => toggleOne(f.id)}
                      // VURGU RENGİ: 'Siyah' olarak güncellendi
                      className={`w-7 h-7 flex items-center justify-center rounded-lg backdrop-blur-sm transition-all duration-300 shadow-md ${
                        isSelected 
                          ? "bg-black text-white scale-105" 
                          : "bg-white/80 text-gray-600 hover:bg-white/100 hover:scale-105"
                      }`}
                    >
                      <IconCheckbox checked={isSelected} className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="absolute top-2.5 right-2.5 z-10">
                    <button
                      onClick={() => downloadOne(f)}
                      // 'Done' rengi (Yeşil) korundu
                      className={`w-7 h-7 flex items-center justify-center rounded-lg backdrop-blur-sm transition-all duration-300 shadow-md disabled:opacity-50 ${
                        st === "done" 
                          ? "bg-green-500 text-white" 
                          : "bg-white/80 text-gray-600 hover:bg-white/100 hover:scale-105"
                      }`}
                      disabled={st === "downloading"}
                    >
                      <IconDownload className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Alt Bilgi Alanı: Duruma göre gizlen/göster */}
                  <div 
                    className={`
                      absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent
                      transition-all duration-300 ease-in-out
                      ${st === "idle" ? "opacity-0 translate-y-2 pointer-events-none" : "opacity-100 translate-y-0"}
                    `}
                  >
                    <div className="text-sm text-white mb-1.5 truncate font-medium">
                      {f.name}
                    </div>
                    
                    <div className="w-full bg-white/30 rounded-full h-1.5 backdrop-blur-sm">
                      {/* VURGU RENGİ: 'Siyah' olarak güncellendi */}
                      {st === "downloading" && pct === null ? (
                        <div className="bg-black h-1.5 rounded-full animate-pulse w-1/3" />
                      ) : pct !== null ? (
                        <div className="bg-black h-1.5 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                      ) : st === "done" ? (
                        <div className="bg-green-500 h-1.5 rounded-full w-full" /> // 'Done' yeşil
                      ) : st === "error" ? (
                        <div className="bg-red-500 h-1.5 rounded-full w-full" /> // 'Error' kırmızı
                      ) : (
                        <div />
                      )}
                    </div>

                    {(st === "done" || st === "error" || pct !== null) && (
                      <div className="text-xs text-white/90 mt-1.5 font-medium">
                        {st === "done" ? "İndirildi ✓" : st === "error" ? "İndirme Hatası" : `${pct}% İndiriliyor...`}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ALT MENÜ: 'Şık' siyah/gri butonlarla güncellendi */}
      <div className="sticky bottom-0 z-10 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="p-4 flex items-center gap-3">
          <button
            onClick={downloadSelected}
            className={`flex-1 px-5 py-3.5 text-base rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
              selectedIds.size > 0 
                ? "bg-black text-white shadow-lg shadow-black/30 hover:bg-gray-800" // Ana eylem: Siyah
                : "bg-gray-700 text-white shadow-lg shadow-gray-700/30 hover:bg-gray-600" // İkincil eylem: Koyu Gri
            }`}
            disabled={!share?.files?.length}
          >
            {selectedIds.size > 0 
              ? `${selectedIds.size} Dosya İndir` 
              : "Tümünü İndir"
            }
          </button>
          
          {selectedIds.size > 0 && (
            <button
              onClick={clearSel}
              className="px-4 py-3.5 text-sm text-black bg-gray-200 hover:bg-gray-300 rounded-xl transition-all duration-300 font-medium"
            >
              Temizle
            </button>
          )}
        </div>
      </div>
    </div>
  );
}