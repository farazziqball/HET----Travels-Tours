import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, CheckCircle2, Clock, FileCheck2, QrCode } from "lucide-react";

export default function TrackPage({ bookings }) {
  const [query, setQuery] = useState("");
  const [searchedQuery, setSearchedQuery] = useState("");

  const cleanInput = searchedQuery.trim().toLowerCase();
  const cleanInputDigits = searchedQuery.trim().replace(/\D/g, "");

  const results = cleanInput
    ? bookings.filter((b) => {
        const exactIdMatch = b.bookingId.toLowerCase() === cleanInput;
        const phoneDigits = b.phone.replace(/\D/g, "");
        const exactPhoneMatch =
          cleanInputDigits.length >= 10 && phoneDigits === cleanInputDigits;
        return exactIdMatch || exactPhoneMatch;
      })
    : [];

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchedQuery(query);
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-16 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-[#0D6E6E]">
          Pilgrim Portal •{" "}
          <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
            زائرین پورٹل
          </span>
        </span>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Track Your Booking & Visa Status
        </h2>
        <p className="text-sm text-slate-600">
          Enter your complete Booking ID (e.g.{" "}
          <span className="font-bold text-slate-800">HT-2026-841</span>) or full
          registered mobile number.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          required
          placeholder="Enter complete Booking ID or Phone (e.g. HT-2026-841)"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim() === "") setSearchedQuery("");
          }}
          className="flex-1 px-5 py-3.5 rounded-full bg-white border border-slate-200 text-sm shadow-2xs focus:outline-none focus:border-[#0D6E6E]"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white font-semibold text-sm transition"
        >
          <Search className="w-4 h-4" /> Check Status
        </button>
      </form>

      {cleanInput !== "" && (
        <div className="space-y-4">
          {results.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center text-sm text-slate-600">
              No record found for "
              <span className="font-bold">{searchedQuery}</span>". Please enter
              the complete Booking ID or registered phone number.
            </div>
          ) : (
            results.map((item) => {
              const isConfirmed =
                item.status === "Confirmed" || item.status === "Visa Issued";
              return (
                <div
                  key={item.bookingId}
                  className="bg-white rounded-3xl p-7 border border-slate-200 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-xs font-bold text-[#0D6E6E]">
                        {item.bookingId}
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {item.fullName}
                      </h3>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold ${
                        item.status === "Visa Issued"
                          ? "bg-emerald-100 text-emerald-800"
                          : item.status === "Confirmed"
                            ? "bg-teal-100 text-teal-800"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {item.status === "Visa Issued" ? (
                        <FileCheck2 className="w-3.5 h-3.5" />
                      ) : item.status === "Confirmed" ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {item.status}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-slate-500">Package</p>
                      <p className="font-bold text-slate-800">
                        {item.packageTitle}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Room & Pilgrims</p>
                      <p className="font-bold text-slate-800">
                        {item.roomType} ({item.passengers})
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Departure</p>
                      <p className="font-bold text-slate-800">
                        {item.travelMonth}
                      </p>
                    </div>
                  </div>

                  {isConfirmed && (
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <p className="text-xs text-slate-500">
                        Your official Hotel & Flight E-Voucher with QR code is
                        ready.
                      </p>
                      <Link
                        to={`/voucher/${item.bookingId}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white text-xs font-bold shadow-2xs transition shrink-0"
                      >
                        <QrCode className="w-4 h-4" /> View Official Voucher
                      </Link>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
