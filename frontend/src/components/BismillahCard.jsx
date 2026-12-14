import { useState, useEffect } from "react";

export default function BismillahCard() {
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
      className={`fixed inset-0 z-100 flex flex-col items-center justify-center px-5 text-center cursor-pointer select-none overflow-hidden transition-opacity duration-700 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(circle at 50% 30%, #148C8C 0%, #074A4A 52%, #021E1E 100%)",
      }}
    >
      {/* Subtle Masjid al-Haram Background Texture */}
      <img
        src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1600&q=80"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-16 mix-blend-luminosity scale-105 pointer-events-none"
      />

      {/* Islamic 8-Point Star & Arch Tessellation SVG Overlay */}
      <svg
        className="absolute inset-0 w-full h-full opacity-14 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="islamic-stars"
            width="76"
            height="76"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M38 4 L45 31 L72 38 L45 45 L38 72 L31 45 L4 38 L31 31 Z"
              fill="none"
              stroke="#F5C451"
              strokeWidth="0.85"
            />
            <circle
              cx="38"
              cy="38"
              r="15"
              fill="none"
              stroke="#F5C451"
              strokeWidth="0.65"
            />
            <circle cx="38" cy="38" r="2.2" fill="#F5C451" opacity="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#islamic-stars)" />
      </svg>

      {/* Dual Golden Ambient Halos */}
      <div
        className="absolute w-xl h-144 rounded-full blur-3xl opacity-30 pointer-events-none animate-pulse"
        style={{
          background:
            "radial-gradient(circle, #F5C451 0%, rgba(245,196,81,0) 70%)",
        }}
      />

      {/* Royal Arch & Double-Bordered Frame */}
      <div
        className={`relative max-w-2xl w-full rounded-4xl p-2 border-2 border-[#F5C451]/60 bg-[#042A2A]/65 backdrop-blur-md shadow-[0_30px_80px_rgba(0,0,0,0.65)] transition-all duration-700 ${
          entered
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 translate-y-3"
        }`}
      >
        <div className="relative rounded-[1.75rem] border border-[#F5C451]/40 px-6 py-9 sm:px-12 sm:py-11 space-y-5">
          {/* Corner Ornamental Flourishes */}
          <span className="absolute top-3.5 left-4 text-[#F5C451]/85 text-base">
            ۞
          </span>
          <span className="absolute top-3.5 right-4 text-[#F5C451]/85 text-base">
            ۞
          </span>
          <span className="absolute bottom-3.5 left-4 text-[#F5C451]/85 text-base">
            ۞
          </span>
          <span className="absolute bottom-3.5 right-4 text-[#F5C451]/85 text-base">
            ۞
          </span>

          {/* Top Islamic Crescent & Star Badge */}
          <div className="flex items-center justify-center gap-2 text-[#F5C451] text-xs tracking-[0.25em] uppercase font-bold">
            <span>☾ ✦ ☽</span>
          </div>

          {/* Agency Logo with Golden Ring & Glow */}
          <div className="flex justify-center">
            <div className="p-1.5 rounded-full bg-linear-to-b from-[#FFF3C4] via-[#F5C451] to-[#B8821B] shadow-[0_0_35px_rgba(245,196,81,0.55)]">
              <img
                src="/HET_Logo.png"
                alt="Haramain-e-Tayyaba"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover bg-white p-1"
              />
            </div>
          </div>

          {/* Salam Greeting in Same Nastaliq Sticker Style */}
          <p
            dir="rtl"
            lang="ur"
            className="urdu-sticker-sm text-base sm:text-xl"
          >
            اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
          </p>

          {/* Ornamental Gold Divider */}
          <div className="flex items-center justify-center gap-3 text-[#F5C451]">
            <span className="h-px w-16 sm:w-24 bg-linear-to-r from-transparent to-[#F5C451]" />
            <span className="text-xs">✦ ❖ ✦</span>
            <span className="h-px w-16 sm:w-24 bg-linear-to-l from-transparent to-[#F5C451]" />
          </div>

          {/* Bismillah in Exact Nastaliq + White Sticker Outline Font */}
          <h1
            dir="rtl"
            lang="ur"
            className="urdu-sticker text-3xl sm:text-5xl md:text-6xl py-2"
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
            <div className="flex items-center justify-center gap-3 text-[#F5C451]/85">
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
      <span className="relative mt-5 text-[11px] tracking-[0.22em] uppercase text-white/75 font-semibold">
        Tap anywhere to enter
      </span>
    </div>
  );
}
