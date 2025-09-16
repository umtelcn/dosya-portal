"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { db } from "@/lib/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
// İkonları içe aktar
import { 
  CheckCircle2, 
  Copy, 
  Check, 
  ExternalLink, 
  AlertTriangle, 
  Share2 // Yeni paylas ikonu
} from "lucide-react";

export default function UploadSuccessPage() {
  const { id } = useParams();
  const shareId = useMemo(() => (typeof id === "string" ? id : String(id)), [id]);

  const [origin, setOrigin] = useState("");
  const [shareData, setShareData] = useState(null); // { exists: boolean, title?: string }
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false); // Cihaz native paylaşımı destekliyor mu?

  // SSR-safe origin ve canShare kontrolü
  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
      setCanShare(typeof navigator !== "undefined" && !!navigator.share);
    }
  }, []);

  // Paylaşım dokümanını getir (title'ı da almak için)
  useEffect(() => {
    if (!shareId) return;
    (async () => {
      try {
        const snap = await getDoc(doc(db, "shares", shareId));
        if (snap.exists()) {
          setShareData({ exists: true, title: snap.data()?.title || "Dosya Paylaşımı" });
        } else {
          setShareData({ exists: false });
        }
      } catch {
        setShareData({ exists: false });
      }
    })();
  }, [shareId]);

  const shareUrl = useMemo(() => {
    if (!shareId) return "";
    return origin ? `${origin}/paylas/${shareId}` : `/paylas/${shareId}`;
  }, [origin, shareId]);

  const copyToClipboard = async () => {
    try {
      if (!shareUrl) return;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Kopyalama hatası:", err);
      // Fallback (gizli textarea ile)
      try {
        const ta = document.createElement("textarea");
        ta.value = shareUrl;
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (fallbackErr) {
        console.error("Fallback kopyalama hatası:", fallbackErr);
      }
    }
  };

  // Native Paylaşım Fonksiyonu
  const handleShare = async () => {
    if (!canShare || !shareUrl) return;
    try {
      await navigator.share({
        title: shareData?.title || "Dosya Paylaşımı",
        text: `Sizinle bir dosya paylaşımı paylaşıldı:`,
        url: shareUrl,
      });
    } catch (err) {
      console.error("Paylaşım hatası:", err);
    }
  };

  // Yükleniyor durumu (doküman kontrol ediliyor)
  if (shareData === null) {
    return (
      <main className="min-h-screen grid place-items-center p-6 bg-[#fffbf4]">
        {/* Opsiyonel: Yükleniyor Spinner'ı */}
      </main>
    );
  }

  const { exists, title } = shareData;

  return (
    <main className="min-h-screen grid place-items-center p-4 sm:p-6 bg-[#fffbf4]">
      <div 
        className="w-full max-w-lg rounded-2xl shadow-xl border-0 p-6 sm:p-10 bg-[#c66200] shadow-orange-900/30 text-center"
      >
        {/* Başlık ve İkon */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 shadow-lg bg-[#fffbf4] shadow-white/30">
          {exists ? (
            <CheckCircle2 className="w-9 h-9 text-[#c66200]" strokeWidth={2.5} />
          ) : (
            <AlertTriangle className="w-9 h-9 text-red-500" strokeWidth={2.5} />
          )}
        </div>
        <h1 className="text-3xl font-bold text-[#fffbf4] mb-2">
          {exists ? (title || "Yükleme Tamamlandı!") : "Paylaşım Bulunamadı"}
        </h1>
        <p className="text-base text-[#fffbf4]/70">
          {exists 
            ? "Dosyalarınız başarıyla yüklendi ve paylaşıma hazır."
            : "Bu ID'ye sahip bir paylaşım bulunamadı."}
        </p>

        {/* Hata Durumu */}
        {exists === false && (
          <p className="mt-4 text-sm text-red-300">
            Lütfen linki kontrol edin veya yeni bir yükleme yapın.
          </p>
        )}

        {/* Başarılı Durumu */}
        {exists === true && (
          <div className="mt-8 text-left space-y-4">
            
            {/* Kopyalama Alanı (Mobil Uyumlu) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div
                className="flex-1 truncate rounded-lg bg-[#fffbf4] px-4 py-3 font-mono text-sm text-[#c66200] shadow-inner shadow-black/10 text-center sm:text-left"
                title={shareUrl}
              >
                {/* Mobilde daha iyi görünmesi için https:// kaldırıldı */}
                {shareUrl.replace(/^https?:\/\//, '')}
              </div>
              <button
                onClick={copyToClipboard}
                disabled={!shareUrl || copied}
                data-copied={copied}
                className="flex-shrink-0 rounded-lg w-full sm:w-[130px] h-[46px] flex items-center justify-center font-bold text-[#c66200] transition-all duration-300 shadow-md
                           bg-[#f1b000] shadow-amber-400/30
                           hover:bg-[#fff852] hover:shadow-lg hover:shadow-amber-400/50
                           disabled:opacity-70 disabled:cursor-not-allowed
                           data-[copied=true]:bg-green-500 data-[copied=true]:text-white data-[copied=true]:hover:bg-green-500"
                title="Paylaşım linkini kopyala"
              >
                {copied ? (
                  <span className="flex items-center">
                    <Check className="w-5 h-5 mr-1.5" /> Kopyalandı
                  </span>
                ) : (
                  <span className="flex items-center">
                    <Copy className="w-5 h-5 mr-1.5" /> Kopyala
                  </span>
                )}
              </button>
            </div>

            {/* Eylem Butonları (Mobil Öncelikli) */}
            <div className="grid grid-cols-1 gap-3 pt-2">
              {/* Sadece mobilde/destekleyen cihazda görünecek */}
              {canShare && (
                <button
                  onClick={handleShare}
                  className="w-full inline-flex items-center justify-center rounded-lg bg-[#f1b000] px-5 py-3 font-bold text-[#c66200] shadow-md shadow-amber-400/30 transition-all duration-300
                             hover:bg-[#fff852] hover:shadow-lg hover:shadow-amber-400/50 hover:scale-[1.02]"
                >
                  <Share2 className="w-5 h-5 mr-2.5" />
                  Paylaş... (Önerilen)
                </button>
              )}
              
              <a
                href={shareUrl || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center rounded-lg bg-[#fffbf4] px-5 py-3 font-bold text-[#c66200] shadow-md shadow-white/30 transition-all duration-300
                           hover:bg-white hover:shadow-lg hover:shadow-white/50 hover:scale-[1.02]"
              >
                <ExternalLink className="w-5 h-5 mr-2.5" />
                Paylaşım Sayfasını Aç
              </a>
            </div>

          </div>
        )}

        <p className="mt-8 text-sm text-[#fffbf4]/60">
          Paylaşım ID: <span className="font-mono text-[#fffbd2]">{shareId}</span>
        </p>
      </div>
    </main>
  );
}