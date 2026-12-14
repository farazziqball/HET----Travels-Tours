export default function HET_Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white print:hidden">
      <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
        {/* Left: Copyright & Agency Info */}
        <p className="text-center sm:text-left">
          © 2026{" "}
          <span className="font-bold text-slate-900">
            Haramain-e-Tayyaba Travel & Tours
          </span>{" "}
          (Est. Nov 30, 2025). •{" "}
          <a
            href="mailto:haramainetayyaba@gmail.com"
            className="text-[#0D6E6E] font-semibold hover:underline"
          >
            haramainetayyaba@gmail.com
          </a>
        </p>

        {/* Right: Socials + Developer Credit */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <div className="flex items-center gap-3 font-bold text-slate-700">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#0D6E6E] transition"
            >
              Facebook
            </a>
            <span className="text-slate-300">•</span>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#0D6E6E] transition"
            >
              Instagram
            </a>
            <span className="text-slate-300">•</span>
            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#0D6E6E] transition"
            >
              TikTok
            </a>
          </div>

          <span className="hidden sm:inline text-slate-300">|</span>

          <p className="text-slate-500 font-medium">
            Developed by{" "}
            <span className="font-bold text-slate-800">Faraz Iqbal</span>{" "}
            <a
              href="tel:+923712112743"
              className="text-[#0D6E6E] font-semibold hover:underline"
            >
              0371-2112743
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
