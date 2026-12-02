import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, MapPin, Clock, Star, ArrowRight } from "lucide-react";

export default function PackagesPage({ packages }) {
  const [filter, setFilter] = useState("All");

  const filtered =
    filter === "All" ? packages : packages.filter((p) => p.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-6 py-14 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#0D6E6E]">
            2025 – 2026 Departures • کراچی سے روانگی
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-1">
            Hajj & Umrah Packages • حج و عمرہ پیکجز
          </h2>
          <p className="text-sm text-slate-600 mt-2 max-w-xl">
            Transparent pricing with direct Saudi visas, return flights, and
            verified Makkah & Madinah hotels.
          </p>
        </div>

        <div className="inline-flex bg-white p-1.5 rounded-full border border-slate-200 shadow-2xs self-start">
          {["All", "Umrah", "Hajj"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-6 py-2 rounded-full text-sm font-semibold transition ${
                filter === tab
                  ? "bg-[#0D6E6E] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab === "All" ? "All Packages" : tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
        {filtered.map((pkg) => (
          <div
            key={pkg.id}
            className={`bg-white rounded-4xl p-7 border flex flex-col justify-between transition shadow-2xs hover:shadow-lg relative ${
              pkg.popular
                ? "border-[#0D6E6E] ring-2 ring-[#0D6E6E]/15"
                : "border-slate-200/90"
            }`}
          >
            {pkg.popular && (
              <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1 bg-[#0D6E6E] text-white text-xs font-bold px-3.5 py-1 rounded-full shadow-xs">
                <Star className="w-3 h-3 fill-[#F5C451] text-[#F5C451]" /> Most
                Popular
              </span>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-[#EDF5F5] text-[#0D6E6E] text-xs font-bold uppercase">
                  {pkg.category}
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  {pkg.id}
                </span>
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {pkg.title}
                </h3>
                <p
                  className="text-sm font-bold text-[#0D6E6E] mt-0.5"
                  dir="rtl"
                >
                  {pkg.urduTitle}
                </p>
              </div>

              <div className="space-y-1.5 text-xs font-medium text-slate-600 bg-[#F4F7F8] p-3.5 rounded-2xl border border-slate-200/60">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0D6E6E] shrink-0" />
                  <span>{pkg.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0D6E6E] shrink-0" />
                  <span>{pkg.distance}</span>
                </div>
              </div>

              <div className="border-y border-slate-100 py-3.5 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Quad Sharing (4 Beds):</span>
                  <span className="font-extrabold text-[#0D6E6E]">
                    {pkg.priceQuad}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    Triple Sharing (3 Beds):
                  </span>
                  <span className="font-bold text-slate-800">
                    {pkg.priceTriple}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    Double Sharing (2 Beds):
                  </span>
                  <span className="font-bold text-slate-800">
                    {pkg.priceDouble}
                  </span>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-slate-700">
                {pkg.features.map((feat, i) => (
                  <li key={i} className="flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-[#0D6E6E] shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to={`/book?package=${encodeURIComponent(pkg.title)}`}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white font-semibold text-sm transition shadow-xs"
            >
              Book This Package • بکنگ کریں <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
