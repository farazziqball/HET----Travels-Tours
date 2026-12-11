import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, Lock, LogOut, LayoutDashboard } from "lucide-react";

export default function Navbar({ isAuthenticated, onLogout }) {
  const [open, setOpen] = useState(false);

  const navItems = [
    { to: "/", label: "Home" },
    { to: "/packages", label: "Packages" },
    { to: "/book", label: "Book Now" },
    { to: "/track", label: "Track Status" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 print:hidden">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3.5 group">
          <img
            src="/logo.png"
            alt="Haramain-e-Tayyaba Logo"
            className="w-12 h-12 rounded-full object-cover ring-2 ring-[#0D6E6E]/20 p-0.5 bg-white shadow-xs transition-transform duration-300 group-hover:scale-105"
          />
          <div>
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 block leading-none">
              Haramain-e-Tayyaba
            </span>
            <span className="text-[11px] font-semibold tracking-wider text-[#0D6E6E] uppercase mt-1 flex items-center gap-1.5">
              <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
                حج و عمرہ سروسز
              </span>
              <span>• Travel & Tours</span>
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive
                  ? "text-[#0D6E6E] font-bold"
                  : "text-slate-600 hover:text-[#0D6E6E] transition"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#0D6E6E] bg-[#0D6E6E]/10 hover:bg-[#0D6E6E]/20 transition"
              >
                <LayoutDashboard className="w-3.5 h-3.5" /> Admin Panel
              </Link>
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
              >
                <LogOut className="w-3.5 h-3.5 text-red-600" /> Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
            >
              <Lock className="w-3.5 h-3.5 text-[#0D6E6E]" /> Sign In
            </Link>
          )}
          <Link
            to="/book"
            className="px-5 py-2 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white text-xs font-semibold shadow-xs transition inline-flex items-center gap-1.5"
          >
            <span dir="rtl" lang="ur" className="urdu-sticker-sm text-xs">
              بکنگ کریں
            </span>
            <span>• Book Now</span>
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block py-2 text-sm font-semibold ${
                  isActive ? "text-[#0D6E6E] font-bold" : "text-slate-700"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/admin"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-full bg-[#0D6E6E]/10 text-xs font-bold text-[#0D6E6E]"
                >
                  Admin Panel
                </Link>
                <button
                  onClick={() => {
                    onLogout();
                    setOpen(false);
                  }}
                  className="flex-1 text-center py-2.5 rounded-full bg-slate-100 text-xs font-bold text-red-600"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full bg-slate-100 text-xs font-bold text-slate-800"
              >
                Admin Sign In
              </Link>
            )}
            <Link
              to="/book"
              onClick={() => setOpen(false)}
              className="flex-1 text-center py-2.5 rounded-full bg-[#0D6E6E] text-xs font-bold text-white"
            >
              Book Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
