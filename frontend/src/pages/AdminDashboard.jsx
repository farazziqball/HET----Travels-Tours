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
  History,
  Plane,
  Building2,
  Bus,
  FileCheck2,
  Sparkles,
  AlertCircle,
  Loader2,
} from "lucide-react";

const PAK_AIRPORTS = ["KHI", "ISB", "LHE", "PEW", "MUX", "SKT", "UET"];
const KSA_AIRPORTS = ["JED", "MED", "RUH", "DMM"];

/**
 * Reads text from PDF binary streams, plain text/JSON files, or runs browser OCR on images
 */
async function readTextFromFile(file) {
  if (!file) return "";

  if (
    file.type === "application/json" ||
    file.type === "text/plain" ||
    file.name.toLowerCase().endsWith(".txt") ||
    file.name.toLowerCase().endsWith(".json")
  ) {
    return await file.text();
  }

  if (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  ) {
    try {
      const buffer = await file.arrayBuffer();
      const decoder = new TextDecoder("latin1");
      const rawPdf = decoder.decode(buffer);

      const literalMatches = [...rawPdf.matchAll(/\(([^()\\]{2,120})\)/g)].map(
        (m) => m[1],
      );
      const asciiRuns =
        rawPdf.match(/[A-Za-z0-9][A-Za-z0-9\s\-/:.,@#]{4,120}/g) || [];

      return `${literalMatches.join(" ")}\n${asciiRuns.join("\n")}`;
    } catch {
      return "";
    }
  }

  if (file.type.startsWith("image/")) {
    try {
      if (!window.Tesseract) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src =
            "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }
      if (window.Tesseract) {
        const result = await window.Tesseract.recognize(file, "eng");
        return result?.data?.text || "";
      }
    } catch {
      return "";
    }
  }

  return "";
}

/**
 * Ensures extracted hotel/text names contain real alphabetic words (rejects numeric noise like "0 10")
 */
function sanitizeExtractedLabel(raw) {
  if (!raw) return "";
  const cleaned = raw.replace(/\s+/g, " ").trim().toUpperCase();
  const lettersOnly = cleaned.replace(/[^A-Z]/g, "");
  if (lettersOnly.length < 4) return "";
  return cleaned;
}

/**
 * Validates that the uploaded file contains genuine travel document data
 * and extracts structured fields.
 */
function validateAndExtractDocument(docType, fileName, extractedText) {
  const text = (extractedText || "").trim();

  try {
    const parsedJson = JSON.parse(text);
    if (parsedJson && typeof parsedJson === "object") {
      return { valid: true, data: parsedJson };
    }
  } catch {
    // Continue with OCR/PDF text verification
  }

  const combined = `${text}`;
  const result = {};

  if (docType === "ticket") {
    const hasAirlineKeywords =
      /\b(PNR|E-?TICKET|FLIGHT|AIRLINE|PASSENGER|ITINERARY|DEPARTURE|ARRIVAL|SECTOR|SAUDIA|PIA|AIRSIAL|SERENE|FLYNAS|FLYADEAL)\b/i.test(
        combined,
      );
    const flights = [
      ...combined.matchAll(
        /\b(SV|PK|PA|ER|PF|XY|F3|GF|EK|QR|EY|FZ|G9)[-\s]?(\d{3,4})\b/gi,
      ),
    ];
    const sectors = [
      ...combined.matchAll(
        /\b(KHI|ISB|LHE|PEW|MUX|SKT|UET|JED|MED|RUH|DMM)\s*(?:[-–/→]|TO)\s*(KHI|ISB|LHE|PEW|MUX|SKT|UET|JED|MED|RUH|DMM)\b/gi,
      ),
    ];
    const pnrMatch = combined.match(
      /(?:PNR|BOOKING\s*REF(?:ERENCE)?|RECORD\s*LOCATOR|RESERVATION\s*CODE)[:\s#-]*([A-Z0-9]{5,7})\b/i,
    );

    if (
      !hasAirlineKeywords &&
      flights.length === 0 &&
      sectors.length === 0 &&
      !pnrMatch
    ) {
      return {
        valid: false,
        error: `Invalid Flight Ticket ("${fileName}"). No flight number, airport sector, PNR, or airline ticket text was detected.`,
      };
    }

    // Separate outbound (PAK -> KSA) and return (KSA -> PAK) sectors accurately
    let outboundSector = null;
    let inboundSector = null;
    for (const s of sectors) {
      const from = s[1].toUpperCase();
      const to = s[2].toUpperCase();
      if (
        PAK_AIRPORTS.includes(from) &&
        KSA_AIRPORTS.includes(to) &&
        !outboundSector
      ) {
        outboundSector = `${from} - ${to}`;
      } else if (
        KSA_AIRPORTS.includes(from) &&
        PAK_AIRPORTS.includes(to) &&
        !inboundSector
      ) {
        inboundSector = `${from} - ${to}`;
      }
    }

    if (outboundSector) result.depSector = outboundSector;
    else if (sectors[0])
      result.depSector = `${sectors[0][1].toUpperCase()} - ${sectors[0][2].toUpperCase()}`;

    if (inboundSector) result.retSector = inboundSector;
    else if (sectors[1])
      result.retSector = `${sectors[1][1].toUpperCase()} - ${sectors[1][2].toUpperCase()}`;

    if (flights[0])
      result.depFlight = `${flights[0][1].toUpperCase()}-${flights[0][2]}`;
    if (flights[1])
      result.retFlight = `${flights[1][1].toUpperCase()}-${flights[1][2]}`;

    if (pnrMatch) {
      result.depPnr = pnrMatch[1].toUpperCase();
      result.retPnr = pnrMatch[1].toUpperCase();
    }

    const dates = [
      ...combined.matchAll(/\b(\d{4}-\d{2}-\d{2}|\d{2}[-/]\d{2}[-/]\d{4})\b/g),
    ];
    if (dates[0]) result.depDate = dates[0][1];
    if (dates[1]) result.retDate = dates[1][1];

    const times = [
      ...combined.matchAll(/\b([01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?\b/g),
    ];
    if (times[0]) result.depTime = times[0][0];
    if (times[1]) result.arrTime = times[1][0];
    if (times[2]) result.retDepTime = times[2][0];
    if (times[3]) result.retArrTime = times[3][0];

    return { valid: true, data: result };
  }

  if (docType === "hotel") {
    const hasHotelKeywords =
      /\b(HOTEL|ACCOMMODATION|CHECK[-\s]?IN|CHECK[-\s]?OUT|MAKKAH|MADINAH|MADINA|NIGHTS|ROOM|RESERVATION|VOUCHER|BRN)\b/i.test(
        combined,
      );

    if (!hasHotelKeywords) {
      return {
        valid: false,
        error: `Invalid Hotel Voucher ("${fileName}"). No hotel name, Makkah/Madinah stay, check-in, or accommodation details were detected.`,
      };
    }

    // Match lines containing HOTEL / TOWER / PALACE / SUITES / MARMARAH / RETAJ / MAWATIN / AJYAD etc.
    const lines = combined
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const nextLine = lines[i + 1] || "";

      if (/\bMAKKAH\b/i.test(line)) {
        const candidate =
          sanitizeExtractedLabel(
            line
              .replace(/.*?\bMAKKAH\b[:\s-]*/i, "")
              .split(/\b(CHECK|NIGHT|ROOM|BED|QTY)\b/i)[0],
          ) || sanitizeExtractedLabel(nextLine);
        if (candidate && !result.makkahHotel) {
          result.makkahHotel = candidate;
        }
      }

      if (/\b(MADINAH|MADINA)\b/i.test(line)) {
        const candidate =
          sanitizeExtractedLabel(
            line
              .replace(/.*?\b(MADINAH|MADINA)\b[:\s-]*/i, "")
              .split(/\b(CHECK|NIGHT|ROOM|BED|QTY)\b/i)[0],
          ) || sanitizeExtractedLabel(nextLine);
        if (candidate && !result.madinahHotel) {
          result.madinahHotel = candidate;
        }
      }
    }

    const nightsMatches = [...combined.matchAll(/\b(\d{1,2})\s*NIGHTS?\b/gi)];
    if (nightsMatches[0]) result.makkahNights1 = Number(nightsMatches[0][1]);
    if (nightsMatches[1]) result.madinahNights = Number(nightsMatches[1][1]);
    if (nightsMatches[2]) result.makkahNights2 = Number(nightsMatches[2][1]);

    const stayDates = [
      ...combined.matchAll(/\b(\d{2}[-/]\d{2}[-/]\d{4}|\d{4}-\d{2}-\d{2})\b/g),
    ];
    if (stayDates[0]) result.makkahCheckIn1 = stayDates[0][1];
    if (stayDates[1]) result.makkahCheckOut1 = stayDates[1][1];
    if (stayDates[2]) result.madinahCheckIn = stayDates[2][1];
    if (stayDates[3]) result.madinahCheckOut = stayDates[3][1];
    if (stayDates[4]) result.makkahCheckIn2 = stayDates[4][1];
    if (stayDates[5]) result.makkahCheckOut2 = stayDates[5][1];

    return { valid: true, data: result };
  }

  if (docType === "transport") {
    const hasTransportKeywords =
      /\b(TRANSPORT|TRANSPORTATION|TRANSFER|ROUTE|BUS|GMC|HIACE|CAR|AIRPORT|JEDDAH|MAKKAH|MADINAH|MADINA|ZIYARAT|SAPTCO|HAFIL)\b/i.test(
        combined,
      );

    if (!hasTransportKeywords) {
      return {
        valid: false,
        error: `Invalid Transportation Voucher ("${fileName}"). No transport route, transfer, or Saudi city movement details were detected.`,
      };
    }

    const routeMatch = combined.match(
      /(?:ROUTE\s*PLAN|ROUTE|ITINERARY)[:\s-]+([A-Z\s\-–→>]{6,80}?)(?:\r|\n|$)/i,
    );
    if (routeMatch && routeMatch[1].trim().length >= 6) {
      result.routePlan = routeMatch[1].trim().toUpperCase();
    } else {
      const cities = [
        ...combined.matchAll(
          /\b(KHI|ISB|LHE|PEW|JED|JEDDAH|MAKKAH|MADINAH|MADINA)\b/gi,
        ),
      ].map((m) =>
        m[1].toUpperCase() === "MADINA" ? "MADINAH" : m[1].toUpperCase(),
      );
      const deduped = cities.filter((c, i) => i === 0 || c !== cities[i - 1]);
      if (deduped.length >= 2) {
        result.routePlan = deduped.join(" - ");
      }
    }

    return { valid: true, data: result };
  }

  if (docType === "visa") {
    const hasVisaKeywords =
      /\b(VISA|UMRAH|HAJJ|MOFA|PASSPORT|KINGDOM\s*OF\s*SAUDI\s*ARABIA|MINISTRY\s*OF\s*FOREIGN\s*AFFAIRS|BORDER\s*NUMBER|ENTRY\s*PERMIT|NUSUK)\b/i.test(
        combined,
      );

    if (!hasVisaKeywords) {
      return {
        valid: false,
        error: `Invalid Saudi Visa Document ("${fileName}"). No Visa number, MOFA record, passport, or Saudi Umrah Visa text was detected.`,
      };
    }

    const visaMatch = combined.match(
      /(?:VISA\s*(?:NO|NUMBER)|E-?VISA|MOFA\s*NO)[:\s#-]*([A-Z0-9]{8,15})\b/i,
    );
    if (visaMatch) {
      result.visaNumber = visaMatch[1].toUpperCase();
    }

    return { valid: true, data: result };
  }

  return { valid: false, error: "Unsupported document type." };
}

function parseAndValidateFutureDate(dateStr) {
  if (!dateStr || !dateStr.trim()) return null;
  const parsed = new Date(dateStr.trim());
  if (Number.isNaN(parsed.getTime())) {
    return {
      valid: false,
      error: `Invalid date format: "${dateStr}". Use YYYY-MM-DD (e.g. 2026-12-25).`,
    };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  parsed.setHours(0, 0, 0, 0);

  if (parsed < today) {
    return {
      valid: false,
      error: `Past date "${dateStr}" is not allowed. Please enter today's date or an upcoming future date.`,
    };
  }
  return { valid: true, date: parsed };
}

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
    totalSeats: "",
    availableDates: "",
    imageUrl: "",
  });

  const [showManualModal, setShowManualModal] = useState(false);
  const [manualBooking, setManualBooking] = useState({
    phone: "",
    packageTitle: packages[0]?.title || "",
    roomType: "Sharing",
    passengers: 1,
    travelMonth: "",
    pilgrimsList: [{ name: "", passport: "", gender: "MALE", type: "ADT" }],
  });

  const [workflowBooking, setWorkflowBooking] = useState(null);
  const [workflowForm, setWorkflowForm] = useState(null);
  const [extractingDoc, setExtractingDoc] = useState("");
  const [workflowError, setWorkflowError] = useState("");

  const [editingBooking, setEditingBooking] = useState(null);
  const [voucherForm, setVoucherForm] = useState(null);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const soldOutPackages = allPackagesHistory.filter(
    (p) =>
      p.totalSeats != null &&
      p.totalSeats > 0 &&
      (p.bookedSeats || 0) >= p.totalSeats,
  );

  const areAllFourDocsUploaded = (docs) =>
    Boolean(
      docs?.ticketDoc && docs?.hotelDoc && docs?.transportDoc && docs?.visaDoc,
    );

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

  const buildVoucherFromExtractedData = (
    bookingRecord,
    overridePilgrims,
    extracted = {},
  ) => {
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

    const hotels = [];
    if (extracted.makkahHotel) {
      hotels.push({
        hotelName: extracted.makkahHotel,
        city: "MAKKAH",
        beds: bookingRecord.passengers,
        rooms: 1,
        roomType: roomLabel,
        nights: Number(extracted.makkahNights1 || 6),
        checkIn: extracted.makkahCheckIn1 || extracted.depDate || "",
        checkInTime: "16:00",
        checkOut: extracted.makkahCheckOut1 || "",
        checkOutTime: "12:00",
      });
    }
    if (extracted.madinahHotel) {
      hotels.push({
        hotelName: extracted.madinahHotel,
        city: "MADINAH",
        beds: bookingRecord.passengers,
        rooms: 1,
        roomType: roomLabel,
        nights: Number(extracted.madinahNights || 5),
        checkIn: extracted.madinahCheckIn || extracted.makkahCheckOut1 || "",
        checkInTime: "16:00",
        checkOut: extracted.madinahCheckOut || "",
        checkOutTime: "12:00",
      });
    }
    if (extracted.makkahHotel && Number(extracted.makkahNights2 || 0) > 0) {
      hotels.push({
        hotelName: extracted.makkahHotel,
        city: "MAKKAH",
        beds: bookingRecord.passengers,
        rooms: 1,
        roomType: roomLabel,
        nights: Number(extracted.makkahNights2),
        checkIn: extracted.makkahCheckIn2 || extracted.madinahCheckOut || "",
        checkInTime: "16:00",
        checkOut: extracted.makkahCheckOut2 || extracted.retDate || "",
        checkOutTime: "12:00",
      });
    }

    const flights = [];
    if (extracted.depFlight || extracted.depSector || extracted.depPnr) {
      flights.push({
        type: "Departure",
        flight: extracted.depFlight || "",
        sector: extracted.depSector || "",
        date: extracted.depDate || bookingRecord.travelMonth || "",
        depTime: extracted.depTime || "03:15:00",
        arrTime: extracted.arrTime || "05:15:00",
        pnr: extracted.depPnr || "",
      });
    }
    if (extracted.retFlight || extracted.retSector || extracted.retPnr) {
      flights.push({
        type: "Arrival",
        flight: extracted.retFlight || "",
        sector: extracted.retSector || "",
        date: extracted.retDate || "",
        depTime: extracted.retDepTime || "19:15:00",
        arrTime: extracted.retArrTime || "01:20:00",
        pnr: extracted.retPnr || extracted.depPnr || "",
      });
    }

    // Complete full round-trip route if only Makkah/Madinah were extracted
    let finalRoute = (extracted.routePlan || "").trim();
    if (
      finalRoute &&
      !finalRoute.includes("KHI") &&
      !finalRoute.includes("ISB") &&
      !finalRoute.includes("LHE")
    ) {
      const origin = (extracted.depSector || "KHI - JED").split("-")[0].trim();
      const entry =
        (extracted.depSector || "KHI - JED").split("-")[1]?.trim() || "JED";
      const exit =
        (extracted.retSector || "JED - KHI").split("-")[0]?.trim() || "JED";
      finalRoute = `${origin} - ${entry} - ${finalRoute} - ${exit} - ${origin}`;
    }

    return {
      passengersList: pilgrims.map((p) => ({
        name: (p.name || "").toUpperCase(),
        passport: (p.passport || "").toUpperCase(),
        gender: p.gender || "MALE",
        type: p.type || "ADT",
      })),
      hotels,
      flights,
      routePlan: finalRoute,
      visaNumber: extracted.visaNumber || "",
      makkahContact: "Irfan / Arsalan",
      makkahPhone: "+966538656549",
      madinahContact: "Masood Sahab",
      madinahPhone: "+966 538 015196",
    };
  };

  const handleCreateManualBooking = async (e) => {
    e.preventDefault();
    if (packages.length === 0 || !manualBooking.packageTitle) return;

    const matchedPkg = packages.find(
      (p) => p.title === manualBooking.packageTitle,
    );
    const generatedId = `HT-2026-${Math.floor(100 + Math.random() * 899)}`;
    const today = new Date().toISOString().split("T")[0];

    const leadPilgrim = manualBooking.pilgrimsList[0] || {
      name: "PILGRIM",
      passport: "",
    };

    const newRecord = {
      bookingId: generatedId,
      fullName: leadPilgrim.name.trim(),
      phone: manualBooking.phone.trim(),
      cnic: leadPilgrim.passport.trim(),
      packageId: matchedPkg?.id || "",
      packageTitle: manualBooking.packageTitle,
      roomType: manualBooking.roomType,
      passengers: Number(manualBooking.passengers),
      travelMonth: manualBooking.travelMonth || "Upcoming Departure",
      status: "Request Submitted",
      createdAt: today,
      pilgrimsJson: JSON.stringify(manualBooking.pilgrimsList),
      workflowJson: JSON.stringify({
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
      }),
      voucherJson: "",
    };

    await onAddBooking(newRecord);
    setShowManualModal(false);
    setManualBooking({
      phone: "",
      packageTitle: packages[0]?.title || "",
      roomType: "Sharing",
      passengers: 1,
      travelMonth: "",
      pilgrimsList: [{ name: "", passport: "", gender: "MALE", type: "ADT" }],
    });
  };

  const handleCreatePackage = (e) => {
    e.preventDefault();
    const hasImage = Boolean(newPkg.imageUrl);
    const defaultUrdu =
      newPkg.category === "Hajj" ? "خصوصی حج پیکج" : "خصوصی عمرہ پیکج";

    const seatsNum = Math.max(1, Number(newPkg.totalSeats) || 30);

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
      totalSeats: seatsNum,
      bookedSeats: 0,
      availableDates: newPkg.availableDates.trim(),
      imageUrl: newPkg.imageUrl,
      popular: false,
      features: [
        "Direct Return Flight Ticket",
        "Saudi Visa & Insurance",
        "Clean Family Hotels",
        "Complete Saudi Transport & Ziyarat",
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
      totalSeats: "",
      availableDates: "",
      imageUrl: "",
    });
  };

  const openWorkflowModal = (booking) => {
    setWorkflowError("");
    let parsedWorkflow = {};
    let parsedPilgrims = [];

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

    const docs = parsedWorkflow.uploadedDocuments || {
      ticketDoc: null,
      hotelDoc: null,
      transportDoc: null,
      visaDoc: null,
    };

    const existingExtracted = parsedWorkflow.extractedDetails || {};

    setWorkflowBooking({
      ...booking,
      parsedPilgrims,
    });

    setWorkflowForm({
      flightStatus: parsedWorkflow.flightStatus || "Pending Agency Booking",
      hotelStatus: parsedWorkflow.hotelStatus || "Pending Agency Booking",
      transportStatus:
        parsedWorkflow.transportStatus || "Pending Agency Booking",
      visaStatus: parsedWorkflow.visaStatus || "Pending Visa Processing",
      uploadedDocuments: docs,
      extractedDetails: {
        depFlight: existingExtracted.depFlight || "",
        depSector: existingExtracted.depSector || "",
        depDate: existingExtracted.depDate || "",
        depTime: existingExtracted.depTime || "03:15:00",
        arrTime: existingExtracted.arrTime || "05:15:00",
        depPnr: existingExtracted.depPnr || "",
        retFlight: existingExtracted.retFlight || "",
        retSector: existingExtracted.retSector || "",
        retDate: existingExtracted.retDate || "",
        retDepTime: existingExtracted.retDepTime || "19:15:00",
        retArrTime: existingExtracted.retArrTime || "01:20:00",
        retPnr: existingExtracted.retPnr || "",
        makkahHotel: existingExtracted.makkahHotel || "",
        madinahHotel: existingExtracted.madinahHotel || "",
        makkahNights1: existingExtracted.makkahNights1 || 6,
        makkahCheckIn1: existingExtracted.makkahCheckIn1 || "",
        makkahCheckOut1: existingExtracted.makkahCheckOut1 || "",
        madinahNights: existingExtracted.madinahNights || 5,
        madinahCheckIn: existingExtracted.madinahCheckIn || "",
        madinahCheckOut: existingExtracted.madinahCheckOut || "",
        makkahNights2: existingExtracted.makkahNights2 || 8,
        makkahCheckIn2: existingExtracted.makkahCheckIn2 || "",
        makkahCheckOut2: existingExtracted.makkahCheckOut2 || "",
        routePlan: existingExtracted.routePlan || "",
        visaNumber: existingExtracted.visaNumber || "",
      },
    });
  };

  const handleServiceDocumentUpload = async (docKey, docType, e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setWorkflowError("");
    setExtractingDoc(docType);

    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (ev) => resolve(ev.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const rawText = await readTextFromFile(file);
      const verification = validateAndExtractDocument(
        docType,
        file.name,
        rawText,
      );

      if (!verification.valid) {
        setWorkflowError(verification.error);
        return;
      }

      const autoExtracted = verification.data || {};

      setWorkflowForm((prev) => {
        const nextDocs = {
          ...prev.uploadedDocuments,
          [docKey]: {
            title: file.name,
            dataUrl,
            uploadedAt: new Date().toISOString().split("T")[0],
          },
        };

        const nextExtracted = {
          ...prev.extractedDetails,
          ...Object.fromEntries(
            Object.entries(autoExtracted).filter(
              ([, v]) => v !== undefined && v !== null && v !== "",
            ),
          ),
        };

        return {
          ...prev,
          flightStatus:
            docType === "ticket" ? "Ticket Uploaded" : prev.flightStatus,
          hotelStatus:
            docType === "hotel" ? "Hotel Voucher Uploaded" : prev.hotelStatus,
          transportStatus:
            docType === "transport"
              ? "Transport Voucher Uploaded"
              : prev.transportStatus,
          visaStatus: docType === "visa" ? "Visa Uploaded" : prev.visaStatus,
          uploadedDocuments: nextDocs,
          extractedDetails: nextExtracted,
        };
      });
    } finally {
      setExtractingDoc("");
    }
  };

  const handleSaveWorkflow = async (e) => {
    e.preventDefault();
    setWorkflowError("");

    const docs = workflowForm.uploadedDocuments || {};
    const allFourDone = areAllFourDocsUploaded(docs);

    let nextStatus = "Documents In Progress";
    let nextVoucherJson = "";

    if (allFourDone) {
      const ext = workflowForm.extractedDetails || {};

      if (
        !ext.depFlight?.trim() ||
        !ext.depSector?.trim() ||
        !ext.depDate?.trim() ||
        !ext.depPnr?.trim() ||
        !ext.makkahHotel?.trim() ||
        !ext.madinahHotel?.trim() ||
        !ext.routePlan?.trim()
      ) {
        setWorkflowError(
          "All 4 documents are uploaded, but required Flight, Hotel, or Route fields are incomplete. Please verify all extracted fields below before generating the QR E-Voucher.",
        );
        return;
      }

      const depCheck = parseAndValidateFutureDate(ext.depDate);
      if (depCheck && !depCheck.valid) {
        setWorkflowError(`Departure Date Error: ${depCheck.error}`);
        return;
      }

      if (ext.retDate?.trim()) {
        const retCheck = parseAndValidateFutureDate(ext.retDate);
        if (retCheck && !retCheck.valid) {
          setWorkflowError(`Return Date Error: ${retCheck.error}`);
          return;
        }
        if (
          depCheck?.date &&
          retCheck?.date &&
          retCheck.date <= depCheck.date
        ) {
          setWorkflowError(
            "Invalid Return Date: Return date must be after the Departure date.",
          );
          return;
        }
      }

      nextStatus = "Completed & QR Ready";
      nextVoucherJson = JSON.stringify(
        buildVoucherFromExtractedData(
          workflowBooking,
          workflowBooking.parsedPilgrims,
          ext,
        ),
      );
    } else if (
      !docs.ticketDoc &&
      !docs.hotelDoc &&
      !docs.transportDoc &&
      !docs.visaDoc
    ) {
      nextStatus = workflowBooking.status || "Request Submitted";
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
    let parsedWorkflow = {};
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
    try {
      if (booking.workflowJson)
        parsedWorkflow = JSON.parse(booking.workflowJson);
    } catch {
      parsedWorkflow = {};
    }

    const fallbackVoucher = buildVoucherFromExtractedData(
      booking,
      parsedPilgrims,
      parsedWorkflow.extractedDetails || {},
    );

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
  const todayIso = new Date().toISOString().split("T")[0];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#0D6E6E]">
            Admin Panel • Tahir Bhurkani & Shah Khalid Bhukri
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-1">
            Agency Workflow & Seat-Limited Packages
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
              QR E-Voucher unlocks ONLY after all 4 verified documents (Flight
              Ticket, Hotel Voucher, Transport Voucher & Visa) are uploaded and
              extracted.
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
                <th className="py-3 pr-4">Package & Date</th>
                <th className="py-3 pr-4">Docs Progress</th>
                <th className="py-3 pr-4 text-right">
                  Documents & Post-Visa QR Voucher
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => {
                let parsedWf = {};
                try {
                  if (b.workflowJson) parsedWf = JSON.parse(b.workflowJson);
                } catch {
                  parsedWf = {};
                }
                const docs = parsedWf.uploadedDocuments || {};
                const uploadedCount = [
                  docs.ticketDoc,
                  docs.hotelDoc,
                  docs.transportDoc,
                  docs.visaDoc,
                ].filter(Boolean).length;
                const isVoucherUnlocked =
                  areAllFourDocsUploaded(docs) && Boolean(b.voucherJson);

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
                      <p>
                        {b.packageTitle || "No Package"} ({b.passengers} Seats •{" "}
                        {b.roomType})
                      </p>
                      <p className="text-xs text-slate-500">
                        Departure: {b.travelMonth}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                          isVoucherUnlocked
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {isVoucherUnlocked
                          ? "4/4 Docs • QR Ready"
                          : `${uploadedCount}/4 Docs Uploaded`}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        <button
                          onClick={() => openWorkflowModal(b)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold transition"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" /> Upload Docs
                          ({uploadedCount}/4)
                        </button>

                        {isVoucherUnlocked ? (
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
                            Needs all 4 docs for QR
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

      {/* Add & Manage Seat-Limited Packages */}
      <div className="grid lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleCreatePackage}
          className="lg:col-span-5 bg-white rounded-3xl p-7 border border-slate-200 space-y-4 self-start"
        >
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              Add New Package (With Seat Limit)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Set Total Seats & Available Departure Dates. When all seats are
              booked, the package automatically hides from customer view while
              staying saved in Admin History.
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
              type="number"
              min={1}
              required
              placeholder="Total Seats (e.g. 40) *"
              value={newPkg.totalSeats}
              onChange={(e) =>
                setNewPkg({ ...newPkg, totalSeats: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Available Departure Dates (Comma Separated) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 25 Dec 2026, 10 Jan 2027, 15 Feb 2027"
              value={newPkg.availableDates}
              onChange={(e) =>
                setNewPkg({ ...newPkg, availableDates: e.target.value })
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

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required={!hasImage}
              placeholder={
                hasImage ? "Duration (Opt)" : "Duration (e.g. 20 Days) *"
              }
              value={newPkg.duration}
              onChange={(e) =>
                setNewPkg({ ...newPkg, duration: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              dir="rtl"
              lang="ur"
              required={!hasImage}
              placeholder={hasImage ? "Urdu Title (Opt)" : "Urdu Title *"}
              value={newPkg.urduTitle}
              onChange={(e) =>
                setNewPkg({ ...newPkg, urduTitle: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm urdu-sticker-sm"
            />
          </div>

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
              {packages.map((pkg) => {
                const total = pkg.totalSeats || 0;
                const booked = pkg.bookedSeats || 0;
                const left = Math.max(0, total - booked);

                return (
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
                          {total > 0
                            ? ` • Seats: ${left} Left (${booked}/${total} Booked)`
                            : ""}
                        </span>
                        <h4 className="font-bold text-slate-900">
                          {pkg.title}
                        </h4>
                        {pkg.availableDates && (
                          <p className="text-xs text-slate-600">
                            Dates: {pkg.availableDates}
                          </p>
                        )}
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
                );
              })}
            </div>
          </div>

          {/* Sold-Out / Expired Packages History */}
          <div className="bg-white rounded-3xl p-7 border border-slate-200 space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-slate-600" />
              <h3 className="text-lg font-extrabold text-slate-900">
                Completed / Sold-Out Packages History ({soldOutPackages.length})
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              When all seats of a package are booked, it automatically
              disappears from customer view while its history stays saved in the
              database.
            </p>

            {soldOutPackages.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                No fully-booked packages in archive yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {soldOutPackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200"
                  >
                    <div>
                      <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">
                        All {pkg.totalSeats} Seats Booked (Expired from Display)
                      </span>
                      <h4 className="font-bold text-slate-800 text-sm mt-1">
                        {pkg.title} ({pkg.category})
                      </h4>
                      <p className="text-xs text-slate-500">
                        Dates: {pkg.availableDates || pkg.duration}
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

      {/* Admin Document Upload, Real OCR Verification & 4-Doc QR Unlock Modal */}
      {workflowBooking && workflowForm && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveWorkflow}
            className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-bold uppercase text-[#0D6E6E]">
                  4-Document Verification & OCR Extractor • #
                  {workflowBooking.bookingId}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {workflowBooking.fullName} — {workflowBooking.packageTitle} (
                  {workflowBooking.travelMonth})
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

            {workflowError && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{workflowError}</span>
              </div>
            )}

            {/* Customer Submitted Passports */}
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

            {/* Step 1-4: Upload ALL 4 Approved Documents */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-extrabold text-slate-900">
                  Upload All 4 Verified Travel Documents (Mandatory for QR
                  E-Voucher)
                </h4>
                <span
                  className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                    areAllFourDocsUploaded(workflowForm.uploadedDocuments)
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {areAllFourDocsUploaded(workflowForm.uploadedDocuments)
                    ? "4/4 Verified — Ready to Generate QR E-Voucher"
                    : "Upload all 4 genuine documents to unlock QR E-Voucher"}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {/* 1. Flight Ticket Upload */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-[#F4F7F8] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Plane className="w-4 h-4 text-[#0D6E6E]" /> 1. Flight
                      Ticket Document *
                    </span>
                    {workflowForm.uploadedDocuments?.ticketDoc && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-[#0D6E6E] text-xs font-bold text-[#0D6E6E] cursor-pointer">
                    {extractingDoc === "ticket" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {extractingDoc === "ticket"
                        ? "Verifying Flight Ticket..."
                        : workflowForm.uploadedDocuments?.ticketDoc
                          ? workflowForm.uploadedDocuments.ticketDoc.title
                          : "Upload Air Ticket"}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf,.txt,.json"
                      onChange={(e) =>
                        handleServiceDocumentUpload("ticketDoc", "ticket", e)
                      }
                      className="hidden"
                    />
                  </label>
                </div>

                {/* 2. Hotel Booking Upload */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-[#F4F7F8] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-[#0D6E6E]" /> 2. Hotel
                      Booking Voucher *
                    </span>
                    {workflowForm.uploadedDocuments?.hotelDoc && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-[#0D6E6E] text-xs font-bold text-[#0D6E6E] cursor-pointer">
                    {extractingDoc === "hotel" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {extractingDoc === "hotel"
                        ? "Verifying Hotel Voucher..."
                        : workflowForm.uploadedDocuments?.hotelDoc
                          ? workflowForm.uploadedDocuments.hotelDoc.title
                          : "Upload Hotel Voucher"}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf,.txt,.json"
                      onChange={(e) =>
                        handleServiceDocumentUpload("hotelDoc", "hotel", e)
                      }
                      className="hidden"
                    />
                  </label>
                </div>

                {/* 3. Transportation Upload */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-[#F4F7F8] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Bus className="w-4 h-4 text-[#0D6E6E]" /> 3.
                      Transportation Voucher *
                    </span>
                    {workflowForm.uploadedDocuments?.transportDoc && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-[#0D6E6E] text-xs font-bold text-[#0D6E6E] cursor-pointer">
                    {extractingDoc === "transport" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {extractingDoc === "transport"
                        ? "Verifying Transport Voucher..."
                        : workflowForm.uploadedDocuments?.transportDoc
                          ? workflowForm.uploadedDocuments.transportDoc.title
                          : "Upload Transport Voucher"}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf,.txt,.json"
                      onChange={(e) =>
                        handleServiceDocumentUpload(
                          "transportDoc",
                          "transport",
                          e,
                        )
                      }
                      className="hidden"
                    />
                  </label>
                </div>

                {/* 4. Saudi Visa Upload */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-[#F4F7F8] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <FileCheck2 className="w-4 h-4 text-[#0D6E6E]" /> 4.
                      Approved Saudi Visa *
                    </span>
                    {workflowForm.uploadedDocuments?.visaDoc && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-[#0D6E6E] text-xs font-bold text-[#0D6E6E] cursor-pointer">
                    {extractingDoc === "visa" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {extractingDoc === "visa"
                        ? "Verifying Saudi Visa..."
                        : workflowForm.uploadedDocuments?.visaDoc
                          ? workflowForm.uploadedDocuments.visaDoc.title
                          : "Upload Saudi Visa Copy"}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf,.txt,.json"
                      onChange={(e) =>
                        handleServiceDocumentUpload("visaDoc", "visa", e)
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Extracted Voucher Details Preview & Verification */}
            <div className="p-5 rounded-3xl bg-[#EDF5F5] border border-[#0D6E6E]/25 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0D6E6E]" />
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0D6E6E]">
                  Extracted Details From Verified Documents (Verify All Fields
                  Before Generating QR)
                </h4>
              </div>

              <div className="grid sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Departure Flight
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. SV-705"
                    value={workflowForm.extractedDetails.depFlight}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          depFlight: e.target.value.toUpperCase(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Departure Sector
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. KHI - JED"
                    value={workflowForm.extractedDetails.depSector}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          depSector: e.target.value.toUpperCase(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Departure Date
                  </label>
                  <input
                    type="date"
                    min={todayIso}
                    value={workflowForm.extractedDetails.depDate}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          depDate: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Flight PNR
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 7NDUT"
                    value={workflowForm.extractedDetails.depPnr}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          depPnr: e.target.value.toUpperCase(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Return Flight
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. SV-704"
                    value={workflowForm.extractedDetails.retFlight}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          retFlight: e.target.value.toUpperCase(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Return Sector
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. JED - KHI"
                    value={workflowForm.extractedDetails.retSector}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          retSector: e.target.value.toUpperCase(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Return Date
                  </label>
                  <input
                    type="date"
                    min={workflowForm.extractedDetails.depDate || todayIso}
                    value={workflowForm.extractedDetails.retDate}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          retDate: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Visa Number
                  </label>
                  <input
                    type="text"
                    placeholder="Extracted Visa No"
                    value={workflowForm.extractedDetails.visaNumber}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          visaNumber: e.target.value.toUpperCase(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono font-bold"
                  />
                </div>

                {/* Hotel 1: Makkah */}
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Makkah Hotel Name
                  </label>
                  <input
                    type="text"
                    placeholder="Makkah Hotel Name"
                    value={workflowForm.extractedDetails.makkahHotel}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          makkahHotel: e.target.value.toUpperCase(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Makkah Check-In
                  </label>
                  <input
                    type="date"
                    value={workflowForm.extractedDetails.makkahCheckIn1}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          makkahCheckIn1: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Makkah Check-Out
                  </label>
                  <input
                    type="date"
                    value={workflowForm.extractedDetails.makkahCheckOut1}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          makkahCheckOut1: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>

                {/* Hotel 2: Madinah */}
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Madinah Hotel Name
                  </label>
                  <input
                    type="text"
                    placeholder="Madinah Hotel Name"
                    value={workflowForm.extractedDetails.madinahHotel}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          madinahHotel: e.target.value.toUpperCase(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Madinah Check-In
                  </label>
                  <input
                    type="date"
                    value={workflowForm.extractedDetails.madinahCheckIn}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          madinahCheckIn: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Madinah Check-Out
                  </label>
                  <input
                    type="date"
                    value={workflowForm.extractedDetails.madinahCheckOut}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          madinahCheckOut: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block font-bold text-slate-700 mb-1">
                    Transportation Route Plan
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. KHI - JED - MAKKAH - MADINAH - MAKKAH - JED - KHI"
                    value={workflowForm.extractedDetails.routePlan}
                    onChange={(e) =>
                      setWorkflowForm({
                        ...workflowForm,
                        extractedDetails: {
                          ...workflowForm.extractedDetails,
                          routePlan: e.target.value.toUpperCase(),
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold"
                  />
                </div>
              </div>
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
                disabled={Boolean(extractingDoc)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] disabled:bg-slate-300 text-white text-xs font-bold shadow-sm"
              >
                <Save className="w-4 h-4" />
                {areAllFourDocsUploaded(workflowForm.uploadedDocuments)
                  ? "Save & Generate QR E-Voucher"
                  : "Save Uploaded Progress"}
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

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Departure Date *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 25 Dec 2026"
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
                  E-Voucher Editor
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
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-slate-800">
                  2. Makkah & Madinah Hotels
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setVoucherForm({
                      ...voucherForm,
                      hotels: [
                        ...voucherForm.hotels,
                        {
                          hotelName: "",
                          city: "MAKKAH",
                          beds: editingBooking.passengers,
                          rooms: 1,
                          roomType: editingBooking.roomType.toUpperCase(),
                          nights: 5,
                          checkIn: "",
                          checkInTime: "16:00",
                          checkOut: "",
                          checkOutTime: "12:00",
                        },
                      ],
                    })
                  }
                  className="text-xs font-bold text-[#0D6E6E] hover:underline"
                >
                  + Add Hotel Stay
                </button>
              </div>
              {voucherForm.hotels.map((h, idx) => (
                <div
                  key={idx}
                  className="grid sm:grid-cols-6 gap-2 bg-[#F4F7F8] p-3 rounded-2xl"
                >
                  <input
                    type="text"
                    placeholder="Hotel Name"
                    value={h.hotelName}
                    onChange={(e) => {
                      const updated = [...voucherForm.hotels];
                      updated[idx].hotelName = e.target.value.toUpperCase();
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
                  <input
                    type="text"
                    placeholder="Check-In"
                    value={h.checkIn}
                    onChange={(e) => {
                      const updated = [...voucherForm.hotels];
                      updated[idx].checkIn = e.target.value;
                      setVoucherForm({ ...voucherForm, hotels: updated });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Check-Out"
                    value={h.checkOut}
                    onChange={(e) => {
                      const updated = [...voucherForm.hotels];
                      updated[idx].checkOut = e.target.value;
                      setVoucherForm({ ...voucherForm, hotels: updated });
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
              ))}
            </div>

            {/* Flights */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-slate-800">
                  3. Flight & PNR Details
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setVoucherForm({
                      ...voucherForm,
                      flights: [
                        ...voucherForm.flights,
                        {
                          type: "Departure",
                          flight: "",
                          sector: "",
                          date: "",
                          depTime: "",
                          arrTime: "",
                          pnr: "",
                        },
                      ],
                    })
                  }
                  className="text-xs font-bold text-[#0D6E6E] hover:underline"
                >
                  + Add Flight
                </button>
              </div>
              {voucherForm.flights.map((f, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Flight"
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
                    placeholder="Sector"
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
