import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  CheckCircle2,
  Phone,
  Calendar,
  Users,
  AlertCircle,
  Upload,
  Plane,
  Building2,
  Bus,
  FileCheck2,
  CheckSquare,
  ShieldCheck,
} from "lucide-react";

const MANDATORY_TRANSPORT_ROUTES = [
  "Jeddah Airport to Makkah",
  "Makkah to Madinah",
  "Madinah to Makkah",
  "Ziarats (Makkah & Madinah)",
  "Makkah to Jeddah Airport",
];

export default function BookingPage({ packages, onAddBooking }) {
  const [searchParams] = useSearchParams();
  const queryPkg = searchParams.get("package") || "";

  const [packageTitle, setPackageTitle] = useState("");
  const [phone, setPhone] = useState("");
  const [roomType, setRoomType] = useState("Sharing");
  const [selectedDepartureDate, setSelectedDepartureDate] = useState("");
  const [passengersCount, setPassengersCount] = useState(1);

  const [pilgrimsList, setPilgrimsList] = useState([
    {
      name: "",
      passport: "",
      cnic: "",
      gender: "MALE",
      type: "ADT",
      passportImage: "",
      passportFileName: "",
    },
  ]);

  const [formError, setFormError] = useState("");
  const [submittedBooking, setSubmittedBooking] = useState(null);

  const activePackage =
    packages.length === 0
      ? null
      : packages.find((p) => p.title === packageTitle) ||
        packages.find((p) => p.title === queryPkg) ||
        packages[0];

  const activePackageTitle = activePackage ? activePackage.title : "";

  const remainingSeats =
    activePackage &&
    activePackage.totalSeats != null &&
    activePackage.totalSeats > 0
      ? Math.max(0, activePackage.totalSeats - (activePackage.bookedSeats || 0))
      : 50;

  const packageDatesList = activePackage?.availableDates
    ? activePackage.availableDates
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean)
    : [];

  const activeDateValue =
    packageDatesList.length > 0
      ? packageDatesList.includes(selectedDepartureDate)
        ? selectedDepartureDate
        : packageDatesList[0]
      : selectedDepartureDate;

  const handlePassengersChange = (val) => {
    const maxAllowed = Math.max(1, remainingSeats);
    const count = Math.max(1, Math.min(maxAllowed, Number(val) || 1));
    setPassengersCount(count);
    setPilgrimsList((prev) => {
      const copy = [...prev];
      if (count > copy.length) {
        for (let i = copy.length; i < count; i++) {
          copy.push({
            name: "",
            passport: "",
            cnic: "",
            gender: "FEMALE",
            type: "ADT",
            passportImage: "",
            passportFileName: "",
          });
        }
      } else {
        copy.length = count;
      }
      return copy;
    });
  };

  const handlePackageSelection = (newTitle) => {
    setPackageTitle(newTitle);
    setSelectedDepartureDate("");
    const nextPkg = packages.find((p) => p.title === newTitle);
    const nextRemaining =
      nextPkg && nextPkg.totalSeats != null && nextPkg.totalSeats > 0
        ? Math.max(0, nextPkg.totalSeats - (nextPkg.bookedSeats || 0))
        : 50;
    if (passengersCount > nextRemaining && nextRemaining > 0) {
      handlePassengersChange(nextRemaining);
    }
  };

  const handlePilgrimChange = (idx, field, value) => {
    setPilgrimsList((prev) => {
      const updated = [...prev];
      updated[idx] = {
        ...updated[idx],
        [field]:
          field === "name" || field === "passport"
            ? value.toUpperCase()
            : value,
      };
      return updated;
    });
  };

  const handlePassportUpload = (idx, e) => {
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

        setPilgrimsList((prev) => {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            passportImage: compressed,
            passportFileName: file.name,
          };
          return updated;
        });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!activePackage || !activePackageTitle.trim()) {
      return;
    }

    if (passengersCount > remainingSeats) {
      setFormError(
        `Only ${remainingSeats} seat(s) left in this package. Please reduce the number of pilgrims.`,
      );
      return;
    }

    if (!activeDateValue || !activeDateValue.trim()) {
      setFormError("Please select your suitable departure date.");
      return;
    }

    for (let i = 0; i < pilgrimsList.length; i++) {
      if (!pilgrimsList[i].passportImage) {
        setFormError(
          `Please upload the passport picture for Pilgrim #${i + 1} (${pilgrimsList[i].name || "Unnamed"}).`,
        );
        return;
      }
    }

    const leadPilgrim = pilgrimsList[0];
    const randomNum = Math.floor(100 + Math.random() * 900);
    const bookingId = `HT-2026-${randomNum}`;
    const today = new Date().toISOString().split("T")[0];

    const mandatoryServices = {
      applyFlight: true,
      applyHotel: true,
      applyTransport: true,
      transportLegs: [...MANDATORY_TRANSPORT_ROUTES],
      applyVisa: true,
    };

    const initialWorkflow = {
      flightStatus: "Pending Agency Booking",
      hotelStatus: "Pending Agency Booking",
      transportStatus: "Pending Agency Booking",
      visaStatus: "Pending Visa Processing",
      uploadedDocuments: {
        ticketDoc: null,
        hotelDoc: null,
        transportDoc: null,
        visaDoc: null,
      },
      extractedDetails: {},
    };

    const newRecord = {
      bookingId,
      fullName: leadPilgrim.name.trim(),
      phone: phone.trim(),
      cnic: leadPilgrim.cnic.trim() || leadPilgrim.passport.trim(),
      packageId: activePackage.id,
      packageTitle: activePackageTitle,
      roomType,
      passengers: passengersCount,
      travelMonth: activeDateValue.trim(),
      status: "Request Submitted",
      createdAt: today,
      pilgrimsJson: JSON.stringify(pilgrimsList),
      serviceSelectionsJson: JSON.stringify(mandatoryServices),
      workflowJson: JSON.stringify(initialWorkflow),
      voucherJson: "",
    };

    onAddBooking(newRecord);
    setSubmittedBooking(newRecord);
  };

  if (submittedBooking) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-16">
        <div className="bg-white rounded-4xl p-8 md:p-10 border border-slate-200 shadow-lg text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-[#EDF5F5] text-[#0D6E6E] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Seat Reserved & Application Submitted to Admin!
          </h2>
          <p className="urdu-sticker-sm text-base" dir="rtl" lang="ur">
            آپ کی نشستیں محفوظ کر لی گئی ہیں اور مکمل درخواست ایڈمن کو موصول ہو
            گئی ہے۔
          </p>

          <div className="bg-[#F4F7F8] rounded-2xl p-5 border border-slate-200 text-left space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Tracking ID:</span>
              <span className="font-extrabold text-[#0D6E6E]">
                {submittedBooking.bookingId}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Lead Pilgrim:</span>
              <span className="font-bold text-slate-900">
                {submittedBooking.fullName} ({submittedBooking.passengers}{" "}
                Pilgrims)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Selected Package:</span>
              <span className="font-bold text-slate-900">
                {submittedBooking.packageTitle}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Departure Date:</span>
              <span className="font-bold text-slate-900">
                {submittedBooking.travelMonth}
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
            Admin will now process your Air Tickets, Hotels, Transportation, and
            Saudi Visa. As soon as your Visa document is uploaded, your QR
            E-Voucher and all documents will automatically unlock in Track
            Status.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/track"
              className="px-6 py-3 rounded-full bg-[#0D6E6E] text-white text-sm font-semibold hover:bg-[#0A5757] transition"
            >
              Track Application & Visa Status
            </Link>
            <button
              onClick={() => setSubmittedBooking(null)}
              className="px-6 py-3 rounded-full bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 transition"
            >
              Submit Another Booking
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasPackages = packages.length > 0;

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 space-y-8">
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-[#0D6E6E]">
          Seat-Limited Online Reservation •{" "}
          <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
            آن لائن بکنگ فارم
          </span>
        </span>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Book Package & Submit Pilgrim Passports
        </h2>
        <p className="text-sm text-slate-600">
          Select your package, choose your suitable departure date, enter
          details and upload passports for all pilgrims.
        </p>
      </div>

      {!hasPackages && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">No Seats Available Right Now</p>
            <p className="mt-0.5">
              All published packages have reached their seat capacity. Please
              call 0322-2201098 / 0300-2414379 for upcoming group departures.
            </p>
          </div>
        </div>
      )}

      {formError && (
        <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step 1: Package, Seat Availability, Departure Date & Pilgrims Count */}
        <div className="bg-white rounded-4xl p-7 border border-slate-200 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#0D6E6E] text-white text-xs font-extrabold flex items-center justify-center">
                1
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                Select Package, Departure Date & Pilgrims
              </h3>
            </div>
            {activePackage?.totalSeats > 0 && (
              <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
                {remainingSeats} Seats Available out of{" "}
                {activePackage.totalSeats}
              </span>
            )}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Select Package *
              </label>
              <select
                required
                disabled={!hasPackages}
                value={activePackageTitle}
                onChange={(e) => handlePackageSelection(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0D6E6E]"
              >
                {!hasPackages ? (
                  <option value="">No packages available</option>
                ) : (
                  packages.map((p) => {
                    const left =
                      p.totalSeats > 0
                        ? ` — ${Math.max(0, p.totalSeats - (p.bookedSeats || 0))} Seats Left`
                        : "";
                    return (
                      <option key={p.id} value={p.title}>
                        {p.title} ({p.category}){left}
                      </option>
                    );
                  })
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                <Users className="w-3.5 h-3.5 inline mr-1" /> Number of Pilgrims
                *
              </label>
              <input
                type="number"
                min={1}
                max={Math.max(1, remainingSeats)}
                required
                disabled={!hasPackages}
                value={passengersCount}
                onChange={(e) => handlePassengersChange(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-bold focus:outline-none focus:border-[#0D6E6E]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Room Sharing Type
              </label>
              <select
                disabled={!hasPackages}
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0D6E6E]"
              >
                <option value="Sharing">Sharing</option>
                <option value="Quint Sharing">Quint Sharing</option>
                <option value="Quad Sharing">Quad Sharing</option>
                <option value="Triple Sharing">Triple Sharing</option>
                <option value="Double Sharing">Double Sharing</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                <Calendar className="w-3.5 h-3.5 inline mr-1" /> Select Suitable
                Departure Date *
              </label>
              {packageDatesList.length > 0 ? (
                <select
                  required
                  disabled={!hasPackages}
                  value={activeDateValue}
                  onChange={(e) => setSelectedDepartureDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white font-semibold focus:outline-none focus:border-[#0D6E6E]"
                >
                  {packageDatesList.map((dt, i) => (
                    <option key={i} value={dt}>
                      {dt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="date"
                  required
                  disabled={!hasPackages}
                  value={selectedDepartureDate}
                  onChange={(e) => setSelectedDepartureDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D6E6E]"
                />
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                <Phone className="w-3.5 h-3.5 inline mr-1" /> Lead Mobile /
                WhatsApp Number *
              </label>
              <input
                type="tel"
                required
                disabled={!hasPackages}
                placeholder="03XX-XXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D6E6E]"
              />
            </div>
          </div>
        </div>

        {/* Step 2: Details & Passport Upload for EVERY Pilgrim */}
        <div className="bg-white rounded-4xl p-7 border border-slate-200 shadow-2xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#0D6E6E] text-white text-xs font-extrabold flex items-center justify-center">
                2
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                Every Pilgrim Details & Passport Upload ({passengersCount})
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Pilgrim #1 is Lead Passenger
            </span>
          </div>

          <div className="space-y-4">
            {pilgrimsList.map((pilgrim, idx) => (
              <div
                key={idx}
                className="p-5 rounded-3xl bg-[#F4F7F8] border border-slate-200/90 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#0D6E6E]">
                    Pilgrim #{idx + 1} {idx === 0 ? "(Lead Pilgrim)" : ""}
                  </span>
                  {pilgrim.passportImage && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Passport Attached
                    </span>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <input
                    type="text"
                    required
                    disabled={!hasPackages}
                    placeholder="Full Name (as per Passport) *"
                    value={pilgrim.name}
                    onChange={(e) =>
                      handlePilgrimChange(idx, "name", e.target.value)
                    }
                    className="lg:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs uppercase"
                  />
                  <input
                    type="text"
                    required
                    disabled={!hasPackages}
                    placeholder="Passport Number *"
                    value={pilgrim.passport}
                    onChange={(e) =>
                      handlePilgrimChange(idx, "passport", e.target.value)
                    }
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs uppercase"
                  />
                  <input
                    type="text"
                    required
                    disabled={!hasPackages}
                    placeholder="CNIC / B-Form *"
                    value={pilgrim.cnic}
                    onChange={(e) =>
                      handlePilgrimChange(idx, "cnic", e.target.value)
                    }
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      disabled={!hasPackages}
                      value={pilgrim.gender}
                      onChange={(e) =>
                        handlePilgrimChange(idx, "gender", e.target.value)
                      }
                      className="px-2.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                    >
                      <option value="MALE">MALE</option>
                      <option value="FEMALE">FEMALE</option>
                    </select>
                    <select
                      disabled={!hasPackages}
                      value={pilgrim.type}
                      onChange={(e) =>
                        handlePilgrimChange(idx, "type", e.target.value)
                      }
                      className="px-2.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                    >
                      <option value="ADT">ADT</option>
                      <option value="CHD">CHD</option>
                      <option value="INF">INF</option>
                    </select>
                  </div>
                </div>

                {/* Passport Upload Box */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-[#0D6E6E]/50 hover:border-[#0D6E6E] bg-white cursor-pointer text-xs font-bold text-[#0D6E6E] transition">
                    <Upload className="w-4 h-4" />
                    <span>
                      {pilgrim.passportImage
                        ? `Replace Passport (${pilgrim.passportFileName || "Uploaded"})`
                        : `Upload Passport Copy for Pilgrim #${idx + 1} *`}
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
                    <img
                      src={pilgrim.passportImage}
                      alt={`Passport ${idx + 1}`}
                      className="h-14 w-24 object-cover rounded-lg border border-slate-300"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Step 3: Mandatory Complete Agency Services Included (Read-Only Guarantee) */}
        <div className="bg-white rounded-4xl p-7 border border-slate-200 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#0D6E6E] text-white text-xs font-extrabold flex items-center justify-center">
                3
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                Complete Travel Services Provided by Haramain-e-Tayyaba
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EDF5F5] text-[#0D6E6E] text-xs font-extrabold">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Included in Package
            </span>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl border border-[#0D6E6E]/25 bg-[#F4F7F8] space-y-1.5">
              <p className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <Plane className="w-4 h-4 text-[#0D6E6E]" /> Flight Tickets
              </p>
              <p className="text-xs text-slate-600">
                Return airline tickets arranged by our agency for all{" "}
                {passengersCount} pilgrim(s).
              </p>
              <span className="inline-block text-[11px] font-bold text-[#0D6E6E]">
                ✓ Included
              </span>
            </div>

            <div className="p-4 rounded-2xl border border-[#0D6E6E]/25 bg-[#F4F7F8] space-y-1.5">
              <p className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-[#0D6E6E]" /> Hotel Bookings
              </p>
              <p className="text-xs text-slate-600">
                Makkah & Madinah hotel accommodation ({roomType}) arranged by
                our agency.
              </p>
              <span className="inline-block text-[11px] font-bold text-[#0D6E6E]">
                ✓ Included
              </span>
            </div>

            <div className="p-4 rounded-2xl border border-[#0D6E6E]/25 bg-[#F4F7F8] space-y-1.5">
              <p className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-[#0D6E6E]" /> Saudi Visa
              </p>
              <p className="text-xs text-slate-600">
                Official Umrah / Hajj Visa processing & QR E-Voucher upon Visa
                upload.
              </p>
              <span className="inline-block text-[11px] font-bold text-[#0D6E6E]">
                ✓ Included
              </span>
            </div>
          </div>

          <div className="p-5 rounded-3xl border border-[#0D6E6E]/25 bg-[#EDF5F5]/60 space-y-3">
            <p className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Bus className="w-4 h-4 text-[#0D6E6E]" /> Complete Saudi
              Transportation Included:
            </p>
            <div className="flex flex-wrap gap-2">
              {MANDATORY_TRANSPORT_ROUTES.map((route) => (
                <span
                  key={route}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 shadow-2xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0D6E6E]" />
                  {route}
                </span>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={!hasPackages || !activePackageTitle || remainingSeats <= 0}
          className="w-full py-4 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm shadow-md transition inline-flex items-center justify-center gap-2"
        >
          <CheckSquare className="w-4 h-4" />
          <span>Confirm Seat & Submit Application •</span>
          <span dir="rtl" lang="ur" className="urdu-sticker-sm text-sm">
            بکنگ مکمل کریں
          </span>
        </button>
      </form>
    </div>
  );
}
