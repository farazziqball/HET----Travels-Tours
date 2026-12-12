import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { Printer, ArrowLeft, Clock } from "lucide-react";

const RAILWAY_API_BASE =
  "https://het-travels-tours-production.up.railway.app/api";
const API_BASE = import.meta.env.VITE_API_URL || RAILWAY_API_BASE;

export default function VoucherPage({ bookings }) {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await fetch(`${API_BASE}/bookings/${bookingId}`);
        if (res.ok) {
          const data = await res.json();
          setBooking(data);
          setLoading(false);
          return;
        }
      } catch {
        // Fallback to local state
      }
      const localFound = bookings.find((b) => b.bookingId === bookingId);
      setBooking(localFound || null);
      setLoading(false);
    };
    fetchBooking();
  }, [bookingId, bookings]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center text-slate-600">
        Loading Voucher...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Voucher Not Found</h2>
        <p className="text-sm text-slate-600">
          Booking ID "{bookingId}" does not exist.
        </p>
        <Link
          to="/track"
          className="inline-block px-6 py-2.5 rounded-full bg-[#18C696] text-white text-sm font-semibold"
        >
          Back to Track Status
        </Link>
      </div>
    );
  }

  let workflow = {};
  try {
    if (booking.workflowJson) workflow = JSON.parse(booking.workflowJson);
  } catch {
    workflow = {};
  }

  const docs = workflow.uploadedDocuments || {};
  const areAllFourUploaded = Boolean(
    docs.ticketDoc &&
    docs.hotelDoc &&
    docs.transportDoc &&
    docs.visaDoc &&
    booking.voucherJson,
  );

  if (!areAllFourUploaded) {
    const missing = [
      !docs.ticketDoc && "Flight Ticket",
      !docs.hotelDoc && "Hotel Voucher",
      !docs.transportDoc && "Transport Voucher",
      !docs.visaDoc && "Approved Visa",
    ].filter(Boolean);

    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
          <Clock className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          QR E-Voucher Locked Until All 4 Documents Are Uploaded
        </h2>
        <p className="text-sm text-slate-600">
          Booking <span className="font-bold">#{booking.bookingId}</span> is
          still awaiting:{" "}
          <span className="font-bold text-amber-800">{missing.join(", ")}</span>
          . The QR E-Voucher generates automatically once all 4 documents are
          uploaded and extracted.
        </p>
        <Link
          to="/track"
          className="inline-block px-6 py-2.5 rounded-full bg-[#0D6E6E] text-white text-sm font-semibold"
        >
          Back to Track Status
        </Link>
      </div>
    );
  }

  let custom = {};
  let submittedPilgrims = [];
  try {
    if (booking.voucherJson) custom = JSON.parse(booking.voucherJson);
  } catch {
    custom = {};
  }
  try {
    if (booking.pilgrimsJson)
      submittedPilgrims = JSON.parse(booking.pilgrimsJson);
  } catch {
    submittedPilgrims = [];
  }

  const passengersList =
    custom.passengersList ||
    (submittedPilgrims.length > 0
      ? submittedPilgrims.map((p) => ({
          name: (p.name || "").toUpperCase(),
          passport: (p.passport || "").toUpperCase(),
          gender: p.gender || "MALE",
          type: p.type || "ADT",
        }))
      : [
          {
            name: booking.fullName.toUpperCase(),
            passport: booking.cnic || "PENDING",
            gender: "MALE",
            type: "ADT",
          },
        ]);

  const hotels = custom.hotels || [];
  const flights = custom.flights || [];
  const totalNights = hotels.reduce((sum, h) => sum + Number(h.nights || 0), 0);

  const rawRoute = custom.routePlan || "";
  const routeStops = rawRoute
    .split(/[-–→,>]+/)
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .map((name) => ({
      name,
      color:
        name === "MAKKAH" || name === "MADINAH" || name === "MADINA"
          ? "bg-[#18C696]"
          : "bg-[#4B7BEC]",
    }));

  const voucherUrl = `${window.location.origin}/voucher/${booking.bookingId}`;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-4 print:p-0 print:max-w-full">
      <style>{`
        @media print {
          @page { size: A4; margin: 6mm; }
          body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      {/* Top Action Bar (Hidden on Print) */}
      <div className="flex items-center justify-between print:hidden">
        <Link
          to="/track"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </Link>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#18C696] hover:bg-[#13a87f] text-white text-xs font-bold shadow-xs transition"
        >
          <Printer className="w-3.5 h-3.5" /> Print / Save PDF
        </button>
      </div>

      {/* Outer Rounded Frame */}
      <div className="bg-white border border-black rounded-2xl p-5 text-black font-sans text-[10.5px] leading-snug print:p-4">
        {/* Top Header */}
        <div className="grid grid-cols-12 items-center mb-3">
          <div className="col-span-3 flex justify-start">
            <img
              src="/logo.png"
              alt="Haramain-e-Tayyaba Logo"
              className="w-24 h-24 object-contain"
            />
          </div>

          <div className="col-span-6 text-center">
            <h1 className="text-xl font-extrabold tracking-wide text-black uppercase leading-tight">
              HARAMAIN-E-TAYYABA
            </h1>
            <p className="text-base font-extrabold tracking-wider text-black uppercase">
              TRAVEL & TOURS
            </p>
            <p className="text-[11px] font-bold italic text-black mt-0.5">
              Office No 1, Sector 11-G New Karachi
            </p>
            <p className="text-[11px] font-bold italic text-black">
              Phone No: +923332201098
            </p>
            <p className="text-[11px] font-bold italic text-black">
              E-mail : Haramainetayyaba@gmail.com
            </p>
          </div>

          <div className="col-span-3"></div>
        </div>

        {/* Two Rounded Summary Cards */}
        <div className="grid grid-cols-2 gap-1 mb-3">
          <div className="border border-black rounded-lg px-3 py-2 flex items-start justify-between">
            <div>
              <p className="font-extrabold text-xs text-black">
                Lead Passenger
              </p>
              <p className="font-bold text-[11px] text-black mt-0.5">
                {booking.fullName.toUpperCase()}
              </p>
              <p className="text-[10px] text-slate-600">
                Haramain-e-Tayyaba Travel
              </p>
            </div>
            <div className="text-left pr-4">
              <p className="font-extrabold text-xs text-black">Package</p>
              <p className="font-bold text-xs text-black mt-0.5">
                {totalNights > 0
                  ? `Days ${totalNights + 1}`
                  : booking.travelMonth}
              </p>
            </div>
          </div>

          <div className="border border-black rounded-lg px-3 py-2 flex items-start justify-between">
            <div>
              <p className="font-extrabold text-xs text-black">Package</p>
              <p className="font-semibold text-xs text-black mt-0.5">
                {booking.packageTitle}
              </p>
              <p className="text-[10px] text-slate-600">
                Hotel + Transport + Ticket + Visa
              </p>
            </div>
            <div className="text-left pr-2">
              <p className="font-extrabold text-xs text-black">Booking</p>
              <p className="font-extrabold text-xs text-black mt-0.5">
                #{booking.bookingId}
              </p>
              <p className="text-[10px] text-black">
                Date: {booking.createdAt}
              </p>
            </div>
          </div>
        </div>

        {/* Section 1: Passenger List */}
        <div className="mb-3">
          <div className="bg-[#18C696] text-white font-bold text-xs px-3 py-1 rounded-t-md border border-b-0 border-black">
            Passenger List
          </div>
          <table className="w-full border-collapse border border-black text-[10px]">
            <thead>
              <tr className="bg-[#F1F3F5] text-black font-bold text-left">
                <th className="border border-black px-2 py-1 w-8">#</th>
                <th className="border border-black px-2 py-1">Name</th>
                <th className="border border-black px-2 py-1">Passport No</th>
                <th className="border border-black px-2 py-1">Gender</th>
                <th className="border border-black px-2 py-1">Type</th>
              </tr>
            </thead>
            <tbody>
              {passengersList.map((p, idx) => (
                <tr
                  key={idx}
                  className={idx % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}
                >
                  <td className="border border-slate-300 px-2 py-1">
                    {idx + 1}
                  </td>
                  <td className="border border-slate-300 px-2 py-1 font-medium text-black">
                    {p.name}
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    {p.passport}
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    {p.gender}
                  </td>
                  <td className="border border-slate-300 px-2 py-1">
                    {p.type}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Section 2: Hotel Accommodation */}
        <div className="mb-3">
          <div className="bg-[#18C696] text-white font-bold text-xs px-3 py-1 rounded-t-md border border-b-0 border-black">
            Hotel Accommodation
          </div>
          <table className="w-full border-collapse border border-black text-[9.5px]">
            <thead>
              <tr className="bg-[#F1F3F5] text-black font-bold text-left">
                <th className="border border-black px-2 py-1">Hotel Name</th>
                <th className="border border-black px-1.5 py-1">City</th>
                <th className="border border-black px-1.5 py-1 text-center">
                  Beds Qty
                </th>
                <th className="border border-black px-1.5 py-1 text-center">
                  Room Qty
                </th>
                <th className="border border-black px-1.5 py-1">Room Type</th>
                <th className="border border-black px-1.5 py-1 text-center">
                  Nights
                </th>
                <th className="border border-black px-1.5 py-1">
                  Check-In Date
                </th>
                <th className="border border-black px-1.5 py-1">Time</th>
                <th className="border border-black px-1.5 py-1">
                  Check-Out Date
                </th>
                <th className="border border-black px-1.5 py-1">Time</th>
              </tr>
            </thead>
            <tbody>
              {hotels.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="border border-slate-300 px-2 py-2 text-center text-slate-500"
                  >
                    Hotel details attached in verified voucher
                  </td>
                </tr>
              ) : (
                hotels.map((h, idx) => (
                  <tr
                    key={idx}
                    className={idx % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}
                  >
                    <td className="border border-slate-300 px-2 py-1 font-bold text-black">
                      {h.hotelName}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1">
                      {h.city}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1 text-center">
                      {h.beds}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1 text-center">
                      {h.rooms || 1}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1 font-bold">
                      {h.roomType}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1 text-center">
                      {h.nights || "-"}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1">
                      {h.checkIn || "-"}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1">
                      {h.checkInTime || "-"}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1">
                      {h.checkOut || "-"}
                    </td>
                    <td className="border border-slate-300 px-1.5 py-1">
                      {h.checkOutTime || "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Section 3: Flight Details */}
        <div className="mb-3">
          <div className="bg-[#18C696] text-white font-bold text-xs px-3 py-1 rounded-t-md border border-b-0 border-black">
            Flight Details
          </div>
          <table className="w-full border-collapse border border-black text-[10px]">
            <thead>
              <tr className="bg-[#F1F3F5] text-black font-bold text-left">
                <th className="border border-black px-2 py-1">Type</th>
                <th className="border border-black px-2 py-1">Flight</th>
                <th className="border border-black px-2 py-1">Sector</th>
                <th className="border border-black px-2 py-1">Date</th>
                <th className="border border-black px-2 py-1">Departure</th>
                <th className="border border-black px-2 py-1">Arrival</th>
                <th className="border border-black px-2 py-1">PNR</th>
              </tr>
            </thead>
            <tbody>
              {flights.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="border border-slate-300 px-2 py-2 text-center text-slate-500"
                  >
                    Flight ticket details attached in verified document
                  </td>
                </tr>
              ) : (
                flights.map((f, idx) => (
                  <tr
                    key={idx}
                    className={idx % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}
                  >
                    <td className="border border-slate-300 px-2 py-1">
                      {f.type}
                    </td>
                    <td className="border border-slate-300 px-2 py-1">
                      {f.flight || "-"}
                    </td>
                    <td className="border border-slate-300 px-2 py-1">
                      {f.sector || "-"}
                    </td>
                    <td className="border border-slate-300 px-2 py-1">
                      {f.date || "-"}
                    </td>
                    <td className="border border-slate-300 px-2 py-1">
                      {f.depTime || "-"}
                    </td>
                    <td className="border border-slate-300 px-2 py-1">
                      {f.arrTime || "-"}
                    </td>
                    <td className="border border-slate-300 px-2 py-1">
                      {f.pnr || "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Section 4: Transport Route with Colored City Badges */}
        <div className="mb-4">
          <div className="bg-[#18C696] text-white font-bold text-xs px-3 py-1 rounded-t-md border border-b-0 border-black">
            Transport Route
          </div>
          <table className="w-full border-collapse border border-black text-[10px]">
            <thead>
              <tr className="bg-[#F1F3F5] text-black font-bold text-left">
                <th className="border border-black px-2.5 py-1 w-14">#</th>
                <th className="border border-black px-2.5 py-1">Route Plan</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-slate-300 px-2.5 py-2 font-extrabold text-black">
                  PLAN
                </td>
                <td className="border border-slate-300 px-2.5 py-2">
                  {routeStops.length === 0 ? (
                    <span className="text-slate-500">
                      Complete Saudi Ground Transport Included
                    </span>
                  ) : (
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {routeStops.map((stop, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5"
                        >
                          <span
                            className={`${stop.color} text-white font-bold text-[9.5px] px-2.5 py-0.5 rounded-sm`}
                          >
                            {stop.name}
                          </span>
                          {idx < routeStops.length - 1 && (
                            <span className="text-slate-400 font-bold">→</span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 5: Ground Management & Branch Representative */}
        <div className="border-t border-slate-200 pt-3 mb-4 grid grid-cols-3 items-center text-[10.5px]">
          <div className="text-center">
            <p className="font-extrabold text-black">Makkah Management</p>
            <p className="font-bold text-black mt-0.5">
              {custom.makkahContact || "Irfan / Arsalan"}
            </p>
            <p className="text-black">
              {custom.makkahPhone || "+966538656549"}
            </p>
          </div>

          <div className="bg-[#F1F3F5] rounded-lg py-2 px-4 text-center">
            <p className="font-extrabold text-[#18C696]">
              Branch Representative
            </p>
            <p className="font-extrabold text-black mt-0.5">TAHIR</p>
            <p className="font-extrabold text-black">+92 322 2201098</p>
          </div>

          <div className="text-center">
            <p className="font-extrabold text-black">Madina Management</p>
            <p className="font-bold text-black mt-0.5">
              {custom.madinahContact || "Masood Sahab"}
            </p>
            <p className="text-black">
              {custom.madinahPhone || "+966 538 015196"}
            </p>
          </div>
        </div>

        {/* Bottom Signatures + QR Code */}
        <div className="grid grid-cols-12 items-center pt-1 mb-2 text-[10px]">
          <div className="col-span-4 flex justify-center">
            <div className="border-t border-black pt-1 w-32 text-center font-medium text-black">
              Prepared By
            </div>
          </div>

          <div className="col-span-4 flex justify-center">
            <div className="border-t border-black pt-1 w-32 text-center font-medium text-black">
              Checked By
            </div>
          </div>

          <div className="col-span-4 flex justify-center">
            <div className="border border-slate-300 rounded-md p-1 bg-white">
              <QRCodeSVG value={voucherUrl} size={68} fgColor="#000000" />
            </div>
          </div>
        </div>

        <p className="text-center text-[9.5px] text-slate-500 pt-1">
          This voucher is system generated by Haramain-e-Tayyaba Travel & Tours
          System.
        </p>
      </div>
    </div>
  );
}
