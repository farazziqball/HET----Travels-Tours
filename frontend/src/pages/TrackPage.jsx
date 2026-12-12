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
  Bus,
  Download,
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
          Track Your Application, Visa & Documents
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
              let workflow = {};
              try {
                if (item.workflowJson) workflow = JSON.parse(item.workflowJson);
              } catch {
                workflow = {};
              }

              const docsObj = workflow.uploadedDocuments || {};
              const areAllFourUploaded = Boolean(
                docsObj.ticketDoc &&
                docsObj.hotelDoc &&
                docsObj.transportDoc &&
                docsObj.visaDoc &&
                item.voucherJson,
              );

              const availableDocs = [
                docsObj.visaDoc && {
                  label: "Saudi Visa Copy",
                  ...docsObj.visaDoc,
                },
                docsObj.ticketDoc && {
                  label: "Air Ticket",
                  ...docsObj.ticketDoc,
                },
                docsObj.hotelDoc && {
                  label: "Hotel Voucher",
                  ...docsObj.hotelDoc,
                },
                docsObj.transportDoc && {
                  label: "Transport Voucher",
                  ...docsObj.transportDoc,
                },
              ].filter(Boolean);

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
                        areAllFourUploaded
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {areAllFourUploaded ? (
                        <FileCheck2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {areAllFourUploaded ? "QR E-Voucher Ready" : item.status}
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
                      <p className="text-xs text-slate-500">Departure Date</p>
                      <p className="font-bold text-slate-800">
                        {item.travelMonth}
                      </p>
                    </div>
                  </div>

                  {/* Step-by-Step Agency Processing Tracker */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                    <div className="p-3 rounded-2xl bg-[#F4F7F8] border border-slate-200/80 text-xs">
                      <p className="text-slate-500 flex items-center gap-1 font-semibold">
                        <Plane className="w-3.5 h-3.5 text-[#0D6E6E]" /> Flight
                        Ticket
                      </p>
                      <p className="font-extrabold text-slate-900 mt-1">
                        {docsObj.ticketDoc
                          ? "Uploaded ✓"
                          : workflow.flightStatus || "In Progress"}
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-[#F4F7F8] border border-slate-200/80 text-xs">
                      <p className="text-slate-500 flex items-center gap-1 font-semibold">
                        <Building2 className="w-3.5 h-3.5 text-[#0D6E6E]" />{" "}
                        Hotel Booking
                      </p>
                      <p className="font-extrabold text-slate-900 mt-1">
                        {docsObj.hotelDoc
                          ? "Uploaded ✓"
                          : workflow.hotelStatus || "In Progress"}
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-[#F4F7F8] border border-slate-200/80 text-xs">
                      <p className="text-slate-500 flex items-center gap-1 font-semibold">
                        <Bus className="w-3.5 h-3.5 text-[#0D6E6E]" /> Transport
                      </p>
                      <p className="font-extrabold text-slate-900 mt-1">
                        {docsObj.transportDoc
                          ? "Uploaded ✓"
                          : workflow.transportStatus || "In Progress"}
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-[#F4F7F8] border border-slate-200/80 text-xs">
                      <p className="text-slate-500 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#0D6E6E]" />{" "}
                        Saudi Visa
                      </p>
                      <p className="font-extrabold text-slate-900 mt-1">
                        {docsObj.visaDoc
                          ? "Uploaded ✓"
                          : workflow.visaStatus || "In Progress"}
                      </p>
                    </div>
                  </div>

                  {/* Download any uploaded docs + QR E-Voucher ONLY when ALL 4 docs are uploaded */}
                  {availableDocs.length > 0 && (
                    <div className="bg-[#EDF5F5] p-4 rounded-2xl space-y-2">
                      <p className="text-xs font-extrabold text-[#0D6E6E]">
                        Approved Documents Available ({availableDocs.length}/4):
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {availableDocs.map((doc, idx) => (
                          <a
                            key={idx}
                            href={doc.dataUrl}
                            download={doc.title}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:border-[#0D6E6E]"
                          >
                            <Download className="w-3.5 h-3.5 text-[#0D6E6E]" />
                            {doc.label} ({doc.title})
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {areAllFourUploaded ? (
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs font-bold text-emerald-800">
                        Alhamdulillah! All 4 travel documents (Ticket, Hotel,
                        Transport & Visa) are verified. Your Official QR
                        E-Voucher is ready.
                      </p>
                      <Link
                        to={`/voucher/${item.bookingId}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white text-xs font-bold shadow-2xs transition shrink-0"
                      >
                        <QrCode className="w-4 h-4" /> View Official QR Voucher
                      </Link>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                      Your QR E-Voucher will unlock automatically here once all
                      4 documents (Flight Ticket, Hotel Voucher, Transport
                      Voucher, and Saudi Visa) are uploaded by Admin.
                    </p>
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
