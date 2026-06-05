import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { FiSun, FiMoon } from "react-icons/fi";
import api from "../api";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", { name, email, password });
      login(data.user, data.token);
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center px-4 relative overflow-hidden ${theme === "dark" ? "dark-grid-bg" : ""}`}
      style={{ background: "var(--bg-primary)" }}
    >
      {theme === "dark" && (
        <>
          <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full opacity-20 blur-3xl animate-glow-pulse"
            style={{ background: "radial-gradient(circle, #b44aff, transparent 70%)" }} />
          <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full opacity-15 blur-3xl animate-glow-pulse"
            style={{ background: "radial-gradient(circle, #00f0ff, transparent 70%)", animationDelay: "1s" }} />
        </>
      )}

      <button
        onClick={toggleTheme}
        className={`absolute top-6 right-6 p-2.5 rounded-xl transition-all z-10 ${
          theme === "dark" ? "text-neon-cyan hover:bg-neon-cyan/10" : "text-amber-500 hover:bg-amber-50"
        }`}
      >
        {theme === "dark" ? <FiSun size={20} /> : <FiMoon size={20} />}
      </button>

      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 relative"
            style={{ background: "linear-gradient(135deg, #00f0ff, #b44aff)" }}
          >
            <span className="text-white font-bold text-3xl">F</span>
            {theme === "dark" && (
              <div className="absolute inset-0 rounded-2xl" style={{ boxShadow: "0 0 30px rgba(0, 240, 255, 0.4)" }} />
            )}
          </div>
          <h1 className="text-3xl font-extrabold neon-text">FinTrack</h1>
          <p style={{ color: "var(--text-muted)" }} className="mt-1 text-sm">AI-Powered Finance Tracker</p>
        </div>

        <div className="glass-card p-8">
          <h2 className="text-xl font-bold mb-6" style={{ color: "var(--text-primary)" }}>
            Create Account
          </h2>

          {error && (
            <div className={`p-3 rounded-xl text-sm mb-4 border ${
              theme === "dark"
                ? "bg-neon-pink/10 text-neon-pink border-neon-pink/20"
                : "bg-rose-50 text-rose-600 border-rose-100"
            }`}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="neon-input" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="neon-input" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="neon-input"
                placeholder="At least 6 characters"
                required
              />
            </div>
            <button type="submit" disabled={loading} className="neon-btn w-full disabled:opacity-50">
              <span className="relative z-10">{loading ? "Creating account..." : "Sign Up"}</span>
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: "var(--text-muted)" }}>
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-neon-cyan hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
