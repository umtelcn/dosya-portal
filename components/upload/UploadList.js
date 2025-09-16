"use client";

import { useEffect, useState } from "react";
// Gerekli ikonları lucide-react'ten içe aktarıyoruz
import { File, Image as ImageIcon, Video, X, Loader2, PlayCircle } from "lucide-react";

/**
 * Tek bir dosya önizlemesini, adını, boyutunu ve yükleme ilerlemesini gösterir.
 * Ana renk paletine (sarı/turuncu) uygun, minimalist ve şık bir kart tasarımı.
 */
function FilePreview({ file, progress = 0, onRemove }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const isImage = file?.type?.startsWith('image/');
  const isVideo = file?.type?.startsWith('video/');

  useEffect(() => {
    if (!file) return;
    
    let url;
    if (isImage || isVideo) {
      url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
    setLoading(false);
    
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [file, isImage, isVideo]);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="w-full aspect-square rounded-lg flex items-center justify-center bg-white border border-amber-200/50 shadow-md shadow-amber-300/30">
        <Loader2 className="w-6 h-6 animate-spin text-[#f1b000]" />
      </div>
    );
  }

  return (
    // Dosya önizlemesi için "kart" yapısı burada başlıyor
    <div className="relative group bg-white rounded-lg border border-amber-200/50 shadow-md shadow-amber-300/30 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-amber-300/50">
      {/* Önizleme küçük resmi */}
      <div className="w-full aspect-square overflow-hidden">
        {isImage && previewUrl ? (
          <img 
            src={previewUrl} 
            alt={file.name}
            className="w-full h-full object-cover"
          />
        ) : isVideo && previewUrl ? (
          <div className="relative w-full h-full">
            <video 
              src={previewUrl}
              className="w-full h-full object-cover"
              muted
            />
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
              <PlayCircle className="w-8 h-8 text-white" fill="currentColor" strokeWidth={1} />
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-white">
            <File className="w-10 h-10 text-[#c66200]" strokeWidth={1.5} />
          </div>
        )}
      </div>

      {/* Kaldır butonu - önizleme üzerinde */}
      <button
        onClick={onRemove}
        className="absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded-full bg-[#c66200] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-md
                   hover:bg-red-700 hover:scale-110
                   focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c66200]"
        title="Dosyayı kaldır"
      >
        <X className="w-4 h-4" strokeWidth={3} />
      </button>

      {/* Dosya adı, boyut ve ilerleme çubuğu - Kartın alt kısmı */}
      <div className="p-2.5 space-y-1.5">
        <div className="flex items-center justify-between space-x-2">
          <span className="text-sm font-bold text-[#c66200] truncate">
            {file.name}
          </span>
          <span className="text-xs font-bold px-1.5 py-0.5 rounded-full text-white bg-[#f1b000] flex-shrink-0">
            {progress}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-[#f1b000]/20 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-300 rounded-full ${
              progress >= 100 ? 'bg-[#c66200]' : 'bg-[#f1b000]'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs font-medium text-[#f1b000]">
          {formatFileSize(file.size)}
        </p>
      </div>
    </div>
  );
}

/**
 * Yüklenecek tüm dosyaların listesini gösteren "şeffaf" grid yapısı.
 */
export default function UploadList({ items, progressMap, onRemove }) {
  if (items.length === 0) return null;

  return (
    // Arka planı, kenarlığı veya ana gölgesi olmayan "şeffaf" bir konteyner
    <div>
      <h3 className="text-2xl font-bold text-[#c66200] mb-6 sm:mb-8">
        Seçilen Dosyalar ({items.length})
      </h3>
      
      {/* Dosya önizleme kartları artık kendi stillerine sahip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-6 sm:gap-x-6 sm:gap-y-8">
        {items.map(({ id, file }) => (
          // key prop'u doğrudan FilePreview'e değil, map'teki en dıştaki elemana verilmeli
          <FilePreview 
            key={id}
            file={file} 
            progress={progressMap[id] || 0}
            onRemove={() => onRemove(id)}
          />
        ))}
      </div>
    </div>
  );
}