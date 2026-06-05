import { useState, useEffect, useRef } from "react";
import { FiBell, FiX, FiCheck } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import api from "../api";

const TYPE_COLORS = {
  budget_alert: "#ff2d8a",
  goal_reached: "#39ff14",
  goal_progress: "#00f0ff",
  recurring: "#b44aff",
  split: "#f59e0b",
  info: "#94a3b8",
};

const TYPE_EMOJI = {
  budget_alert: "⚠️",
  goal_reached: "🎉",
  goal_progress: "📈",
  recurring: "🔄",
  split: "🤝",
  info: "ℹ️",
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ notifications: [], unreadCount: 0 });
  const ref = useRef(null);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get("/notifications");
      setData(data);
    } catch { }
  };

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    fetchNotifications();
  };

  const markAllRead = async () => {
    await api.put("/notifications/read-all");
    fetchNotifications();
  };

  const deleteNotif = async (e, id) => {
    e.stopPropagation();
    await api.delete(`/notifications/${id}`);
    fetchNotifications();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`relative p-2.5 rounded-xl transition-all duration-200 ${isDark ? "text-slate-400 hover:text-neon-cyan hover:bg-neon-cyan/10" : "text-slate-500 hover:text-cyan-600 hover:bg-cyan-50"}`}
        title="Notifications"
      >
        <FiBell size={18} />
        {data.unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center text-white text-[10px] font-bold"
            style={{ background: "linear-gradient(135deg, #ff2d8a, #b44aff)" }}>
            {data.unreadCount > 9 ? "9+" : data.unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-12 w-80 rounded-2xl shadow-2xl overflow-hidden z-50"
          style={{
            background: isDark ? "#0f1729" : "#ffffff",
            border: isDark ? "1px solid rgba(0,240,255,0.1)" : "1px solid #e2e8f0",
            boxShadow: isDark ? "0 0 40px rgba(0,0,0,0.5)" : "0 20px 60px rgba(0,0,0,0.15)",
          }}
        >
          <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
            <span className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>Notifications</span>
            {data.unreadCount > 0 && (
              <button onClick={markAllRead} className="text-xs font-semibold flex items-center gap-1" style={{ color: isDark ? "#00f0ff" : "#0891b2" }}>
                <FiCheck size={11} /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {data.notifications.length === 0 ? (
              <div className="text-center py-10">
                <span className="text-3xl">🔔</span>
                <p className="text-sm mt-2" style={{ color: "var(--text-muted)" }}>No notifications yet</p>
              </div>
            ) : (
              data.notifications.map(n => (
                <div
                  key={n._id}
                  onClick={() => !n.read && markRead(n._id)}
                  className="px-4 py-3 flex gap-3 cursor-pointer transition-colors group"
                  style={{
                    borderBottom: "1px solid var(--border)",
                    background: n.read ? "transparent" : (isDark ? "rgba(0,240,255,0.02)" : "#f0f9ff"),
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = isDark ? "rgba(0,240,255,0.03)" : "#f8fafc"}
                  onMouseLeave={e => e.currentTarget.style.background = n.read ? "transparent" : (isDark ? "rgba(0,240,255,0.02)" : "#f0f9ff")}
                >
                  <span className="text-lg mt-0.5 flex-shrink-0">{TYPE_EMOJI[n.type] || "ℹ️"}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold leading-snug" style={{ color: "var(--text-primary)" }}>{n.title}</p>
                      <button onClick={e => deleteNotif(e, n._id)} className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "var(--text-muted)" }}>
                        <FiX size={13} />
                      </button>
                    </div>
                    <p className="text-xs mt-0.5 leading-snug" style={{ color: "var(--text-muted)" }}>{n.message}</p>
                    <p className="text-xs mt-1" style={{ color: TYPE_COLORS[n.type] || "#94a3b8" }}>
                      {new Date(n.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  {!n.read && <span className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5" style={{ background: "#00f0ff" }} />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
