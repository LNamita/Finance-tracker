import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import {
  FiHome, FiList, FiTarget, FiMessageSquare, FiLogOut, FiUsers, FiSun, FiMoon,
  FiRepeat, FiCalendar, FiTrendingUp, FiUser, FiMenu, FiX,
} from "react-icons/fi";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { to: "/", label: "Dashboard", icon: <FiHome size={17} /> },
    { to: "/transactions", label: "Transactions", icon: <FiList size={17} /> },
    { to: "/budgets", label: "Budgets", icon: <FiTarget size={17} /> },
    { to: "/goals", label: "Goals", icon: <FiTrendingUp size={17} /> },
    { to: "/networth", label: "Net Worth", icon: <FiTrendingUp size={17} /> },
    { to: "/recurring", label: "Recurring", icon: <FiRepeat size={17} /> },
    { to: "/calendar", label: "Calendar", icon: <FiCalendar size={17} /> },
    { to: "/family", label: "Family", icon: <FiUsers size={17} /> },
    { to: "/ai", label: "AI Assistant", icon: <FiMessageSquare size={17} /> },
  ];

  const isActive = (path) => location.pathname === path;
  const isDark = theme === "dark";

  return (
    <nav
      className="sticky top-0 z-50 backdrop-blur-xl border-b transition-all duration-300"
      style={{
        background: isDark ? "rgba(7,13,26,0.85)" : "rgba(255,255,255,0.85)",
        borderColor: isDark ? "rgba(0,240,255,0.08)" : "rgba(226,232,240,0.8)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center relative" style={{ background: "linear-gradient(135deg, #00f0ff, #b44aff)" }}>
              <span className="text-white font-bold text-base">F</span>
              {isDark && <div className="absolute inset-0 rounded-xl" style={{ boxShadow: "0 0 20px rgba(0,240,255,0.3)" }} />}
            </div>
            <span className="text-xl font-extrabold neon-text tracking-tight">FinTrack</span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-0.5">
            {links.map(link => (
              <Link key={link.to} to={link.to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${isActive(link.to) ? (isDark ? "text-neon-cyan bg-neon-cyan/10" : "text-cyan-600 bg-cyan-50") : (isDark ? "text-slate-400 hover:text-neon-cyan hover:bg-white/5" : "text-slate-500 hover:text-cyan-600 hover:bg-slate-50")}`}
                style={isActive(link.to) && isDark ? { boxShadow: "0 0 15px rgba(0,240,255,0.08)" } : {}}>
                {link.icon} {link.label}
              </Link>
            ))}
          </div>

          {/* Right */}
          <div className="flex items-center gap-1.5">
            <button onClick={toggleTheme} className={`p-2.5 rounded-xl transition-all duration-300 ${isDark ? "text-neon-cyan hover:bg-neon-cyan/10" : "text-amber-500 hover:bg-amber-50"}`}>
              {isDark ? <FiSun size={18} /> : <FiMoon size={18} />}
            </button>
            <NotificationBell />
            <Link to="/profile" className={`hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all ${isActive("/profile") ? (isDark ? "bg-neon-cyan/10" : "bg-cyan-50") : ""}`} style={{ background: isActive("/profile") ? undefined : (isDark ? "rgba(0,240,255,0.05)" : "rgba(0,0,0,0.03)") }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #00f0ff, #b44aff)" }}>
                <span className="text-white text-xs font-bold">{user?.name?.charAt(0)?.toUpperCase()}</span>
              </div>
              <span className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>{user?.name}</span>
            </Link>
            <button onClick={logout} className={`p-2.5 rounded-xl transition-all duration-200 ${isDark ? "text-slate-500 hover:text-neon-pink hover:bg-neon-pink/10" : "text-slate-400 hover:text-rose-500 hover:bg-rose-50"}`}>
              <FiLogOut size={17} />
            </button>
            {/* Mobile menu button */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className={`lg:hidden p-2.5 rounded-xl ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              {mobileOpen ? <FiX size={18} /> : <FiMenu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="lg:hidden pb-3 grid grid-cols-3 gap-1">
            {links.map(link => (
              <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)}
                className={`flex flex-col items-center gap-1 px-2 py-2 rounded-xl text-xs font-medium transition-all text-center ${isActive(link.to) ? (isDark ? "text-neon-cyan bg-neon-cyan/10" : "text-cyan-600 bg-cyan-50") : (isDark ? "text-slate-500" : "text-slate-400")}`}>
                {link.icon} {link.label}
              </Link>
            ))}
            <Link to="/profile" onClick={() => setMobileOpen(false)}
              className={`flex flex-col items-center gap-1 px-2 py-2 rounded-xl text-xs font-medium ${isActive("/profile") ? (isDark ? "text-neon-cyan bg-neon-cyan/10" : "text-cyan-600 bg-cyan-50") : (isDark ? "text-slate-500" : "text-slate-400")}`}>
              <FiUser size={17} /> Profile
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
