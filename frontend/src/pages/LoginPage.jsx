import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("haramainetayyaba@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email === "haramainetayyaba@gmail.com" && password === "admin123") {
      onLogin(true);
      navigate("/admin");
    } else {
      setError(
        "Invalid credentials. Use haramainetayyaba@gmail.com / admin123",
      );
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <div className="bg-white rounded-4xl p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#EDF5F5] text-[#0D6E6E] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Owners & Staff Sign In
          </h2>
          <p className="text-xs text-slate-500">
            Access bookings, visa approvals & package management
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Official Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D6E6E]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="Enter password (admin123)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0D6E6E]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-[#0D6E6E] hover:bg-[#0A5757] text-white font-semibold text-sm transition"
          >
            Sign In to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
