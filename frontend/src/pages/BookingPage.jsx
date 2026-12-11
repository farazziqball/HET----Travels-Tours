import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  CheckCircle2,
  Phone,
  Calendar,
  Users,
  FileText,
  AlertCircle,
} from "lucide-react";

export default function BookingPage({ packages, onAddBooking }) {
  const [searchParams] = useSearchParams();
  const queryPkg = searchParams.get("package") || "";

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    cnic: "",
    packageTitle: queryPkg || (packages[0]?.title ?? ""),
    roomType: "Quad Sharing",
    passengers: 1,
    travelMonth: "January 2026",
  });

  const [submittedBooking, setSubmittedBooking] = useState(null);

  useEffect(() => {
    if (packages.length === 0) {
      setForm((prev) => ({ ...prev, packageTitle: "" }));
      return;
    }

    const matched = packages.find((p) => p.title === queryPkg);
    if (matched) {
      setForm((prev) => ({ ...prev, packageTitle: matched.title }));
    } else if (
      !form.packageTitle ||
      !packages.some((p) => p.title === form.packageTitle)
    ) {
      setForm((prev) => ({ ...prev, packageTitle: packages[0].title }));
    }
  }, [packages, queryPkg]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (packages.length === 0 || !form.packageTitle.trim()) {
      return;
    }

    const randomNum = Math.floor(100 + Math.random() * 900);
    const newRecord = {
      bookingId: `HT-2026-${randomNum}`,
      ...form,
      status: "Pending Verification",
      createdAt: new Date().toISOString().split("T")[0],
    };
    onAddBooking(newRecord);
    setSubmittedBooking(newRecord);
  };

  if (submittedBooking) {
    return (
      <div className="max-w-xl mx-auto px-6 py-16">
        <div className="bg-white rounded-4xl p-8 md:p-10 border border-slate-200 shadow-lg text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-[#EDF5F5] text-[#0D6E6E] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Booking Request Received!
          </h2>
          <p className="urdu-sticker-sm text-base" dir="rtl" lang="ur">
            آپ کی بکنگ درخواست موصول ہو گئی ہے۔ ہمارا نمائندہ جلد آپ سے رابطہ
            کرے گا۔
          </p>

          <div className="bg-[#F4F7F8] rounded-2xl p-5 border border-slate-200 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Tracking ID:</span>
              <span className="font-extrabold text-[#0D6E6E]">
                {submittedBooking.bookingId}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Pilgrim Name:</span>
              <span className="font-bold text-slate-900">
                {submittedBooking.fullName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Selected Package:</span>
              <span className="font-bold text-slate-900">
                {submittedBooking.packageTitle}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                {submittedBooking.status}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/track"
              className="px-6 py-3 rounded-full bg-[#0D6E6E] text-white text-sm font-semibold hover:bg-[#0A5757] transition"
            >
              Track Booking Status
            </Link>
            <button
              onClick={() => setSubmittedBooking(null)}
              className="px-6 py-3 rounded-full bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 transition"
            >
              New Booking
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasPackages = packages.length > 0;

  return (
    <div className="max-w-5xl mx-auto px-6 py-14 grid lg:grid-cols-12 gap-10 items-start">
      <div className="lg:col-span-5 space-y-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[#0D6E6E]">
          Online Reservation •{" "}
          <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
            آن لائن بکنگ
          </span>
        </span>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Reserve Your Hajj or Umrah Seat
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Fill in your basic details below. Our team will verify your
          passport/CNIC and confirm your seat.
        </p>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3 text-sm">
          <p className="font-bold text-slate-900">
            Required Documents •{" "}
            <span dir="rtl" lang="ur" className="urdu-sticker-sm text-sm">
              ضروری کاغذات
            </span>
            :
          </p>
          <ul className="space-y-2 text-slate-600 text-xs">
            <li className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0D6E6E]" /> Valid Pakistani
              Passport (at least 8 months validity)
            </li>
            <li className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0D6E6E]" /> Copy of CNIC /
              B-Form (for children)
            </li>
            <li className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0D6E6E]" /> 2 Passport-size
              Photographs (White Background)
            </li>
          </ul>
          <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-[#0D6E6E]">
            <Phone className="w-4 h-4" /> Need Help? Call 0322-2201098 /
            0300-2414379
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-white rounded-4xl p-8 border border-slate-200 shadow-sm space-y-5"
      >
        {!hasPackages && (
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">
                No Active Packages Available Right Now
              </p>
              <p className="mt-0.5">
                Online booking is paused until packages are published. Please
                call or WhatsApp us directly for immediate seat reservation.
              </p>
            </div>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Full Name (as per Passport) *
            </label>
            <input
              type="text"
              required
              disabled={!hasPackages}
              placeholder="e.g. Muhammad Ahmed"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D6E6E] disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Mobile / WhatsApp Number *
            </label>
            <input
              type="tel"
              required
              disabled={!hasPackages}
              placeholder="03XX-XXXXXXX"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D6E6E] disabled:bg-slate-100"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              CNIC Number *
            </label>
            <input
              type="text"
              required
              disabled={!hasPackages}
              placeholder="42101-XXXXXXX-X"
              value={form.cnic}
              onChange={(e) => setForm({ ...form, cnic: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D6E6E] disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Select Package *
            </label>
            <select
              required
              disabled={!hasPackages}
              value={form.packageTitle}
              onChange={(e) =>
                setForm({ ...form, packageTitle: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0D6E6E] disabled:bg-slate-100"
            >
              {!hasPackages ? (
                <option value="">No packages available</option>
              ) : (
                packages.map((p) => (
                  <option key={p.id} value={p.title}>
                    {p.title} ({p.category})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Room Type
            </label>
            <select
              disabled={!hasPackages}
              value={form.roomType}
              onChange={(e) => setForm({ ...form, roomType: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0D6E6E] disabled:bg-slate-100"
            >
              <option>Quad Sharing</option>
              <option>Triple Sharing</option>
              <option>Double Sharing</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              <Users className="w-3.5 h-3.5 inline mr-1" /> Pilgrims
            </label>
            <input
              type="number"
              min="1"
              max="30"
              disabled={!hasPackages}
              value={form.passengers}
              onChange={(e) =>
                setForm({ ...form, passengers: Number(e.target.value) })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D6E6E] disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              <Calendar className="w-3.5 h-3.5 inline mr-1" /> Travel Month
            </label>
            <input
              type="text"
              disabled={!hasPackages}
              value={form.travelMonth}
              onChange={(e) =>
                setForm({ ...form, travelMonth: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D6E6E] disabled:bg-slate-100"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!hasPackages || !form.packageTitle}
          className="w-full py-3 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-md transition inline-flex items-center justify-center gap-2"
        >
          <span>Submit Booking Request •</span>
          <span dir="rtl" lang="ur" className="urdu-sticker-sm text-sm">
            بکنگ جمع کروائیں
          </span>
        </button>
      </form>
    </div>
  );
}
