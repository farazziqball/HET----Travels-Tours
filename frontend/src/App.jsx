import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import PackagesPage from "./pages/PackagesPage";
import BookingPage from "./pages/BookingPage";
import TrackPage from "./pages/TrackPage";
import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import VoucherPage from "./pages/VoucherPage";

const RAILWAY_API_BASE =
  "https://het-travels-tours-production.up.railway.app/api";
const API_BASE = import.meta.env.VITE_API_URL || RAILWAY_API_BASE;

export default function App() {
  const [packages, setPackages] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load Packages & Bookings from Neon DB via Spring Boot
  useEffect(() => {
    const loadDatabaseData = async () => {
      try {
        const pkgRes = await fetch(`${API_BASE}/packages`);
        if (pkgRes.ok) {
          const dbPackages = await pkgRes.json();
          setPackages(dbPackages);
        }

        const bookRes = await fetch(`${API_BASE}/bookings`);
        if (bookRes.ok) {
          const dbBookings = await bookRes.json();
          setBookings(dbBookings);
        }
      } catch (err) {
        console.error("Backend connection error:", err);
      }
    };

    loadDatabaseData();
  }, []);

  const handleAddBooking = async (newBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
    try {
      await fetch(`${API_BASE}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBooking),
      });
    } catch (err) {
      console.error("Failed to save booking:", err);
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    setBookings((prev) =>
      prev.map((b) => (b.bookingId === bookingId ? { ...b, status } : b)),
    );
    try {
      await fetch(`${API_BASE}/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleSaveVoucher = async (bookingId, voucherJson) => {
    setBookings((prev) =>
      prev.map((b) => (b.bookingId === bookingId ? { ...b, voucherJson } : b)),
    );
    try {
      await fetch(`${API_BASE}/bookings/${bookingId}/voucher`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voucherJson }),
      });
    } catch (err) {
      console.error("Failed to save voucher details:", err);
    }
  };

  const handleAddPackage = async (newPkg) => {
    setPackages((prev) => [newPkg, ...prev]);
    try {
      await fetch(`${API_BASE}/packages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPkg),
      });
    } catch (err) {
      console.error("Failed to add package:", err);
    }
  };

  const handleDeletePackage = async (id) => {
    const targetPkg = packages.find((p) => p.id === id);
    setPackages((prev) => prev.filter((p) => p.id !== id));

    try {
      await fetch(`${API_BASE}/packages/${id}`, {
        method: "DELETE",
      });

      if (targetPkg) {
        const relatedBookings = bookings.filter(
          (b) => b.packageTitle === targetPkg.title,
        );
        setBookings((prev) =>
          prev.filter((b) => b.packageTitle !== targetPkg.title),
        );
        for (const b of relatedBookings) {
          await fetch(`${API_BASE}/bookings/${b.bookingId}`, {
            method: "DELETE",
          });
        }
      }
    } catch (err) {
      console.error("Failed to delete package and its bookings:", err);
    }
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#F4F7F8] text-[#0F172A] flex flex-col">
        <Navbar
          isAuthenticated={isAuthenticated}
          onLogout={() => setIsAuthenticated(false)}
        />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/packages"
              element={<PackagesPage packages={packages} />}
            />
            <Route
              path="/book"
              element={
                <BookingPage
                  packages={packages}
                  onAddBooking={handleAddBooking}
                />
              }
            />
            <Route path="/track" element={<TrackPage bookings={bookings} />} />
            <Route
              path="/voucher/:bookingId"
              element={<VoucherPage bookings={bookings} />}
            />
            <Route
              path="/login"
              element={<LoginPage onLogin={setIsAuthenticated} />}
            />
            <Route
              path="/admin"
              element={
                <AdminDashboard
                  isAuthenticated={isAuthenticated}
                  onLogout={() => setIsAuthenticated(false)}
                  packages={packages}
                  onAddPackage={handleAddPackage}
                  onDeletePackage={handleDeletePackage}
                  bookings={bookings}
                  onAddBooking={handleAddBooking}
                  onUpdateBookingStatus={handleUpdateBookingStatus}
                  onSaveVoucher={handleSaveVoucher}
                />
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
