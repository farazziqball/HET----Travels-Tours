import { useState } from "react";
import { Navigate, Link } from "react-router-dom";
import {
  Plus,
  Trash2,
  LogOut,
  FileText,
  QrCode,
  X,
  Save,
  UserPlus,
  ImagePlus,
} from "lucide-react";

export default function AdminDashboard({
  isAuthenticated,
  onLogout,
  packages,
  onAddPackage,
  onDeletePackage,
  bookings,
  onAddBooking,
  onDeleteBooking,
  onUpdateBookingStatus,
  onSaveVoucher,
}) {
  const [newPkg, setNewPkg] = useState({
    category: "Umrah",
    title: "",
    urduTitle: "",
    duration: "",
    distance: "",
    priceQuad: "",
    priceTriple: "",
    priceDouble: "",
    imageUrl: "",
  });

  // Manual Add Booking Modal State
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualBooking, setManualBooking] = useState({
    phone: "",
    packageTitle: packages[0]?.title || "",
    roomType: "Sharing",
    passengers: 1,
    travelMonth: "January 2026",
    status: "Confirmed",
    pilgrimsList: [{ name: "", passport: "", gender: "MALE", type: "ADT" }],
  });

  // Voucher Editor Modal State
  const [editingBooking, setEditingBooking] = useState(null);
  const [voucherForm, setVoucherForm] = useState(null);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Compress uploaded flyer picture cleanly
  const handlePackageImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.82);

        setNewPkg((prev) => ({ ...prev, imageUrl: compressedDataUrl }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleTotalPilgrimsChange = (count) => {
    const safeCount = Math.max(1, Math.min(20, Number(count) || 1));
    const currentList = [...manualBooking.pilgrimsList];

    if (safeCount > currentList.length) {
      for (let i = currentList.length; i < safeCount; i++) {
        currentList.push({
          name: "",
          passport: "",
          gender: "FEMALE",
          type: "ADT",
        });
      }
    } else {
      currentList.length = safeCount;
    }

    setManualBooking({
      ...manualBooking,
      passengers: safeCount,
      pilgrimsList: currentList,
    });
  };

  const handlePilgrimFieldChange = (index, field, value) => {
    const updated = [...manualBooking.pilgrimsList];
    updated[index] = {
      ...updated[index],
      [field]:
        field === "name" || field === "passport" ? value.toUpperCase() : value,
    };
    setManualBooking({ ...manualBooking, pilgrimsList: updated });
  };

  const handleCreateManualBooking = async (e) => {
    e.preventDefault();
    if (packages.length === 0 || !manualBooking.packageTitle) return;

    const generatedId = `HT-2026-${Math.floor(100 + Math.random() * 899)}`;
    const today = new Date().toISOString().split("T")[0];

    const leadPilgrim = manualBooking.pilgrimsList[0] || {
      name: "PILGRIM",
      passport: "",
    };
    const formattedPassengers = manualBooking.pilgrimsList.map((p) => ({
      name: p.name.trim(),
      passport: p.passport.trim(),
      gender: p.gender,
      type: p.type,
    }));

    const roomLabel =
      manualBooking.roomType === "Sharing"
        ? "SHARING"
        : `1 ${manualBooking.roomType.split(" ")[0].toUpperCase()}`;

    const initialVoucherData = {
      passengersList: formattedPassengers,
      hotels: [
        {
          hotelName:
            "SARI MARMARAH / SARIYA AL TALAIYA / SHAMOOQ AL MAQAM / SIMILAR",
          city: "MAKKAH",
          beds: manualBooking.passengers,
          rooms: 1,
          roomType: roomLabel,
          nights: 6,
          checkIn: "07-08-2026",
          checkInTime: "16:00",
          checkOut: "13-08-2026",
          checkOutTime: "12:00",
        },
        {
          hotelName: "RETAJ AL MADINA / SIMILAR",
          city: "MADINAH",
          beds: manualBooking.passengers,
          rooms: 1,
          roomType: roomLabel,
          nights: 5,
          checkIn: "13-08-2026",
          checkInTime: "16:00",
          checkOut: "18-08-2026",
          checkOutTime: "12:00",
        },
        {
          hotelName:
            "SARI MARMARAH / SARIYA AL TALAIYA / SHAMOOQ AL MAQAM / SIMILAR",
          city: "MAKKAH",
          beds: manualBooking.passengers,
          rooms: 1,
          roomType: roomLabel,
          nights: 8,
          checkIn: "18-08-2026",
          checkInTime: "16:00",
          checkOut: "26-08-2026",
          checkOutTime: "12:00",
        },
      ],
      flights: [
        {
          type: "Departure",
          flight: "SV-705",
          sector: "KHI - JED",
          date: "2026-08-07",
          depTime: "03:15:00",
          arrTime: "05:15:00",
          pnr: "7NDUT",
        },
        {
          type: "Arrival",
          flight: "SV-704",
          sector: "JED - KHI",
          date: "2026-08-26",
          depTime: "19:15:00",
          arrTime: "01:20:00",
          pnr: "7NDIJT",
        },
      ],
      routePlan: "KHI - JED - MAKKAH - MADINAH - MAKKAH - JED - KHI",
      makkahContact: "Irfan / Arsalan",
      makkahPhone: "+966538656549",
      madinahContact: "Masood Sahab",
      madinahPhone: "+966 538 015196",
    };

    const newRecord = {
      bookingId: generatedId,
      fullName: leadPilgrim.name.trim(),
      phone: manualBooking.phone.trim(),
      cnic: leadPilgrim.passport.trim(),
      packageTitle: manualBooking.packageTitle,
      roomType: manualBooking.roomType,
      passengers: Number(manualBooking.passengers),
      travelMonth: manualBooking.travelMonth,
      status: manualBooking.status,
      createdAt: today,
      voucherJson: JSON.stringify(initialVoucherData),
    };

    await onAddBooking(newRecord);
    setShowManualModal(false);
    setManualBooking({
      phone: "",
      packageTitle: packages[0]?.title || "",
      roomType: "Sharing",
      passengers: 1,
      travelMonth: "January 2026",
      status: "Confirmed",
      pilgrimsList: [{ name: "", passport: "", gender: "MALE", type: "ADT" }],
    });
  };

  const handleCreatePackage = (e) => {
    e.preventDefault();
    const hasImage = Boolean(newPkg.imageUrl);
    const defaultUrdu =
      newPkg.category === "Hajj" ? "خصوصی حج پیکج" : "خصوصی عمرہ پیکج";

    const created = {
      id: `PKG-${Math.floor(300 + Math.random() * 600)}`,
      category: newPkg.category,
      title:
        newPkg.title.trim() ||
        (hasImage
          ? `${newPkg.category} Flyer Package`
          : `14 Days ${newPkg.category} Package`),
      urduTitle: newPkg.urduTitle.trim() || defaultUrdu,
      duration: newPkg.duration.trim() || (hasImage ? "See Flyer" : "14 Days"),
      distance:
        newPkg.distance.trim() ||
        (hasImage ? "Details in Flyer" : "700m – 800m from Haram"),
      priceQuad: newPkg.priceQuad.trim() || (hasImage ? "As per Flyer" : ""),
      priceTriple:
        newPkg.priceTriple.trim() || (hasImage ? "As per Flyer" : ""),
      priceDouble:
        newPkg.priceDouble.trim() || (hasImage ? "As per Flyer" : ""),
      imageUrl: newPkg.imageUrl,
      popular: false,
      features: [
        "Direct Return Flight Ticket",
        "Saudi Visa & Insurance",
        "Clean Family Hotels",
        "AC Transport & Ziyarat",
      ],
    };

    onAddPackage(created);
    setNewPkg({
      category: "Umrah",
      title: "",
      urduTitle: "",
      duration: "",
      distance: "",
      priceQuad: "",
      priceTriple: "",
      priceDouble: "",
      imageUrl: "",
    });
  };

  const openVoucherEditor = (booking) => {
    let parsed = {};
    try {
      if (booking.voucherJson) parsed = JSON.parse(booking.voucherJson);
    } catch {
      parsed = {};
    }

    const defaultRoomLabel =
      booking.roomType === "Sharing"
        ? "SHARING"
        : `1 ${booking.roomType.split(" ")[0].toUpperCase()}`;

    setEditingBooking(booking);
    setVoucherForm({
      passengersList: parsed.passengersList || [
        {
          name: booking.fullName.toUpperCase(),
          passport: booking.cnic || "",
          gender: "MALE",
          type: "ADT",
        },
      ],
      hotels: parsed.hotels || [
        {
          hotelName:
            "SARI MARMARAH / SARIYA AL TALAIYA / SHAMOOQ AL MAQAM / SIMILAR",
          city: "MAKKAH",
          beds: booking.passengers,
          rooms: 1,
          roomType: defaultRoomLabel,
          nights: 6,
          checkIn: "07-08-2026",
          checkInTime: "16:00",
          checkOut: "13-08-2026",
          checkOutTime: "12:00",
        },
        {
          hotelName: "RETAJ AL MADINA / SIMILAR",
          city: "MADINAH",
          beds: booking.passengers,
          rooms: 1,
          roomType: defaultRoomLabel,
          nights: 5,
          checkIn: "13-08-2026",
          checkInTime: "16:00",
          checkOut: "18-08-2026",
          checkOutTime: "12:00",
        },
        {
          hotelName:
            "SARI MARMARAH / SARIYA AL TALAIYA / SHAMOOQ AL MAQAM / SIMILAR",
          city: "MAKKAH",
          beds: booking.passengers,
          rooms: 1,
          roomType: defaultRoomLabel,
          nights: 8,
          checkIn: "18-08-2026",
          checkInTime: "16:00",
          checkOut: "26-08-2026",
          checkOutTime: "12:00",
        },
      ],
      flights: parsed.flights || [
        {
          type: "Departure",
          flight: "SV-705",
          sector: "KHI - JED",
          date: "2026-08-07",
          depTime: "03:15:00",
          arrTime: "05:15:00",
          pnr: "7NDUT",
        },
        {
          type: "Arrival",
          flight: "SV-704",
          sector: "JED - KHI",
          date: "2026-08-26",
          depTime: "19:15:00",
          arrTime: "01:20:00",
          pnr: "7NDIJT",
        },
      ],
      routePlan:
        parsed.routePlan || "KHI - JED - MAKKAH - MADINAH - MAKKAH - JED - KHI",
      makkahContact: parsed.makkahContact || "Irfan / Arsalan",
      makkahPhone: parsed.makkahPhone || "+966538656549",
      madinahContact: parsed.madinahContact || "Masood Sahab",
      madinahPhone: parsed.madinahPhone || "+966 538 015196",
    });
  };

  const handleSaveVoucherForm = async (e) => {
    e.preventDefault();
    await onSaveVoucher(editingBooking.bookingId, JSON.stringify(voucherForm));
    setEditingBooking(null);
  };

  const hasImage = Boolean(newPkg.imageUrl);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#0D6E6E]">
            Admin Panel • Tahir Bhurkani & Shah Khalid Bhukri
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-1">
            Agency Dashboard
          </h2>
        </div>
        <button
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {/* Bookings Management */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">
              Pilgrim Bookings ({bookings.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Add walk-in pilgrims manually or confirm existing bookings to
              generate their QR E-Voucher.
            </p>
          </div>
          <button
            disabled={packages.length === 0}
            onClick={() => {
              setManualBooking((prev) => ({
                ...prev,
                packageTitle: packages[0]?.title || "",
              }));
              setShowManualModal(true);
            }}
            title={
              packages.length === 0
                ? "Add at least 1 package first"
                : "Add Manual Booking"
            }
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-bold shadow-xs transition"
          >
            <UserPlus className="w-4 h-4" /> + Manual Add Booking
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Booking ID</th>
                <th className="py-3 pr-4">Pilgrim</th>
                <th className="py-3 pr-4">Package</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Official Voucher</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => {
                const isConfirmed =
                  b.status === "Confirmed" || b.status === "Visa Issued";
                return (
                  <tr key={b.bookingId}>
                    <td className="py-3.5 pr-4 font-bold text-[#0D6E6E]">
                      {b.bookingId}
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-bold text-slate-900">{b.fullName}</p>
                      <p className="text-xs text-slate-500">
                        {b.phone} {b.cnic ? `• ${b.cnic}` : ""}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 font-medium text-slate-700">
                      {b.packageTitle || "No Package"} ({b.passengers}{" "}
                      {b.roomType})
                    </td>
                    <td className="py-3.5 pr-4">
                      <select
                        value={b.status}
                        onChange={(e) =>
                          onUpdateBookingStatus(b.bookingId, e.target.value)
                        }
                        className="px-3 py-1.5 rounded-full border border-slate-200 text-xs font-bold bg-[#F4F7F8]"
                      >
                        <option>Pending Verification</option>
                        <option>Confirmed</option>
                        <option>Visa Issued</option>
                      </select>
                    </td>
                    <td className="py-3.5 pr-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {isConfirmed ? (
                          <>
                            <button
                              onClick={() => openVoucherEditor(b)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                            >
                              <FileText className="w-3.5 h-3.5" /> Edit Details
                            </button>
                            <Link
                              to={`/voucher/${b.bookingId}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white text-xs font-bold transition"
                            >
                              <QrCode className="w-3.5 h-3.5" /> QR Voucher
                            </Link>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400 italic mr-1">
                            Confirm ticket first
                          </span>
                        )}
                        <button
                          onClick={() => onDeleteBooking(b.bookingId)}
                          className="p-2 rounded-full text-red-600 hover:bg-red-50 transition"
                          title="Delete Booking"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add & Manage Packages (Supports BOTH Flyer Picture OR Manual Text Entry) */}
      <div className="grid lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleCreatePackage}
          className="lg:col-span-5 bg-white rounded-3xl p-7 border border-slate-200 space-y-4 self-start"
        >
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              Add New Package
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload a designed flyer picture (no extra typing needed), OR leave
              picture empty and fill details manually.
            </p>
          </div>

          {/* Optional Flyer Picture Upload */}
          <div>
            <label className="flex items-center justify-center gap-2 w-full px-4 py-3.5 rounded-xl border-2 border-dashed border-[#0D6E6E]/50 hover:border-[#0D6E6E] bg-[#EDF5F5]/60 cursor-pointer text-xs font-bold text-[#0D6E6E] transition">
              <ImagePlus className="w-4 h-4" />
              <span>
                {hasImage
                  ? "Change Package Flyer Picture"
                  : "Upload Flyer Picture (Optional)"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePackageImageUpload}
                className="hidden"
              />
            </label>

            {hasImage && (
              <div className="mt-2.5 relative rounded-xl overflow-hidden border border-slate-200">
                <img
                  src={newPkg.imageUrl}
                  alt="Package Preview"
                  className="w-full max-h-52 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setNewPkg({ ...newPkg, imageUrl: "" })}
                  className="absolute top-2 right-2 p-1 rounded-full bg-black/60 text-white hover:bg-black"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <select
              value={newPkg.category}
              onChange={(e) =>
                setNewPkg({ ...newPkg, category: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option>Umrah</option>
              <option>Hajj</option>
            </select>
            <input
              type="text"
              required={!hasImage}
              placeholder={
                hasImage ? "Duration (Optional)" : "Duration (e.g. 20 Days) *"
              }
              value={newPkg.duration}
              onChange={(e) =>
                setNewPkg({ ...newPkg, duration: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <input
            type="text"
            required
            placeholder="Package Name (e.g. 20 Days Shawwal Umrah) *"
            value={newPkg.title}
            onChange={(e) => setNewPkg({ ...newPkg, title: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />

          <input
            type="text"
            dir="rtl"
            lang="ur"
            required={!hasImage}
            placeholder={
              hasImage
                ? "Urdu Title (Optional)"
                : "Urdu Title (e.g. 20 روزہ عمرہ پیکج) *"
            }
            value={newPkg.urduTitle}
            onChange={(e) =>
              setNewPkg({ ...newPkg, urduTitle: e.target.value })
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm urdu-sticker-sm"
          />

          <input
            type="text"
            required={!hasImage}
            placeholder={
              hasImage
                ? "Hotel Distance (Optional)"
                : "Hotel Distance (e.g. 700m – 800m from Haram) *"
            }
            value={newPkg.distance}
            onChange={(e) => setNewPkg({ ...newPkg, distance: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />

          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              required={!hasImage}
              placeholder={hasImage ? "Quad (Opt)" : "Quad PKR *"}
              value={newPkg.priceQuad}
              onChange={(e) =>
                setNewPkg({ ...newPkg, priceQuad: e.target.value })
              }
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="text"
              required={!hasImage}
              placeholder={hasImage ? "Triple (Opt)" : "Triple PKR *"}
              value={newPkg.priceTriple}
              onChange={(e) =>
                setNewPkg({ ...newPkg, priceTriple: e.target.value })
              }
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="text"
              required={!hasImage}
              placeholder={hasImage ? "Double (Opt)" : "Double PKR *"}
              value={newPkg.priceDouble}
              onChange={(e) =>
                setNewPkg({ ...newPkg, priceDouble: e.target.value })
              }
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#0D6E6E] text-white text-sm font-semibold hover:bg-[#0A5757] transition"
          >
            <Plus className="w-4 h-4" /> Publish Package
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-3xl p-7 border border-slate-200 space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            Active Packages ({packages.length})
          </h3>
          <div className="space-y-3">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-[#F4F7F8] border border-slate-200/70"
              >
                <div className="flex items-center gap-3.5">
                  {pkg.imageUrl && (
                    <img
                      src={pkg.imageUrl}
                      alt={pkg.title}
                      className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  )}
                  <div>
                    <span className="text-xs font-bold text-[#0D6E6E]">
                      {pkg.category} • {pkg.id}
                    </span>
                    <h4 className="font-bold text-slate-900">{pkg.title}</h4>
                    {pkg.urduTitle && (
                      <p
                        dir="rtl"
                        lang="ur"
                        className="urdu-sticker-sm text-sm"
                      >
                        {pkg.urduTitle}
                      </p>
                    )}
                    <p className="text-xs text-slate-500">
                      {pkg.priceQuad && pkg.priceQuad !== "As per Flyer"
                        ? `Quad: ${pkg.priceQuad} • ${pkg.distance}`
                        : "Designed Flyer Package"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onDeletePackage(pkg.id)}
                  className="p-2.5 rounded-xl text-red-600 hover:bg-red-50 transition"
                  title="Delete Package"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Manual Add Booking Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateManualBooking}
            className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-bold uppercase text-[#0D6E6E]">
                  Office Walk-In / Manual Entry
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Add New Pilgrim Booking
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select Package *
                </label>
                <select
                  required
                  value={manualBooking.packageTitle}
                  onChange={(e) =>
                    setManualBooking({
                      ...manualBooking,
                      packageTitle: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {packages.map((pkg) => (
                    <option key={pkg.id} value={pkg.title}>
                      {pkg.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Room Sharing Type *
                </label>
                <select
                  value={manualBooking.roomType}
                  onChange={(e) =>
                    setManualBooking({
                      ...manualBooking,
                      roomType: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="Sharing">Sharing</option>
                  <option value="Quint Sharing">Quint Sharing</option>
                  <option value="Quad Sharing">Quad Sharing</option>
                  <option value="Triple Sharing">Triple Sharing</option>
                  <option value="Double Sharing">Double Sharing</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Total Pilgrims *
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={manualBooking.passengers}
                  onChange={(e) => handleTotalPilgrimsChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Lead Mobile / WhatsApp *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 0300-1234567"
                  value={manualBooking.phone}
                  onChange={(e) =>
                    setManualBooking({
                      ...manualBooking,
                      phone: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Travel Month / Date *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. August 2026"
                  value={manualBooking.travelMonth}
                  onChange={(e) =>
                    setManualBooking({
                      ...manualBooking,
                      travelMonth: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Initial Booking Status
                </label>
                <select
                  value={manualBooking.status}
                  onChange={(e) =>
                    setManualBooking({
                      ...manualBooking,
                      status: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white font-semibold"
                >
                  <option>Confirmed</option>
                  <option>Visa Issued</option>
                  <option>Pending Verification</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 bg-[#F4F7F8] p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0D6E6E]">
                  All Pilgrims Details ({manualBooking.passengers}) — Shown on
                  QR Voucher
                </h4>
                <span className="text-[11px] text-slate-500">
                  Pilgrim #1 is Lead Passenger
                </span>
              </div>

              <div className="space-y-2.5">
                {manualBooking.pilgrimsList.map((pilgrim, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-xl border border-slate-200/80"
                  >
                    <span className="col-span-1 text-xs font-extrabold text-[#0D6E6E] text-center">
                      #{idx + 1}
                    </span>
                    <input
                      type="text"
                      required
                      placeholder={
                        idx === 0
                          ? "Lead Pilgrim Full Name *"
                          : `Pilgrim #${idx + 1} Full Name *`
                      }
                      value={pilgrim.name}
                      onChange={(e) =>
                        handlePilgrimFieldChange(idx, "name", e.target.value)
                      }
                      className="col-span-4 px-3 py-2 rounded-lg border border-slate-200 text-xs uppercase"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Passport / CNIC *"
                      value={pilgrim.passport}
                      onChange={(e) =>
                        handlePilgrimFieldChange(
                          idx,
                          "passport",
                          e.target.value,
                        )
                      }
                      className="col-span-3 px-3 py-2 rounded-lg border border-slate-200 text-xs uppercase"
                    />
                    <select
                      value={pilgrim.gender}
                      onChange={(e) =>
                        handlePilgrimFieldChange(idx, "gender", e.target.value)
                      }
                      className="col-span-2 px-2 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                    >
                      <option value="MALE">MALE</option>
                      <option value="FEMALE">FEMALE</option>
                    </select>
                    <select
                      value={pilgrim.type}
                      onChange={(e) =>
                        handlePilgrimFieldChange(idx, "type", e.target.value)
                      }
                      className="col-span-2 px-2 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                    >
                      <option value="ADT">ADT</option>
                      <option value="CHD">CHD</option>
                      <option value="INF">INF</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="px-5 py-2.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white text-xs font-bold shadow-sm"
              >
                <Save className="w-4 h-4" /> Save & Generate QR Booking
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Voucher Details Editor Modal */}
      {editingBooking && voucherForm && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveVoucherForm}
            className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-bold text-[#0D6E6E]">
                  E-Voucher Generator
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Edit Voucher #{editingBooking.bookingId} (
                  {editingBooking.fullName})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Family / Group Passengers */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-slate-800">
                  1. Family / Group Passengers
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setVoucherForm({
                      ...voucherForm,
                      passengersList: [
                        ...voucherForm.passengersList,
                        {
                          name: "",
                          passport: "",
                          gender: "FEMALE",
                          type: "ADT",
                        },
                      ],
                    })
                  }
                  className="text-xs font-bold text-[#0D6E6E] hover:underline"
                >
                  + Add Passenger
                </button>
              </div>

              {voucherForm.passengersList.map((p, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={p.name}
                    onChange={(e) => {
                      const updated = [...voucherForm.passengersList];
                      updated[idx].name = e.target.value.toUpperCase();
                      setVoucherForm({
                        ...voucherForm,
                        passengersList: updated,
                      });
                    }}
                    className="col-span-5 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Passport No"
                    value={p.passport}
                    onChange={(e) => {
                      const updated = [...voucherForm.passengersList];
                      updated[idx].passport = e.target.value.toUpperCase();
                      setVoucherForm({
                        ...voucherForm,
                        passengersList: updated,
                      });
                    }}
                    className="col-span-3 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <select
                    value={p.gender}
                    onChange={(e) => {
                      const updated = [...voucherForm.passengersList];
                      updated[idx].gender = e.target.value;
                      setVoucherForm({
                        ...voucherForm,
                        passengersList: updated,
                      });
                    }}
                    className="col-span-2 px-2 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option>MALE</option>
                    <option>FEMALE</option>
                  </select>
                  <select
                    value={p.type}
                    onChange={(e) => {
                      const updated = [...voucherForm.passengersList];
                      updated[idx].type = e.target.value;
                      setVoucherForm({
                        ...voucherForm,
                        passengersList: updated,
                      });
                    }}
                    className="col-span-2 px-2 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option>ADT</option>
                    <option>CHD</option>
                    <option>INF</option>
                  </select>
                </div>
              ))}
            </div>

            {/* Hotels */}
            <div className="space-y-3">
              <h4 className="text-sm font-extrabold text-slate-800">
                2. Makkah & Madinah Hotels
              </h4>
              {voucherForm.hotels.map((h, idx) => (
                <div
                  key={idx}
                  className="grid sm:grid-cols-4 gap-2 bg-[#F4F7F8] p-3 rounded-2xl"
                >
                  <input
                    type="text"
                    placeholder="Hotel Name"
                    value={h.hotelName}
                    onChange={(e) => {
                      const updated = [...voucherForm.hotels];
                      updated[idx].hotelName = e.target.value;
                      setVoucherForm({ ...voucherForm, hotels: updated });
                    }}
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={h.city}
                    onChange={(e) => {
                      const updated = [...voucherForm.hotels];
                      updated[idx].city = e.target.value.toUpperCase();
                      setVoucherForm({ ...voucherForm, hotels: updated });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="number"
                    placeholder="Nights"
                    value={h.nights}
                    onChange={(e) => {
                      const updated = [...voucherForm.hotels];
                      updated[idx].nights = Number(e.target.value);
                      setVoucherForm({ ...voucherForm, hotels: updated });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
              ))}
            </div>

            {/* Flights */}
            <div className="space-y-3">
              <h4 className="text-sm font-extrabold text-slate-800">
                3. Flight & PNR Details
              </h4>
              {voucherForm.flights.map((f, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Flight (SV-705)"
                    value={f.flight}
                    onChange={(e) => {
                      const updated = [...voucherForm.flights];
                      updated[idx].flight = e.target.value.toUpperCase();
                      setVoucherForm({ ...voucherForm, flights: updated });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Sector (KHI - JED)"
                    value={f.sector}
                    onChange={(e) => {
                      const updated = [...voucherForm.flights];
                      updated[idx].sector = e.target.value.toUpperCase();
                      setVoucherForm({ ...voucherForm, flights: updated });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Date"
                    value={f.date}
                    onChange={(e) => {
                      const updated = [...voucherForm.flights];
                      updated[idx].date = e.target.value;
                      setVoucherForm({ ...voucherForm, flights: updated });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="PNR"
                    value={f.pnr}
                    onChange={(e) => {
                      const updated = [...voucherForm.flights];
                      updated[idx].pnr = e.target.value.toUpperCase();
                      setVoucherForm({ ...voucherForm, flights: updated });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                  />
                </div>
              ))}
            </div>

            {/* Transport Route */}
            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-slate-800">
                4. Transport Route Plan
              </h4>
              <input
                type="text"
                required
                placeholder="e.g. KHI - MED - MAKKAH - JED - KHI"
                value={voucherForm.routePlan}
                onChange={(e) =>
                  setVoucherForm({
                    ...voucherForm,
                    routePlan: e.target.value.toUpperCase(),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold uppercase"
              />
              <p className="text-[11px] text-slate-500">
                Cities ko dash (-) se alag likhein, jaise: KHI - MED - MAKKAH -
                JED - KHI
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="px-5 py-2.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white text-xs font-bold shadow-sm"
              >
                <Save className="w-4 h-4" /> Save & Update QR Voucher
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
