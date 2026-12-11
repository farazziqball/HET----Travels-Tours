import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  CheckCircle2,
  Phone,
  Calendar,
  Users,
  FileText,
  AlertCircle,
  Upload,
  Plane,
  Building2,
  Car,
  ShieldCheck,
  X,
} from "lucide-react";

const TRANSPORT_LEGS = [
  "Jeddah Airport to Makkah",
  "Makkah to Madinah",
  "Madinah to Makkah",
  "Ziarats (Makkah & Madinah)",
  "Makkah to Jeddah Airport",
];

export default function BookingPage({ packages, onAddBooking }) {
  const [searchParams] = useSearchParams();
  const queryPkg = searchParams.get("package") || "";

  const [form, setForm] = useState({
    phone: "",
    cnic: "",
    packageTitle: "",
    roomType: "Quad Sharing",
    passengers: 1,
    travelMonth: "January 2026",
    pilgrimsList: [
      {
        name: "",
        passport: "",
        gender: "MALE",
        type: "ADT",
        passportImage: "",
      },
    ],
    // Services Application
    applyFlight: true,
    preferredAirline: "Saudi Airlines / PIA (Direct)",
    departureCity: "Karachi (KHI)",
    applyHotel: true,
    hotelPreference: "As per Selected Package (Makkah & Madinah)",
    applyTransport: true,
    transportLegs: [...TRANSPORT_LEGS],
    applyVisa: true,
  });

  const [submittedBooking, setSubmittedBooking] = useState(null);

  const activePackageTitle =
    packages.length === 0
      ? ""
      : packages.some((p) => p.title === form.packageTitle)
        ? form.packageTitle
        : packages.some((p) => p.title === queryPkg)
          ? queryPkg
          : packages[0].title;

  const handlePassengerCountChange = (val) => {
    const count = Math.max(1, Math.min(20, Number(val) || 1));
    const list = [...form.pilgrimsList];
    if (count > list.length) {
      for (let i = list.length; i < count; i++) {
        list.push({
          name: "",
          passport: "",
          gender: "FEMALE",
          type: "ADT",
          passportImage: "",
        });
      }
    } else {
      list.length = count;
    }
    setForm({ ...form, passengers: count, pilgrimsList: list });
  };

  const handlePilgrimChange = (index, field, value) => {
    const updated = [...form.pilgrimsList];
    updated[index] = {
      ...updated[index],
      [field]:
        field === "name" || field === "passport" ? value.toUpperCase() : value,
    };
    setForm({ ...form, pilgrimsList: updated });
  };

  const handlePassportUpload = (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxWidth = 900;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL("image/jpeg", 0.78);
        handlePilgrimChange(index, "passportImage", compressed);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const toggleTransportLeg = (leg) => {
    setForm((prev) => {
      const exists = prev.transportLegs.includes(leg);
      return {
        ...prev,
        transportLegs: exists
          ? prev.transportLegs.filter((l) => l !== leg)
          : [...prev.transportLegs, leg],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (packages.length === 0 || !activePackageTitle.trim()) return;

    const missingPassport = form.pilgrimsList.some((p) => !p.passportImage);
    if (missingPassport) {
      alert("Please upload the passport picture for every pilgrim.");
      return;
    }

    const randomNum = Math.floor(100 + Math.random() * 900);
    const leadPilgrim = form.pilgrimsList[0];
    const today = new Date().toISOString().split("T")[0];

    const workflowData = {
      pilgrims: form.pilgrimsList,
      requests: {
        flight: {
          applied: form.applyFlight,
          airline: form.preferredAirline,
          departureCity: form.departureCity,
        },
        hotel: {
          applied: form.applyHotel,
          preference: form.hotelPreference,
        },
        transport: {
          applied: form.applyTransport,
          legs: form.transportLegs,
        },
        visa: {
          applied: form.applyVisa,
        },
      },
      adminProgress: {
        ticketBooked: false,
        hotelBooked: false,
        transportBooked: false,
        visaApplied: false,
        visaArrived: false,
        documentsSubmitted: false,
      },
    };

    const initialVoucherData = {
      passengersList: form.pilgrimsList.map((p) => ({
        name: p.name.trim(),
        passport: p.passport.trim(),
        gender: p.gender,
        type: p.type,
      })),
      routePlan: "KHI - JED - MAKKAH - MADINAH - MAKKAH - JED - KHI",
      makkahContact: "Irfan / Arsalan",
      makkahPhone: "+966538656549",
      madinahContact: "Masood Sahab",
      madinahPhone: "+966 538 015196",
    };

    const newRecord = {
      bookingId: `HT-2026-${randomNum}`,
      fullName: leadPilgrim.name.trim(),
      phone: form.phone.trim(),
      cnic: form.cnic.trim() || leadPilgrim.passport.trim(),
      packageTitle: activePackageTitle,
      roomType: form.roomType,
      passengers: Number(form.passengers),
      travelMonth: form.travelMonth,
      status: "Request Submitted",
      createdAt: today,
      workflowJson: JSON.stringify(workflowData),
      voucherJson: JSON.stringify(initialVoucherData),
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
            Complete Application & Passports Submitted!
          </h2>
          <p className="urdu-sticker-sm text-base" dir="rtl" lang="ur">
            آپ کے تمام زائرین کی تفصیلات، پاسپورٹس اور بکنگ درخواست ایڈمن کو
            موصول ہو گئی ہے۔
          </p>

          <div className="bg-[#F4F7F8] rounded-2xl p-5 border border-slate-200 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Tracking ID:</span>
              <span className="font-extrabold text-[#0D6E6E]">
                {submittedBooking.bookingId}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Lead Pilgrim:</span>
              <span className="font-bold text-slate-900">
                {submittedBooking.fullName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Pilgrims:</span>
              <span className="font-bold text-slate-900">
                {submittedBooking.passengers} Pilgrim(s)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Selected Package:</span>
              <span className="font-bold text-slate-900">
                {submittedBooking.packageTitle}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Current Stage:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                {submittedBooking.status}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Admin will now process your Flight Tickets, Hotel Bookings,
            Transportation, and Visa. Once your Visa arrives, your official QR
            E-Voucher & documents will be unlocked on the Track page.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/track"
              className="px-6 py-3 rounded-full bg-[#0D6E6E] text-white text-sm font-semibold hover:bg-[#0A5757] transition"
            >
              Track Live Progress
            </Link>
            <button
              onClick={() => setSubmittedBooking(null)}
              className="px-6 py-3 rounded-full bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 transition"
            >
              New Application
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasPackages = packages.length > 0;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
      <div className="max-w-3xl space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-[#0D6E6E]">
          Complete Pilgrim Application •{" "}
          <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
            مکمل آن لائن درخواست
          </span>
        </span>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Select Package, Enter Pilgrims & Apply for Services
        </h2>
        <p className="text-sm text-slate-600">
          Follow the steps below: choose your package, enter details and
          passport copies for every pilgrim, and apply for Flight Tickets,
          Hotels, Transportation, and Visa in one submission.
        </p>
      </div>

      {!hasPackages && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">No Active Packages Available Right Now</p>
            <p className="mt-0.5">
              All current packages have reached their last booking date or none
              are published yet. Please call 0322-2201098 / 0300-2414379.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* STEP 1 & 2: Package, Pilgrims Count & Contact */}
        <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-2xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <span className="w-7 h-7 rounded-full bg-[#0D6E6E] text-white text-xs font-extrabold flex items-center justify-center">
              1
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Package Selection & Group Size
            </h3>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Select Active Package *
              </label>
              <select
                required
                disabled={!hasPackages}
                value={activePackageTitle}
                onChange={(e) =>
                  setForm({ ...form, packageTitle: e.target.value })
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0D6E6E] disabled:bg-slate-100"
              >
                {!hasPackages ? (
                  <option value="">No active packages</option>
                ) : (
                  packages.map((p) => (
                    <option key={p.id} value={p.title}>
                      {p.title} ({p.category})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                <Users className="w-3.5 h-3.5 inline mr-1 text-[#0D6E6E]" />
                Number of Pilgrims *
              </label>
              <input
                type="number"
                min="1"
                max="20"
                required
                disabled={!hasPackages}
                value={form.passengers}
                onChange={(e) => handlePassengerCountChange(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold focus:outline-none focus:border-[#0D6E6E] disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Room Sharing Type *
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
                <Phone className="w-3.5 h-3.5 inline mr-1 text-[#0D6E6E]" />
                Lead Mobile / WhatsApp *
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

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Lead CNIC Number *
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
                <Calendar className="w-3.5 h-3.5 inline mr-1 text-[#0D6E6E]" />
                Preferred Travel Month *
              </label>
              <input
                type="text"
                required
                disabled={!hasPackages}
                value={form.travelMonth}
                onChange={(e) =>
                  setForm({ ...form, travelMonth: e.target.value })
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D6E6E] disabled:bg-slate-100"
              />
            </div>
          </div>
        </div>

        {/* STEP 2: Every Pilgrim's Details & Passport Upload */}
        <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#0D6E6E] text-white text-xs font-extrabold flex items-center justify-center">
                2
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                Pilgrim Details & Passport Uploads ({form.passengers}{" "}
                {form.passengers === 1 ? "Pilgrim" : "Pilgrims"})
              </h3>
            </div>
            <span className="text-xs font-semibold text-[#0D6E6E]">
              Upload clear front-page passport scan/photo for each pilgrim
            </span>
          </div>

          <div className="space-y-4">
            {form.pilgrimsList.map((pilgrim, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-[#F4F7F8] border border-slate-200/80 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#0D6E6E]">
                    Pilgrim #{idx + 1}{" "}
                    {idx === 0 ? "(Lead Passenger)" : "(Family / Group Member)"}
                  </span>
                  {pilgrim.passportImage && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Passport Attached
                    </span>
                  )}
                </div>

                <div className="grid sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Full Name (as per Passport) *
                    </label>
                    <input
                      type="text"
                      required
                      disabled={!hasPackages}
                      placeholder="MUHAMMAD AHMED"
                      value={pilgrim.name}
                      onChange={(e) =>
                        handlePilgrimChange(idx, "name", e.target.value)
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs uppercase"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Passport Number *
                    </label>
                    <input
                      type="text"
                      required
                      disabled={!hasPackages}
                      placeholder="AB1234567"
                      value={pilgrim.passport}
                      onChange={(e) =>
                        handlePilgrimChange(idx, "passport", e.target.value)
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs uppercase font-mono"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Gender
                    </label>
                    <select
                      disabled={!hasPackages}
                      value={pilgrim.gender}
                      onChange={(e) =>
                        handlePilgrimChange(idx, "gender", e.target.value)
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                    >
                      <option value="MALE">MALE</option>
                      <option value="FEMALE">FEMALE</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Category
                    </label>
                    <select
                      disabled={!hasPackages}
                      value={pilgrim.type}
                      onChange={(e) =>
                        handlePilgrimChange(idx, "type", e.target.value)
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                    >
                      <option value="ADT">Adult (ADT)</option>
                      <option value="CHD">Child (CHD)</option>
                      <option value="INF">Infant (INF)</option>
                    </select>
                  </div>
                </div>

                {/* Passport Image Upload */}
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-[#0D6E6E]/50 hover:border-[#0D6E6E] bg-white cursor-pointer text-xs font-bold text-[#0D6E6E] transition">
                    <Upload className="w-4 h-4" />
                    <span>
                      {pilgrim.passportImage
                        ? `Change Pilgrim #${idx + 1} Passport`
                        : `Upload Pilgrim #${idx + 1} Passport *`}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={!hasPackages}
                      onChange={(e) => handlePassportUpload(idx, e)}
                      className="hidden"
                    />
                  </label>

                  {pilgrim.passportImage && (
                    <div className="relative inline-block">
                      <img
                        src={pilgrim.passportImage}
                        alt={`Pilgrim ${idx + 1} Passport`}
                        className="h-14 w-24 object-cover rounded-lg border border-slate-300 shadow-2xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handlePilgrimChange(idx, "passportImage", "")
                        }
                        className="absolute -top-2 -right-2 p-0.5 rounded-full bg-red-600 text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* STEP 3: Apply for Flight Tickets, Hotel Bookings, Transportation & Visa */}
        <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-2xs space-y-6">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <span className="w-7 h-7 rounded-full bg-[#0D6E6E] text-white text-xs font-extrabold flex items-center justify-center">
              3
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Apply for Flight Tickets, Hotels, Transportation & Visa
            </h3>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* 6. Apply for Flight Tickets */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-[#F4F7F8]/60 space-y-3">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="inline-flex items-center gap-2 font-extrabold text-sm text-slate-900">
                  <Plane className="w-4 h-4 text-[#0D6E6E]" /> Apply for Flight
                  Tickets
                </span>
                <input
                  type="checkbox"
                  checked={form.applyFlight}
                  onChange={(e) =>
                    setForm({ ...form, applyFlight: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0D6E6E]"
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Departure City
                  </label>
                  <input
                    type="text"
                    disabled={!form.applyFlight}
                    value={form.departureCity}
                    onChange={(e) =>
                      setForm({ ...form, departureCity: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Airline Preference
                  </label>
                  <input
                    type="text"
                    disabled={!form.applyFlight}
                    value={form.preferredAirline}
                    onChange={(e) =>
                      setForm({ ...form, preferredAirline: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                </div>
              </div>
            </div>

            {/* 7. Apply for Hotel Bookings */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-[#F4F7F8]/60 space-y-3">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="inline-flex items-center gap-2 font-extrabold text-sm text-slate-900">
                  <Building2 className="w-4 h-4 text-[#0D6E6E]" /> Apply for
                  Hotel Bookings
                </span>
                <input
                  type="checkbox"
                  checked={form.applyHotel}
                  onChange={(e) =>
                    setForm({ ...form, applyHotel: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0D6E6E]"
                />
              </label>
              <div className="pt-1">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Makkah & Madinah Accommodation Notes
                </label>
                <input
                  type="text"
                  disabled={!form.applyHotel}
                  value={form.hotelPreference}
                  onChange={(e) =>
                    setForm({ ...form, hotelPreference: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>
            </div>

            {/* 8. Apply for Transportation Bookings */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-[#F4F7F8]/60 space-y-3">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="inline-flex items-center gap-2 font-extrabold text-sm text-slate-900">
                  <Car className="w-4 h-4 text-[#0D6E6E]" /> Apply for
                  Transportation Bookings
                </span>
                <input
                  type="checkbox"
                  checked={form.applyTransport}
                  onChange={(e) =>
                    setForm({ ...form, applyTransport: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0D6E6E]"
                />
              </label>
              <div className="flex flex-wrap gap-2 pt-1">
                {TRANSPORT_LEGS.map((leg) => {
                  const active = form.transportLegs.includes(leg);
                  return (
                    <button
                      type="button"
                      key={leg}
                      disabled={!form.applyTransport}
                      onClick={() => toggleTransportLeg(leg)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition ${
                        active
                          ? "bg-[#0D6E6E] text-white border-[#0D6E6E]"
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      {active ? "✓ " : "+ "}
                      {leg}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 9. Apply for Visa */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-[#F4F7F8]/60 space-y-3">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="inline-flex items-center gap-2 font-extrabold text-sm text-slate-900">
                  <ShieldCheck className="w-4 h-4 text-[#0D6E6E]" /> Apply for
                  Saudi Umrah / Hajj Visa
                </span>
                <input
                  type="checkbox"
                  checked={form.applyVisa}
                  onChange={(e) =>
                    setForm({ ...form, applyVisa: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0D6E6E]"
                />
              </label>
              <p className="text-xs text-slate-600 leading-relaxed pt-1">
                Saudi Visa & Health Insurance will be processed using the
                uploaded passports. Once your Visa arrives, your official QR
                E-Voucher and travel documents will be issued immediately.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0D6E6E]">
              <FileText className="w-4 h-4" />
              <span>Need Assistance? Call 0322-2201098 / 0300-2414379</span>
            </div>

            <button
              type="submit"
              disabled={!hasPackages || !activePackageTitle}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-md transition inline-flex items-center justify-center gap-2"
            >
              <span>Submit Complete Application •</span>
              <span dir="rtl" lang="ur" className="urdu-sticker-sm text-sm">
                درخواست جمع کروائیں
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
