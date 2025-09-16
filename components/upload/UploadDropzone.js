"use client";

import { useState } from "react";
// Profesyonel ve temiz ikonlar için lucide-react kütüphanesini içe aktarıyoruz
import { UploadCloud, Image, Video } from "lucide-react";

export default function UploadDropzone({ onFiles }) {
  const [isDragOver, setIsDragOver] = useState(false);

  const onChange = (e) => onFiles(e.target.files);
  
  const onDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    onFiles(e.dataTransfer.files);
  };
  
  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  
  const onDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  // Dinamik sınıfları bir değişkende toplamak daha okunabilirdir.
  const baseClasses = "relative flex flex-col items-center justify-center w-full h-64 rounded-2xl cursor-pointer transition-all duration-300 group border-2 border-dashed shadow-sm";
  
  // isDragOver durumuna göre değişecek sınıfları burada tanımlıyoruz.
  const dynamicClasses = isDragOver 
    ? "bg-amber-50 border-amber-600 shadow-lg shadow-amber-200/50" 
    : "bg-white border-amber-400 hover:border-amber-500 hover:bg-amber-50";

  return (
    <label
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      // Sınıfları birleştiriyoruz
      className={`${baseClasses} ${dynamicClasses}`}
    >
      <div className="flex flex-col items-center justify-center text-center space-y-4">
        {/* İkon */}
        <div 
          className={`p-5 rounded-full transition-all duration-300 ${isDragOver ? 'bg-amber-600' : 'bg-amber-500'}`}
        >
          <UploadCloud className="w-10 h-10 text-white" strokeWidth={2.5} />
        </div>

        {/* Metin */}
        <div className="space-y-1">
          <p className={`text-xl font-bold transition-colors duration-300 ${isDragOver ? 'text-amber-700' : 'text-amber-600'}`}>
            {isDragOver ? 'Dosyaları buraya bırakın' : 'Dosyaları sürükleyin'}
          </p>
          <p className="text-base font-medium text-gray-500">
            veya <span className="font-bold text-amber-600">tıklayarak seçin</span>
          </p>
        </div>

        {/* Desteklenen formatlar (Daha temiz bir görünümle) */}
        <div className="flex items-center space-x-3 pt-3">
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200">
            <Image className="w-4 h-4 text-amber-600" strokeWidth={2.5} />
            <span className="text-sm font-semibold text-amber-700">Fotoğraf</span>
          </div>
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200">
            <Video className="w-4 h-4 text-amber-600" strokeWidth={2.5} />
            <span className="text-sm font-semibold text-amber-700">Video</span>
          </div>
        </div>
      </div>

      <input 
        type="file" 
        className="hidden" 
        multiple 
        onChange={onChange} 
        accept="image/*,video/*" 
      />
    </label>
  );
}