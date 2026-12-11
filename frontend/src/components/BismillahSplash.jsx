import { useState, useEffect } from "react";

export default function BismillahSplash() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const enterFrame = requestAnimationFrame(() => setEntered(true));

    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 3000);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 3700);

    return () => {
      cancelAnimationFrame(enterFrame);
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
      className={`fixed inset-0 z-100 flex flex-col items-center justify-center px-4 sm:px-6 text-center cursor-pointer select-none overflow-hidden transition-opacity duration-700 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(circle at 50% 28%, #138A8A 0%, #064E4E 48%, #022424 100%)",
      }}
    >
      {/* Subtle Masjid al-Haram Background */}
      <img
        src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1600&q=80"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-15 mix-blend-luminosity scale-105 pointer-events-none"
      />

      {/* Sacred Geometric Gold Pattern Overlay */}
      <svg
        className="absolute inset-0 w-full h-full opacity-14 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="islamic-royal-stars"
            width="80"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M40 4 L48 32 L76 40 L48 48 L40 76 L32 48 L4 40 L32 32 Z"
              fill="none"
              stroke="#F5C451"
              strokeWidth="0.85"
            />
            <polygon
              points="40,14 58,22 66,40 58,58 40,66 22,58 14,40 22,22"
              fill="none"
              stroke="#F5C451"
              strokeWidth="0.45"
            />
            <circle
              cx="40"
              cy="40"
              r="11"
              fill="none"
              stroke="#F5C451"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#islamic-royal-stars)" />
      </svg>

      {/* Top & Bottom Golden Light Beams */}
      <div
        className="absolute -top-24 w-150 h-96 rounded-full blur-3xl opacity-30 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, #F5C451 0%, rgba(245,196,81,0) 70%)",
        }}
      />
      <div
        className="absolute -bottom-32 w-150 h-96 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, #2DD4BF 0%, rgba(45,212,191,0) 70%)",
        }}
      />

      {/* Royal Arch / Mihrab Double-Bordered Card */}
      <div
        className={`relative max-w-2xl w-full rounded-t-[5rem] rounded-b-4xl p-2 bg-linear-to-b from-[#F5C451]/60 via-[#F5C451]/25 to-[#F5C451]/55 shadow-[0_30px_90px_rgba(0,0,0,0.65)] transition-all duration-700 ${
          entered
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-4 scale-95"
        }`}
      >
        <div className="relative rounded-t-[4.65rem] rounded-b-[1.8rem] bg-[#032929]/88 backdrop-blur-md border border-[#F5C451]/35 px-6 py-9 sm:px-12 sm:py-11 space-y-4">
          {/* Corner Islamic Rosettes */}
          <span className="absolute top-6 left-6 text-[#F5C451]/80 text-base">
            ۞
          </span>
          <span className="absolute top-6 right-6 text-[#F5C451]/80 text-base">
            ۞
          </span>
          <span className="absolute bottom-4 left-5 text-[#F5C451]/80 text-base">
            ۞
          </span>
          <span className="absolute bottom-4 right-5 text-[#F5C451]/80 text-base">
            ۞
          </span>

          {/* Agency Logo with Double Golden Halo */}
          <div className="flex justify-center">
            <div className="relative p-1.5 rounded-full bg-linear-to-b from-[#FFF3C4] via-[#F5C451] to-[#A87414] shadow-[0_0_38px_rgba(245,196,81,0.5)]">
              <div className="p-0.5 rounded-full bg-[#043636]">
                <img
                  src="/logo.png"
                  alt="Haramain-e-Tayyaba"
                  className="w-20 h-20 sm:w-22 sm:h-22 rounded-full object-cover bg-white p-1"
                />
              </div>
            </div>
          </div>

          {/* Salam Greeting (Same Nastaliq Sticker Style) */}
          <p
            dir="rtl"
            lang="ur"
            className="urdu-sticker-sm text-base sm:text-xl"
          >
            اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
          </p>

          {/* Ornamental Gold Divider */}
          <div className="flex items-center justify-center gap-3 text-[#F5C451]">
            <span className="h-px w-16 sm:w-28 bg-linear-to-r from-transparent via-[#F5C451]/70 to-[#F5C451]" />
            <span className="text-xs tracking-widest">✦ ❖ ✦</span>
            <span className="h-px w-16 sm:w-28 bg-linear-to-l from-transparent via-[#F5C451]/70 to-[#F5C451]" />
          </div>

          {/* Bismillah Calligraphy (Same Nastaliq Sticker Style) */}
          <h1
            dir="rtl"
            lang="ur"
            className="urdu-sticker text-3xl sm:text-5xl md:text-[3.4rem] py-1.5"
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </h1>

          {/* English & Urdu Translation */}
          <div className="space-y-1.5">
            <p className="text-[11px] sm:text-xs font-bold tracking-[0.22em] uppercase text-[#F5C451]">
              In the Name of Allah, the Most Gracious, the Most Merciful
            </p>
            <p
              className="urdu-sticker text-lg sm:text-2xl px-2"
              dir="rtl"
              lang="ur"
            >
              شروع اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے
            </p>
          </div>

          {/* Agency Title */}
          <div className="pt-2 space-y-1.5">
            <div className="flex items-center justify-center gap-3 text-[#F5C451]/85">
              <span className="h-px w-14 sm:w-24 bg-linear-to-r from-transparent to-[#F5C451]" />
              <span className="text-xs">✦</span>
              <span className="h-px w-14 sm:w-24 bg-linear-to-l from-transparent to-[#F5C451]" />
            </div>
            <div>
              <p
                dir="rtl"
                lang="ur"
                className="urdu-sticker-sm text-base sm:text-xl"
              >
                حرمین طیبہ ٹریول اینڈ ٹورز
              </p>
              <p className="text-xs sm:text-sm font-extrabold tracking-[0.26em] uppercase text-white mt-0.5">
                Haramain-e-Tayyaba
              </p>
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#F5C451]/90 mt-0.5">
                Hajj & Umrah Travel & Tours
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Bottom Prompt */}
      <span className="relative mt-5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F5C451]/80 animate-pulse">
        Tap anywhere to enter • داخل ہونے کے لیے کلک کریں
      </span>
    </div>
  );
}
