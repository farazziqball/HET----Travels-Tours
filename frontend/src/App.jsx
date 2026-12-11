import { useState, useEffect, Component } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import BismillahSplash from "./components/BismillahSplash";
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

// Helper to check if a package's last date has passed
export function isPackageExpired(pkg) {
  if (!pkg?.lastDate) return false;
  const today = new Date().toISOString().split("T")[0];
  return pkg.lastDate < today;
}

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-lg w-full bg-white border border-red-200 rounded-2xl p-6 shadow-sm space-y-2">
            <h2 className="text-lg font-extrabold text-red-700">
              Application Error
            </h2>
            <pre className="text-xs text-slate-700 whitespace-pre-wrap wrap-break-words">
              {String(this.state.error?.message || this.state.error)}
            </pre>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [packages, setPackages] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const loadDatabaseData = async () => {
      try {
        const [pkgRes, bookRes] = await Promise.all([
          fetch(`${API_BASE}/packages`),
          fetch(`${API_BASE}/bookings`),
        ]);

        if (pkgRes.ok) {
          const rawPackages = await pkgRes.json();
          setPackages(Array.isArray(rawPackages) ? rawPackages : []);
        }

        if (bookRes.ok) {
          const rawBookings = await bookRes.json();
          setBookings(Array.isArray(rawBookings) ? rawBookings : []);
        }
      } catch (err) {
        console.error("Backend connection error:", err);
      }
    };

    loadDatabaseData();
  }, []);

  // Active packages only for public customer views (expired ones stay in DB for Admin history)
  const activePackages = packages.filter((p) => !isPackageExpired(p));

  const handleAddBooking = async (newBooking) => {
    if (!newBooking.packageTitle || !newBooking.packageTitle.trim()) return;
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

  const handleDeleteBooking = async (bookingId) => {
    setBookings((prev) => prev.filter((b) => b.bookingId !== bookingId));
    try {
      await fetch(`${API_BASE}/bookings/${bookingId}`, {
        method: "DELETE",
      });
    } catch (err) {
      console.error("Failed to delete booking:", err);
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

  const handleUpdateBookingWorkflow = async (
    bookingId,
    status,
    workflowJson,
  ) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.bookingId === bookingId ? { ...b, status, workflowJson } : b,
      ),
    );
    try {
      await fetch(`${API_BASE}/bookings/${bookingId}/workflow`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, workflowJson }),
      });
    } catch (err) {
      console.error("Failed to update booking workflow:", err);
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

  const handleUpdatePackage = async (updatedPkg) => {
    setPackages((prev) =>
      prev.map((p) => (p.id === updatedPkg.id ? updatedPkg : p)),
    );
    try {
      await fetch(`${API_BASE}/packages/${updatedPkg.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedPkg),
      });
    } catch (err) {
      console.error("Failed to update package:", err);
    }
  };

  const handleDeletePackage = async (id) => {
    setPackages((prev) => prev.filter((p) => p.id !== id));
    try {
      await fetch(`${API_BASE}/packages/${id}`, {
        method: "DELETE",
      });
    } catch (err) {
      console.error("Failed to delete package:", err);
    }
  };

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <BismillahSplash />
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
                element={<PackagesPage packages={activePackages} />}
              />
              <Route
                path="/book"
                element={
                  <BookingPage
                    packages={activePackages}
                    onAddBooking={handleAddBooking}
                  />
                }
              />
              <Route
                path="/track"
                element={<TrackPage bookings={bookings} />}
              />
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
                    onUpdatePackage={handleUpdatePackage}
                    onDeletePackage={handleDeletePackage}
                    bookings={bookings}
                    onAddBooking={handleAddBooking}
                    onDeleteBooking={handleDeleteBooking}
                    onUpdateBookingStatus={handleUpdateBookingStatus}
                    onUpdateBookingWorkflow={handleUpdateBookingWorkflow}
                    onSaveVoucher={handleSaveVoucher}
                  />
                }
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
