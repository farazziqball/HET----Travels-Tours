import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  MapPin,
  Clock,
  Star,
  ArrowRight,
  X,
  ZoomIn,
  Users,
  Calendar,
} from "lucide-react";

export default function PackagesPage({ packages }) {
  const [filter, setFilter] = useState("All");
  const [previewImg, setPreviewImg] = useState(null);

  const filtered =
    filter === "All" ? packages : packages.filter((p) => p.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-6 py-14 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#0D6E6E]">
            Limited Seats Available •{" "}
            <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
              کراچی سے روانگی
            </span>
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-1">
            Hajj & Umrah Packages •{" "}
            <span
              dir="rtl"
              lang="ur"
              className="urdu-sticker text-2xl md:text-3xl"
            >
              حج و عمرہ پیکجز
            </span>
          </h2>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            Every package includes Return Flight Tickets, Makkah & Madinah
            Hotels, Complete Saudi Transportation & Visa Processing. Book before
            available seats fill up.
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

      {filtered.length === 0 ? (
        <div className="bg-white rounded-4xl p-12 border border-slate-200 text-center space-y-2">
          <h3 className="text-lg font-extrabold text-slate-900">
            All Current Packages Are Fully Booked
          </h3>
          <p className="text-sm text-slate-500">
            New Hajj & Umrah group seats will be announced soon. Contact us on
            WhatsApp for upcoming departures.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((pkg) => {
            const isFlyerOnly =
              pkg.imageUrl &&
              (!pkg.priceQuad || pkg.priceQuad === "As per Flyer");

            const hasSeatLimit = pkg.totalSeats != null && pkg.totalSeats > 0;
            const remainingSeats = hasSeatLimit
              ? Math.max(0, pkg.totalSeats - (pkg.bookedSeats || 0))
              : null;

            return (
              <div
                key={pkg.id}
                className={`bg-white rounded-4xl p-7 border flex flex-col justify-between transition shadow-2xs hover:shadow-lg relative ${
                  pkg.popular
                    ? "border-[#0D6E6E] ring-2 ring-[#0D6E6E]/15"
                    : "border-slate-200/90"
                }`}
              >
                {pkg.popular && (
                  <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1 bg-[#0D6E6E] text-white text-xs font-bold px-3.5 py-1 rounded-full shadow-xs z-10">
                    <Star className="w-3 h-3 fill-[#F5C451] text-[#F5C451]" />{" "}
                    Most Popular
                  </span>
                )}

                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#EDF5F5] text-[#0D6E6E] text-xs font-bold uppercase">
                      {pkg.category}
                    </span>
                    {hasSeatLimit ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold ${
                          remainingSeats <= 5
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-emerald-50 text-emerald-800 border-emerald-200"
                        }`}
                      >
                        <Users className="w-3 h-3" /> {remainingSeats} /{" "}
                        {pkg.totalSeats} Seats Left
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-slate-400">
                        {pkg.id}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      {pkg.title}
                    </h3>
                    <p
                      className="urdu-sticker-sm text-base mt-1"
                      dir="rtl"
                      lang="ur"
                    >
                      {pkg.urduTitle}
                    </p>
                  </div>

                  {pkg.availableDates && (
                    <div className="flex items-start gap-1.5 text-xs font-semibold text-[#0D6E6E] bg-[#EDF5F5]/80 px-3 py-2 rounded-xl">
                      <Calendar className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>Departures: {pkg.availableDates}</span>
                    </div>
                  )}

                  {pkg.imageUrl && (
                    <div
                      onClick={() => setPreviewImg(pkg.imageUrl)}
                      className={`relative group rounded-2xl overflow-hidden border border-slate-200 cursor-pointer bg-slate-100 ${
                        isFlyerOnly ? "h-80" : "h-52"
                      }`}
                    >
                      <img
                        src={pkg.imageUrl}
                        alt={pkg.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-black/75 text-white text-[11px] font-semibold">
                        <ZoomIn className="w-3.5 h-3.5" /> View Full Flyer
                      </span>
                    </div>
                  )}

                  {!isFlyerOnly && (
                    <>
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
                          <span className="text-slate-500">
                            Quad Sharing (4 Beds):
                          </span>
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
                        {(pkg.features || []).map((feat, i) => (
                          <li
                            key={i}
                            className="flex items-center gap-2 font-medium"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#0D6E6E] shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>

                <Link
                  to={`/book?package=${encodeURIComponent(pkg.title)}`}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white font-semibold text-sm transition shadow-xs"
                >
                  <span>Book Available Seats •</span>
                  <span dir="rtl" lang="ur" className="urdu-sticker-sm text-sm">
                    بکنگ کریں
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Fullscreen Flyer Image Modal */}
      {previewImg && (
        <div
          onClick={() => setPreviewImg(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="relative max-w-3xl w-full">
            <button
              onClick={() => setPreviewImg(null)}
              className="absolute -top-10 right-0 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={previewImg}
              alt="Full Package Flyer"
              className="w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
