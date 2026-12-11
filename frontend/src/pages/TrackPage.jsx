import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  CheckCircle2,
  Clock,
  FileCheck2,
  QrCode,
  Plane,
  Building2,
  Car,
  ShieldCheck,
} from "lucide-react";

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
          Track Your Booking, Services & Visa Arrival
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
              let wf = {};
              try {
                if (item.workflowJson) wf = JSON.parse(item.workflowJson);
              } catch {
                wf = {};
              }
              const prog = wf.adminProgress || {};

              // QR Voucher unlocks strictly after Visa Arrival / Documents Submitted
              const isVisaArrived =
                item.status === "Visa Arrived" ||
                item.status === "Documents Submitted" ||
                item.status === "Visa Issued" ||
                prog.visaArrived === true;

              const steps = [
                {
                  label: "Flight Tickets",
                  done: prog.ticketBooked || isVisaArrived,
                  icon: Plane,
                },
                {
                  label: "Hotel Bookings",
                  done: prog.hotelBooked || isVisaArrived,
                  icon: Building2,
                },
                {
                  label: "Transportation",
                  done: prog.transportBooked || isVisaArrived,
                  icon: Car,
                },
                {
                  label: "Visa Arrived",
                  done: isVisaArrived,
                  icon: ShieldCheck,
                },
              ];

              return (
                <div
                  key={item.bookingId}
                  className="bg-white rounded-3xl p-7 border border-slate-200 shadow-xs space-y-5"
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
                        isVisaArrived
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {isVisaArrived ? (
                        <FileCheck2 className="w-3.5 h-3.5" />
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

                  {/* Live 4-Stage Processing Pipeline */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                    {steps.map((st, idx) => {
                      const Icon = st.icon;
                      return (
                        <div
                          key={idx}
                          className={`p-3 rounded-2xl border text-xs flex flex-col gap-1 ${
                            st.done
                              ? "bg-emerald-50/80 border-emerald-200 text-emerald-900"
                              : "bg-slate-50 border-slate-200/80 text-slate-500"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <Icon
                              className={`w-4 h-4 ${st.done ? "text-emerald-600" : "text-slate-400"}`}
                            />
                            {st.done ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-amber-500" />
                            )}
                          </div>
                          <span className="font-bold mt-1">{st.label}</span>
                          <span className="text-[10px]">
                            {st.done ? "Completed" : "In Progress"}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {isVisaArrived ? (
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs font-medium text-emerald-800">
                        Alhamdulillah! Your Visa has arrived and all travel
                        documents (QR E-Voucher) are ready.
                      </p>
                      <Link
                        to={`/voucher/${item.bookingId}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white text-xs font-bold shadow-2xs transition shrink-0"
                      >
                        <QrCode className="w-4 h-4" /> View & Print Documents
                      </Link>
                    </div>
                  ) : (
                    <div className="pt-3 border-t border-slate-100">
                      <p className="text-xs text-slate-500">
                        Your official QR E-Voucher & final travel documents will
                        appear here automatically as soon as your Visa arrives.
                      </p>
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
