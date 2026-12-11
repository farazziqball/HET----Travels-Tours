import { useState, useEffect } from "react";

export default function BismillahSplash() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const enterFrame = requestAnimationFrame(() => setEntered(true));

    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 2800);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 3500);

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
      className={`fixed inset-0 z-100 flex flex-col items-center justify-center px-5 text-center cursor-pointer select-none overflow-hidden transition-opacity duration-700 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(circle at 50% 35%, #117E7E 0%, #074747 52%, #022424 100%)",
      }}
    >
      {/* Subtle Masjid al-Haram Background Texture */}
      <img
        src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1600&q=80"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-14 mix-blend-luminosity scale-105 pointer-events-none"
      />

      {/* Islamic 8-Point Star Tessellation SVG Overlay */}
      <svg
        className="absolute inset-0 w-full h-full opacity-12 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="islamic-stars"
            width="72"
            height="72"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M36 4 L43 29 L68 36 L43 43 L36 68 L29 43 L4 36 L29 29 Z"
              fill="none"
              stroke="#F5C451"
              strokeWidth="0.8"
            />
            <circle
              cx="36"
              cy="36"
              r="14"
              fill="none"
              stroke="#F5C451"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#islamic-stars)" />
      </svg>

      {/* Center Golden Light Halo */}
      <div
        className="absolute w-136 h-136 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, #F5C451 0%, rgba(245,196,81,0) 70%)",
        }}
      />

      {/* Royal Double-Bordered Frame */}
      <div
        className={`relative max-w-2xl w-full rounded-4xl p-2 border border-[#F5C451]/45 bg-[#042E2E]/55 backdrop-blur-md shadow-[0_25px_70px_rgba(0,0,0,0.55)] transition-all duration-700 ${
          entered ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
      >
        <div className="relative rounded-[1.75rem] border border-[#F5C451]/30 px-6 py-10 sm:px-12 sm:py-12 space-y-5">
          {/* Corner Ornamental Flourishes */}
          <span className="absolute top-3.5 left-4 text-[#F5C451]/70 text-sm">
            ۞
          </span>
          <span className="absolute top-3.5 right-4 text-[#F5C451]/70 text-sm">
            ۞
          </span>
          <span className="absolute bottom-3.5 left-4 text-[#F5C451]/70 text-sm">
            ۞
          </span>
          <span className="absolute bottom-3.5 right-4 text-[#F5C451]/70 text-sm">
            ۞
          </span>

          {/* Agency Logo with Golden Ring & Glow */}
          <div className="flex justify-center">
            <div className="p-1.5 rounded-full bg-linear-to-b from-[#FFF1B8] via-[#F5C451] to-[#B8821B] shadow-[0_0_30px_rgba(245,196,81,0.45)]">
              <img
                src="/logo.png"
                alt="Haramain-e-Tayyaba"
                className="w-20 h-20 sm:w-22 sm:h-22 rounded-full object-cover bg-white p-1"
              />
            </div>
          </div>

          {/* Salam Greeting */}
          <p
            dir="rtl"
            lang="ar"
            className="text-base sm:text-lg text-[#FDE68A]/90 font-semibold"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
          </p>

          {/* Ornamental Gold Divider */}
          <div className="flex items-center justify-center gap-3 text-[#F5C451]">
            <span className="h-px w-16 sm:w-24 bg-linear-to-r from-transparent to-[#F5C451]" />
            <span className="text-xs">✦ ❖ ✦</span>
            <span className="h-px w-16 sm:w-24 bg-linear-to-l from-transparent to-[#F5C451]" />
          </div>

          {/* Grand Arabic Bismillah Calligraphy */}
          <h1
            dir="rtl"
            lang="ar"
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#F8D06B] py-2 leading-normal"
            style={{
              fontFamily:
                "'Scheherazade New', 'Amiri', 'Traditional Arabic', serif",
              textShadow:
                "0 2px 18px rgba(245, 196, 81, 0.45), 0 4px 10px rgba(0, 0, 0, 0.55)",
            }}
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </h1>

          {/* English & Urdu Translation */}
          <div className="space-y-2">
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

          {/* Bottom Divider & Agency Name */}
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-center gap-3 text-[#F5C451]/80">
              <span className="h-px w-14 sm:w-20 bg-linear-to-r from-transparent to-[#F5C451]" />
              <span className="text-xs">✦</span>
              <span className="h-px w-14 sm:w-20 bg-linear-to-l from-transparent to-[#F5C451]" />
            </div>
            <div>
              <p
                dir="rtl"
                lang="ur"
                className="urdu-sticker-sm text-base sm:text-xl"
              >
                حرمین طیبہ ٹریول اینڈ ٹورز
              </p>
              <p className="text-xs sm:text-sm font-extrabold tracking-[0.24em] uppercase text-white mt-0.5">
                Haramain-e-Tayyaba
              </p>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#F5C451]/90 mt-0.5">
                Hajj & Umrah Travel & Tours
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Bottom Hint */}
      <span className="relative mt-5 text-[11px] tracking-[0.2em] uppercase text-white/60">
        Tap anywhere to enter
      </span>
    </div>
  );
}
