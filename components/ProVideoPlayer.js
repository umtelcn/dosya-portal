"use client";

import React, { useEffect, useRef, useState } from "react";
import "plyr/dist/plyr.css";

export default function ProVideoPlayer({ src, className = "" }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(typeof window !== "undefined");
  }, []);

  useEffect(() => {
    let player;
    if (!isClient || !videoRef.current) return;

    (async () => {
      const { default: Plyr } = await import("plyr");

      player = new Plyr(videoRef.current, {
        controls: ["play-large", "fullscreen"],
        clickToPlay: true,
        keyboard: { focused: true, global: false },
        tooltips: { controls: false },
      });

      playerRef.current = player;
    })();

    return () => {
      try {
        playerRef.current?.destroy();
      } catch {}
      playerRef.current = null;
    };
  }, [isClient, src]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden rounded-xl bg-black ${className}`}
    >
      <video
        ref={videoRef}
        playsInline
        preload="metadata"
      >
        {src ? <source src={src} type="video/mp4" /> : null}
        Tarayıcınız video etiketini desteklemiyor.
      </video>

      <style jsx global>{`
        /* Play butonu (60px) */
        .plyr__control--overlaid {
          background: rgba(0, 0, 0, 0.5) !important;
          width: 60px !important;
          height: 60px !important;
          border-radius: 50% !important;
          /* Konumlandırma Plyr tarafından otomatik yapılır (tam orta) */
        }
        .plyr__control--overlaid svg {
          width: 24px !important;
          height: 24px !important;
        }

        .plyr {
          width: 100% !important;
          height: 100% !important;
        }

        /* *** GÜNCELLEME BURADA ***
          Kırpmayı sağlamak için 'contain' (sığdır) 'cover' (kapla) olarak değiştirildi.
        */
        .plyr--video .plyr__video-wrapper video.plyr-video {
          object-fit: cover !important; /* contain -> cover */
          width: 100% !important;
          height: 100% !important;
        }

        /* Fullscreen ikonu */
        .plyr__controls {
          justify-content: flex-end !important;
          background: transparent !important;
          box-shadow: none !important;
          bottom: 8px !important;
          padding-right: 8px !important;
        }
        .plyr__controls > button:not(.plyr__controls__item[data-plyr="fullscreen"]) {
          display: none !important;
        }
      `}</style>
    </div>
  );
}