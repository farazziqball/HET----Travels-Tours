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

  const [packageTitle, setPackageTitle] = useState("");
  const [phone, setPhone] = useState("");
  const [roomType, setRoomType] = useState("Sharing");
  const [travelMonth, setTravelMonth] = useState("January 2026");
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

  // Customer Step 6, 7, 8, 9 Service Applications
  const [services, setServices] = useState({
    applyFlight: true,
    applyHotel: true,
    applyTransport: true,
    transportLegs: [...TRANSPORT_LEGS],
    applyVisa: true,
  });

  const [formError, setFormError] = useState("");
  const [submittedBooking, setSubmittedBooking] = useState(null);

  const activePackageTitle =
    packages.length === 0
      ? ""
      : packages.some((p) => p.title === packageTitle)
        ? packageTitle
        : packages.some((p) => p.title === queryPkg)
          ? queryPkg
          : packages[0].title;

  const handlePassengersChange = (val) => {
    const count = Math.max(1, Math.min(20, Number(val) || 1));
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

  const toggleTransportLeg = (leg) => {
    setServices((prev) => {
      const exists = prev.transportLegs.includes(leg);
      const nextLegs = exists
        ? prev.transportLegs.filter((item) => item !== leg)
        : [...prev.transportLegs, leg];
      return {
        ...prev,
        applyTransport: nextLegs.length > 0,
        transportLegs: nextLegs,
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (packages.length === 0 || !activePackageTitle.trim()) {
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

    const initialWorkflow = {
      flightStatus: services.applyFlight
        ? "Requested by Customer"
        : "Not Requested",
      hotelStatus: services.applyHotel
        ? "Requested by Customer"
        : "Not Requested",
      transportStatus: services.applyTransport
        ? "Requested by Customer"
        : "Not Requested",
      visaStatus: services.applyVisa
        ? "Requested by Customer"
        : "Not Requested",
      adminRemarks: "",
      postVisaDocuments: [],
    };

    const newRecord = {
      bookingId,
      fullName: leadPilgrim.name.trim(),
      phone: phone.trim(),
      cnic: leadPilgrim.cnic.trim() || leadPilgrim.passport.trim(),
      packageTitle: activePackageTitle,
      roomType,
      passengers: passengersCount,
      travelMonth,
      status: "Request Submitted",
      createdAt: today,
      pilgrimsJson: JSON.stringify(pilgrimsList),
      serviceSelectionsJson: JSON.stringify(services),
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
            Complete Application Submitted to Admin!
          </h2>
          <p className="urdu-sticker-sm text-base" dir="rtl" lang="ur">
            آپ کی مکمل درخواست، پاسپورٹ دستاویزات اور سروسز کی تفصیلات موصول ہو
            گئی ہیں۔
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
              <span className="text-slate-500">Applied Services:</span>
              <span className="font-bold text-slate-800 text-right">
                {[
                  services.applyFlight && "Flight Tickets",
                  services.applyHotel && "Hotel Bookings",
                  services.applyTransport && "Transportation",
                  services.applyVisa && "Saudi Visa",
                ]
                  .filter(Boolean)
                  .join(" • ")}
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
            Transportation, and Visa. Once your Visa arrives, your QR E-Voucher
            and documents will be available in Track Status.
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
              Submit Another Application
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
          Step-by-Step Pilgrim Application •{" "}
          <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
            آن لائن درخواست فارم
          </span>
        </span>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Package Booking & Service Application
        </h2>
        <p className="text-sm text-slate-600">
          Complete your package selection, enter details and upload passports
          for all pilgrims, and select your Flight, Hotel, Transportation & Visa
          applications.
        </p>
      </div>

      {!hasPackages && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">No Active Packages Available Right Now</p>
            <p className="mt-0.5">
              Online booking is paused until active packages are published.
              Please call 0322-2201098 / 0300-2414379 for assistance.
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
        {/* Step 2 & 3: Package & Pilgrims Count */}
        <div className="bg-white rounded-4xl p-7 border border-slate-200 shadow-2xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <span className="w-7 h-7 rounded-full bg-[#0D6E6E] text-white text-xs font-extrabold flex items-center justify-center">
              1
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Select Package & Number of Pilgrims
            </h3>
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
                onChange={(e) => setPackageTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0D6E6E]"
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

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                <Users className="w-3.5 h-3.5 inline mr-1" /> Number of Pilgrims
                *
              </label>
              <input
                type="number"
                min={1}
                max={20}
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

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                <Calendar className="w-3.5 h-3.5 inline mr-1" /> Preferred
                Travel Month / Date *
              </label>
              <input
                type="text"
                required
                disabled={!hasPackages}
                value={travelMonth}
                onChange={(e) => setTravelMonth(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D6E6E]"
              />
            </div>
          </div>
        </div>

        {/* Step 4 & 5: Details & Passport Upload for EVERY Pilgrim */}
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

        {/* Step 6, 7, 8, 9: Apply for Flight, Hotel, Transportation & Visa */}
        <div className="bg-white rounded-4xl p-7 border border-slate-200 shadow-2xs space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <span className="w-7 h-7 rounded-full bg-[#0D6E6E] text-white text-xs font-extrabold flex items-center justify-center">
              3
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Apply for Travel Services (Tickets, Hotels, Transport & Visa)
            </h3>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Step 6: Flight Tickets */}
            <label className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 bg-[#F4F7F8]/70 cursor-pointer hover:border-[#0D6E6E]">
              <input
                type="checkbox"
                checked={services.applyFlight}
                onChange={(e) =>
                  setServices({ ...services, applyFlight: e.target.checked })
                }
                className="mt-1 accent-[#0D6E6E] w-4 h-4"
              />
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Plane className="w-4 h-4 text-[#0D6E6E]" /> Apply for Flight
                  Tickets
                </p>
                <p className="text-xs text-slate-600">
                  Direct / Return airline seat reservation for all{" "}
                  {passengersCount} pilgrim(s).
                </p>
              </div>
            </label>

            {/* Step 7: Hotel Bookings */}
            <label className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 bg-[#F4F7F8]/70 cursor-pointer hover:border-[#0D6E6E]">
              <input
                type="checkbox"
                checked={services.applyHotel}
                onChange={(e) =>
                  setServices({ ...services, applyHotel: e.target.checked })
                }
                className="mt-1 accent-[#0D6E6E] w-4 h-4"
              />
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#0D6E6E]" /> Apply for
                  Hotel Bookings
                </p>
                <p className="text-xs text-slate-600">
                  Makkah & Madinah hotel rooms ({roomType}) near Haram.
                </p>
              </div>
            </label>

            {/* Step 9: Visa Application */}
            <label className="md:col-span-2 flex items-start gap-3 p-4 rounded-2xl border border-slate-200 bg-[#F4F7F8]/70 cursor-pointer hover:border-[#0D6E6E]">
              <input
                type="checkbox"
                checked={services.applyVisa}
                onChange={(e) =>
                  setServices({ ...services, applyVisa: e.target.checked })
                }
                className="mt-1 accent-[#0D6E6E] w-4 h-4"
              />
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4 text-[#0D6E6E]" /> Apply for
                  Saudi Visa
                </p>
                <p className="text-xs text-slate-600">
                  Official Umrah / Hajj Visa processing using uploaded
                  passports. Upon Visa Arrival, QR E-Voucher & documents will be
                  issued.
                </p>
              </div>
            </label>
          </div>

          {/* Step 8: Transportation Bookings */}
          <div className="p-5 rounded-3xl border border-slate-200 bg-[#F4F7F8]/70 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Bus className="w-4 h-4 text-[#0D6E6E]" /> Apply for
                Transportation Bookings
              </p>
              <span className="text-xs font-semibold text-[#0D6E6E]">
                {services.transportLegs.length} of {TRANSPORT_LEGS.length}{" "}
                Routes Selected
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {TRANSPORT_LEGS.map((leg) => {
                const checked = services.transportLegs.includes(leg);
                return (
                  <label
                    key={leg}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition ${
                      checked
                        ? "bg-white border-[#0D6E6E] text-[#0D6E6E] shadow-2xs"
                        : "bg-white/60 border-slate-200 text-slate-600"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTransportLeg(leg)}
                      className="accent-[#0D6E6E]"
                    />
                    <span>{leg}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={!hasPackages || !activePackageTitle}
          className="w-full py-4 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm shadow-md transition inline-flex items-center justify-center gap-2"
        >
          <CheckSquare className="w-4 h-4" />
          <span>Submit Complete Application to Admin •</span>
          <span dir="rtl" lang="ur" className="urdu-sticker-sm text-sm">
            درخواست جمع کروائیں
          </span>
        </button>
      </form>
    </div>
  );
}
