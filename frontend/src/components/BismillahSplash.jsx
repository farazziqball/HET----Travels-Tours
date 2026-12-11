import { useState, useEffect } from "react";

export default function BismillahSplash() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 2500);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 3200);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const handleDismiss = () => {
    setFading(true);
    setTimeout(() => setVisible(false), 450);
  };

  if (!visible) return null;

  return (
    <div
      onClick={handleDismiss}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 text-center cursor-pointer select-none transition-opacity duration-700 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(circle at center, #0F7A7A 0%, #095252 55%, #042E2E 100%)",
      }}
    >
      {/* Subtle Islamic Geometric Pattern */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(#F5C451 1px, transparent 1px), radial-gradient(#F5C451 1px, #042E2E 1px)",
          backgroundSize: "36px 36px",
          backgroundPosition: "0 0, 18px 18px",
        }}
      />

      {/* Royal Arch Card */}
      <div className="relative max-w-2xl w-full rounded-[2.5rem] border border-[#F5C451]/40 bg-white/5 backdrop-blur-xs px-8 py-12 sm:px-14 sm:py-14 shadow-2xl space-y-6">
        {/* Agency Emblem */}
        <div className="flex justify-center">
          <img
            src="/logo.png"
            alt="Haramain-e-Tayyaba"
            className="w-20 h-20 rounded-full object-cover bg-white p-1 shadow-lg ring-2 ring-[#F5C451]/70"
          />
        </div>

        {/* Top Gold Divider */}
        <div className="flex items-center justify-center gap-3 text-[#F5C451]">
          <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#F5C451]" />
          <span className="text-sm">✦</span>
          <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#F5C451]" />
        </div>

        {/* Arabic Bismillah Calligraphy */}
        <h1
          dir="rtl"
          lang="ar"
          className="text-4xl sm:text-5xl md:text-6xl font-bold leading-relaxed tracking-wide text-transparent bg-clip-text"
          style={{
            fontFamily:
              "'Amiri', 'Traditional Arabic', 'Scheherazade New', serif",
            backgroundImage:
              "linear-gradient(180deg, #FFF6D1 0%, #F5C451 55%, #D49B27 100%)",
          }}
        >
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </h1>

        {/* English & Urdu Meaning */}
        <div className="space-y-1.5">
          <p className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-[#F5C451]">
            In the Name of Allah, the Most Gracious, the Most Merciful
          </p>
          <p className="text-sm sm:text-base text-white/90" dir="rtl">
            شروع اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے
          </p>
        </div>

        {/* Bottom Divider & Brand */}
        <div className="pt-1 space-y-2">
          <div className="flex items-center justify-center gap-3 text-[#F5C451]/80">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#F5C451]" />
            <span className="text-xs">۞</span>
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#F5C451]" />
          </div>
          <p className="text-xs font-bold tracking-[0.22em] uppercase text-white/80">
            Haramain-e-Tayyaba Travel & Tours
          </p>
        </div>
      </div>

      <span className="absolute bottom-6 text-[11px] tracking-wider uppercase text-white/50">
        Tap anywhere to continue
      </span>
    </div>
  );
}
