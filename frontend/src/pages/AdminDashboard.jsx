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
  ClipboardCheck,
  Eye,
  Upload,
  CheckCircle2,
  CalendarClock,
  History,
} from "lucide-react";

export default function AdminDashboard({
  isAuthenticated,
  onLogout,
  packages,
  allPackagesHistory = [],
  onAddPackage,
  onDeletePackage,
  bookings,
  onAddBooking,
  onDeleteBooking,
  onUpdateBookingWorkflow,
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
    lastDate: "",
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
    status: "Request Submitted",
    pilgrimsList: [{ name: "", passport: "", gender: "MALE", type: "ADT" }],
  });

  // Admin Workflow & Post-Visa Documents Modal
  const [workflowBooking, setWorkflowBooking] = useState(null);
  const [workflowForm, setWorkflowForm] = useState(null);

  // Voucher Editor Modal State (Unlocked after Visa Arrival)
  const [editingBooking, setEditingBooking] = useState(null);
  const [voucherForm, setVoucherForm] = useState(null);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const todayStr = new Date().toISOString().split("T")[0];
  const expiredPackages = allPackagesHistory.filter(
    (p) =>
      p.lastDate && p.lastDate.trim() !== "" && todayStr > p.lastDate.trim(),
  );

  // Compress uploaded flyer picture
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

  const buildDefaultVoucherData = (bookingRecord, overridePilgrims) => {
    const pilgrims = overridePilgrims || [
      {
        name: bookingRecord.fullName.toUpperCase(),
        passport: bookingRecord.cnic || "",
        gender: "MALE",
        type: "ADT",
      },
    ];

    const roomLabel =
      bookingRecord.roomType === "Sharing"
        ? "SHARING"
        : `1 ${bookingRecord.roomType.split(" ")[0].toUpperCase()}`;

    return {
      passengersList: pilgrims.map((p) => ({
        name: (p.name || "").toUpperCase(),
        passport: (p.passport || "").toUpperCase(),
        gender: p.gender || "MALE",
        type: p.type || "ADT",
      })),
      hotels: [
        {
          hotelName:
            "SARI MARMARAH / SARIYA AL TALAIYA / SHAMOOQ AL MAQAM / SIMILAR",
          city: "MAKKAH",
          beds: bookingRecord.passengers,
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
          beds: bookingRecord.passengers,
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
          beds: bookingRecord.passengers,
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

    const isVisaArrived = manualBooking.status === "Visa Arrived";
    const initialVoucher = isVisaArrived
      ? JSON.stringify(
          buildDefaultVoucherData(
            {
              fullName: leadPilgrim.name,
              cnic: leadPilgrim.passport,
              roomType: manualBooking.roomType,
              passengers: Number(manualBooking.passengers),
            },
            manualBooking.pilgrimsList,
          ),
        )
      : "";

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
      pilgrimsJson: JSON.stringify(manualBooking.pilgrimsList),
      workflowJson: JSON.stringify({
        flightStatus: isVisaArrived ? "Ticket Issued" : "Pending",
        hotelStatus: isVisaArrived ? "Hotel Confirmed" : "Pending",
        transportStatus: isVisaArrived ? "Transport Booked" : "Pending",
        visaStatus: isVisaArrived ? "Visa Arrived" : "Pending",
        adminRemarks: "",
        postVisaDocuments: [],
      }),
      voucherJson: initialVoucher,
    };

    await onAddBooking(newRecord);
    setShowManualModal(false);
    setManualBooking({
      phone: "",
      packageTitle: packages[0]?.title || "",
      roomType: "Sharing",
      passengers: 1,
      travelMonth: "January 2026",
      status: "Request Submitted",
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
      lastDate: newPkg.lastDate || "",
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
      lastDate: "",
      imageUrl: "",
    });
  };

  // Open Admin Workflow & Post-Visa Document Modal
  const openWorkflowModal = (booking) => {
    let parsedWorkflow = {};
    let parsedPilgrims = [];
    let parsedServices = {};

    try {
      if (booking.workflowJson)
        parsedWorkflow = JSON.parse(booking.workflowJson);
    } catch {
      parsedWorkflow = {};
    }
    try {
      if (booking.pilgrimsJson)
        parsedPilgrims = JSON.parse(booking.pilgrimsJson);
    } catch {
      parsedPilgrims = [];
    }
    try {
      if (booking.serviceSelectionsJson)
        parsedServices = JSON.parse(booking.serviceSelectionsJson);
    } catch {
      parsedServices = {};
    }

    setWorkflowBooking({
      ...booking,
      parsedPilgrims,
      parsedServices,
    });

    setWorkflowForm({
      flightStatus: parsedWorkflow.flightStatus || "Pending",
      hotelStatus: parsedWorkflow.hotelStatus || "Pending",
      transportStatus: parsedWorkflow.transportStatus || "Pending",
      visaStatus: parsedWorkflow.visaStatus || "Pending",
      adminRemarks: parsedWorkflow.adminRemarks || "",
      postVisaDocuments: parsedWorkflow.postVisaDocuments || [],
    });
  };

  const handleUploadPostVisaDocument = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setWorkflowForm((prev) => ({
        ...prev,
        postVisaDocuments: [
          ...prev.postVisaDocuments,
          {
            title: file.name,
            dataUrl: event.target.result,
            uploadedAt: new Date().toISOString().split("T")[0],
          },
        ],
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveWorkflow = async (e) => {
    e.preventDefault();
    const isVisaArrived = workflowForm.visaStatus === "Visa Arrived";

    let nextStatus = "In Progress";
    if (isVisaArrived) {
      nextStatus = "Visa Arrived";
    } else if (workflowForm.visaStatus === "Visa Applied") {
      nextStatus = "Visa Applied";
    } else if (
      workflowForm.flightStatus === "Ticket Issued" ||
      workflowForm.hotelStatus === "Hotel Confirmed" ||
      workflowForm.transportStatus === "Transport Booked"
    ) {
      nextStatus = "Bookings in Progress";
    }

    // Automatically generate QR E-Voucher when Visa Arrives
    let nextVoucherJson = workflowBooking.voucherJson || "";
    if (isVisaArrived && !nextVoucherJson) {
      nextVoucherJson = JSON.stringify(
        buildDefaultVoucherData(
          workflowBooking,
          workflowBooking.parsedPilgrims,
        ),
      );
    }

    await onUpdateBookingWorkflow(workflowBooking.bookingId, {
      workflowJson: JSON.stringify(workflowForm),
      status: nextStatus,
      voucherJson: nextVoucherJson,
    });

    setWorkflowBooking(null);
  };

  const openVoucherEditor = (booking) => {
    let parsed = {};
    let parsedPilgrims = [];
    try {
      if (booking.voucherJson) parsed = JSON.parse(booking.voucherJson);
    } catch {
      parsed = {};
    }
    try {
      if (booking.pilgrimsJson)
        parsedPilgrims = JSON.parse(booking.pilgrimsJson);
    } catch {
      parsedPilgrims = [];
    }

    const fallbackVoucher = buildDefaultVoucherData(booking, parsedPilgrims);

    setEditingBooking(booking);
    setVoucherForm({
      passengersList: parsed.passengersList || fallbackVoucher.passengersList,
      hotels: parsed.hotels || fallbackVoucher.hotels,
      flights: parsed.flights || fallbackVoucher.flights,
      routePlan: parsed.routePlan || fallbackVoucher.routePlan,
      makkahContact: parsed.makkahContact || fallbackVoucher.makkahContact,
      makkahPhone: parsed.makkahPhone || fallbackVoucher.makkahPhone,
      madinahContact: parsed.madinahContact || fallbackVoucher.madinahContact,
      madinahPhone: parsed.madinahPhone || fallbackVoucher.madinahPhone,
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
            Agency Workflow & Package Management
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
              Customer Applications & Bookings ({bookings.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Process Ticket, Hotel, Transportation & Visa steps. QR E-Voucher
              unlocks automatically once Visa Arrives.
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
                <th className="py-3 pr-4">Current Stage</th>
                <th className="py-3 pr-4 text-right">
                  Workflow & Post-Visa Voucher
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => {
                const isVisaArrived =
                  b.status === "Visa Arrived" || b.status === "Visa Issued";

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
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                          isVisaArrived
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        <button
                          onClick={() => openWorkflowModal(b)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold transition"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" /> Process
                          Steps & Docs
                        </button>

                        {isVisaArrived ? (
                          <>
                            <button
                              onClick={() => openVoucherEditor(b)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                            >
                              <FileText className="w-3.5 h-3.5" /> Edit Voucher
                            </button>
                            <Link
                              to={`/voucher/${b.bookingId}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white text-xs font-bold transition"
                            >
                              <QrCode className="w-3.5 h-3.5" /> QR Voucher
                            </Link>
                          </>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            QR locks until Visa Arrival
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

      {/* Add & Manage Packages (With Last Date Expiry & History) */}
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
              Set a Last Date (Expiry). After the last date, the package hides
              automatically from customers while staying saved in Admin History.
            </p>
          </div>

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

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              <CalendarClock className="w-3.5 h-3.5 inline mr-1 text-[#0D6E6E]" />
              Package Last Date / Visibility Deadline *
            </label>
            <input
              type="date"
              required
              value={newPkg.lastDate}
              onChange={(e) =>
                setNewPkg({ ...newPkg, lastDate: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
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

        <div className="lg:col-span-7 space-y-6">
          {/* Active Public Packages */}
          <div className="bg-white rounded-3xl p-7 border border-slate-200 space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">
              Active Packages on Display ({packages.length})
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
                        {pkg.category} • {pkg.id}{" "}
                        {pkg.lastDate ? `• Expires: ${pkg.lastDate}` : ""}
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

          {/* Expired Packages History (Automatically hidden from customer display, preserved in DB) */}
          <div className="bg-white rounded-3xl p-7 border border-slate-200 space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-slate-600" />
              <h3 className="text-lg font-extrabold text-slate-900">
                Expired Packages History ({expiredPackages.length})
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              These packages passed their Last Date and were automatically
              removed from customer view, while remaining saved in the database.
            </p>

            {expiredPackages.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                No expired packages in archive yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {expiredPackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200"
                  >
                    <div>
                      <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">
                        Expired on {pkg.lastDate}
                      </span>
                      <h4 className="font-bold text-slate-800 text-sm mt-1">
                        {pkg.title} ({pkg.category})
                      </h4>
                      <p className="text-xs text-slate-500">
                        {pkg.duration} • {pkg.priceQuad}
                      </p>
                    </div>
                    <button
                      onClick={() => onDeletePackage(pkg.id)}
                      className="p-2 rounded-xl text-red-600 hover:bg-red-50 transition"
                      title="Delete Permanently"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Admin Step-by-Step Workflow & Post-Visa Documents Modal */}
      {workflowBooking && workflowForm && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveWorkflow}
            className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-bold uppercase text-[#0D6E6E]">
                  Admin Processing Console • #{workflowBooking.bookingId}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {workflowBooking.fullName} — {workflowBooking.packageTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWorkflowBooking(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer Requested Services Summary */}
            <div className="bg-[#EDF5F5] p-4 rounded-2xl border border-[#0D6E6E]/20 space-y-2 text-xs">
              <p className="font-extrabold text-[#0D6E6E] uppercase">
                Customer Requested Services:
              </p>
              <div className="flex flex-wrap gap-2">
                {workflowBooking.parsedServices?.applyFlight && (
                  <span className="px-3 py-1 rounded-full bg-white font-bold text-slate-800">
                    ✓ Flight Tickets
                  </span>
                )}
                {workflowBooking.parsedServices?.applyHotel && (
                  <span className="px-3 py-1 rounded-full bg-white font-bold text-slate-800">
                    ✓ Hotel Bookings ({workflowBooking.roomType})
                  </span>
                )}
                {workflowBooking.parsedServices?.applyVisa && (
                  <span className="px-3 py-1 rounded-full bg-white font-bold text-slate-800">
                    ✓ Saudi Visa
                  </span>
                )}
                {workflowBooking.parsedServices?.transportLegs?.map((leg) => (
                  <span
                    key={leg}
                    className="px-3 py-1 rounded-full bg-white font-bold text-[#0D6E6E]"
                  >
                    🚌 {leg}
                  </span>
                ))}
              </div>
            </div>

            {/* Uploaded Passports by Customer */}
            {workflowBooking.parsedPilgrims?.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-sm font-extrabold text-slate-900">
                  Pilgrims & Uploaded Passports (
                  {workflowBooking.parsedPilgrims.length})
                </h4>
                <div className="grid sm:grid-cols-2 gap-3">
                  {workflowBooking.parsedPilgrims.map((p, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#F4F7F8] border border-slate-200"
                    >
                      <div className="text-xs">
                        <p className="font-extrabold text-slate-900">
                          #{i + 1} {p.name}
                        </p>
                        <p className="text-slate-600">
                          Passport:{" "}
                          <span className="font-bold">{p.passport}</span> •{" "}
                          {p.gender} ({p.type})
                        </p>
                        {p.cnic && (
                          <p className="text-slate-500">CNIC: {p.cnic}</p>
                        )}
                      </div>
                      {p.passportImage && (
                        <a
                          href={p.passportImage}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-slate-300 text-xs font-bold text-[#0D6E6E] hover:bg-slate-50 shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" /> View Passport
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Admin Step-by-Step Execution Controls */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  1. Ticket Booking Status
                </label>
                <select
                  value={workflowForm.flightStatus}
                  onChange={(e) =>
                    setWorkflowForm({
                      ...workflowForm,
                      flightStatus: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                >
                  <option>Pending</option>
                  <option>Requested by Customer</option>
                  <option>Ticket Reserved</option>
                  <option>Ticket Issued</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  2. Hotel Booking Status
                </label>
                <select
                  value={workflowForm.hotelStatus}
                  onChange={(e) =>
                    setWorkflowForm({
                      ...workflowForm,
                      hotelStatus: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                >
                  <option>Pending</option>
                  <option>Requested by Customer</option>
                  <option>Hotel Booked</option>
                  <option>Hotel Confirmed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  3. Transportation Booking Status
                </label>
                <select
                  value={workflowForm.transportStatus}
                  onChange={(e) =>
                    setWorkflowForm({
                      ...workflowForm,
                      transportStatus: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                >
                  <option>Pending</option>
                  <option>Requested by Customer</option>
                  <option>Transport Scheduled</option>
                  <option>Transport Booked</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  4. Visa Application Status (Unlocks QR Voucher on Visa
                  Arrived)
                </label>
                <select
                  value={workflowForm.visaStatus}
                  onChange={(e) =>
                    setWorkflowForm({
                      ...workflowForm,
                      visaStatus: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-400 text-xs font-extrabold bg-emerald-50 text-emerald-900"
                >
                  <option>Pending</option>
                  <option>Requested by Customer</option>
                  <option>Visa Applied</option>
                  <option>Visa Arrived</option>
                </select>
              </div>
            </div>

            {/* Step 10: Upload & Submit All Documents to Customer After Visa Arrival */}
            <div className="p-4 rounded-2xl bg-[#F4F7F8] border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-extrabold uppercase text-slate-800">
                    5. Submit Documents to Customer (Visa Copy, Air Ticket,
                    Hotel Voucher)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Upload visa copies or travel documents for the customer to
                    download after Visa Arrival.
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white text-xs font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> + Upload Document
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleUploadPostVisaDocument}
                    className="hidden"
                  />
                </label>
              </div>

              {workflowForm.postVisaDocuments.length > 0 && (
                <div className="space-y-1.5">
                  {workflowForm.postVisaDocuments.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-white px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
                    >
                      <span className="font-bold text-slate-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        {doc.title}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setWorkflowForm({
                            ...workflowForm,
                            postVisaDocuments:
                              workflowForm.postVisaDocuments.filter(
                                (_, i) => i !== idx,
                              ),
                          })
                        }
                        className="text-red-600 font-bold hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setWorkflowBooking(null)}
                className="px-5 py-2.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white text-xs font-bold shadow-sm"
              >
                <Save className="w-4 h-4" /> Save Progress & Update Customer
              </button>
            </div>
          </form>
        </div>
      )}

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
                  Initial Stage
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
                  <option>Request Submitted</option>
                  <option>Visa Applied</option>
                  <option>Visa Arrived</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 bg-[#F4F7F8] p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0D6E6E]">
                  All Pilgrims Details ({manualBooking.passengers})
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
                <Save className="w-4 h-4" /> Save Booking
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Voucher Details Editor Modal (Post Visa Arrival) */}
      {editingBooking && voucherForm && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveVoucherForm}
            className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-bold text-[#0D6E6E]">
                  Post-Visa E-Voucher Generator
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
