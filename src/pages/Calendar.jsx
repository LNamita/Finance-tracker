import { useState, useEffect } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import api from "../api";

export default function Calendar() {
  const [transactions, setTransactions] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    api.get("/transactions?limit=500").then(({ data }) => {
      setTransactions(data.transactions || []);
    }).finally(() => setLoading(false));
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const txByDay = {};
  transactions.forEach(t => {
    const d = new Date(t.date);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const key = d.getDate();
      if (!txByDay[key]) txByDay[key] = [];
      txByDay[key].push(t);
    }
  });

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const selectedTxns = selectedDay ? (txByDay[selectedDay] || []) : [];
  const dayIncome = selectedTxns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const dayExpense = selectedTxns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold" style={{ color: "var(--text-primary)" }}>Financial Calendar</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 glass-card p-5">
          {/* Month Nav */}
          <div className="flex items-center justify-between mb-5">
            <button onClick={prevMonth} className={`p-2 rounded-xl transition-colors ${isDark ? "hover:bg-white/5 text-slate-400" : "hover:bg-slate-100 text-slate-500"}`}><FiChevronLeft size={18} /></button>
            <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{monthNames[month]} {year}</h2>
            <button onClick={nextMonth} className={`p-2 rounded-xl transition-colors ${isDark ? "hover:bg-white/5 text-slate-400" : "hover:bg-slate-100 text-slate-500"}`}><FiChevronRight size={18} /></button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 mb-2">
            {dayNames.map(d => (
              <div key={d} className="text-center text-xs font-bold py-1" style={{ color: "var(--text-muted)" }}>{d}</div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayTxns = txByDay[day] || [];
              const hasIncome = dayTxns.some(t => t.type === "income");
              const hasExpense = dayTxns.some(t => t.type === "expense");
              const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
              const isSelected = selectedDay === day;

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(isSelected ? null : day)}
                  className="relative aspect-square flex flex-col items-center justify-center rounded-xl transition-all text-sm font-medium"
                  style={{
                    background: isSelected ? (isDark ? "rgba(0,240,255,0.12)" : "#ecfeff") : isToday ? (isDark ? "rgba(0,240,255,0.05)" : "#f0f9ff") : "transparent",
                    border: isSelected ? `1px solid ${isDark ? "#00f0ff" : "#06b6d4"}` : isToday ? `1px solid ${isDark ? "rgba(0,240,255,0.2)" : "#bae6fd"}` : "1px solid transparent",
                    color: isSelected ? (isDark ? "#00f0ff" : "#0891b2") : "var(--text-primary)",
                  }}
                >
                  <span className="text-sm">{day}</span>
                  {dayTxns.length > 0 && (
                    <div className="flex gap-0.5 mt-0.5">
                      {hasIncome && <span className="w-1.5 h-1.5 rounded-full" style={{ background: isDark ? "#39ff14" : "#16a34a" }} />}
                      {hasExpense && <span className="w-1.5 h-1.5 rounded-full" style={{ background: isDark ? "#ff2d8a" : "#e11d48" }} />}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex gap-4 mt-4 justify-center">
            <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: isDark ? "#39ff14" : "#16a34a" }} />Income
            </div>
            <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: isDark ? "#ff2d8a" : "#e11d48" }} />Expense
            </div>
          </div>
        </div>

        {/* Day Detail */}
        <div className="glass-card p-5">
          {selectedDay ? (
            <>
              <h3 className="font-bold mb-1" style={{ color: "var(--text-primary)" }}>{monthNames[month]} {selectedDay}, {year}</h3>
              <div className="flex gap-3 mb-4">
                {dayIncome > 0 && <span className="text-xs font-semibold px-2 py-1 rounded-lg" style={{ background: isDark ? "rgba(57,255,20,0.1)" : "#f0fdf4", color: isDark ? "#39ff14" : "#16a34a" }}>+₹{dayIncome.toLocaleString("en-IN")}</span>}
                {dayExpense > 0 && <span className="text-xs font-semibold px-2 py-1 rounded-lg" style={{ background: isDark ? "rgba(255,45,138,0.1)" : "#fff1f2", color: isDark ? "#ff2d8a" : "#e11d48" }}>-₹{dayExpense.toLocaleString("en-IN")}</span>}
              </div>
              {selectedTxns.length === 0 ? (
                <p className="text-sm text-center py-8" style={{ color: "var(--text-muted)" }}>No transactions on this day</p>
              ) : (
                <div className="space-y-2.5">
                  {selectedTxns.map(t => (
                    <div key={t._id} className="flex items-start justify-between p-3 rounded-xl" style={{ background: isDark ? "rgba(255,255,255,0.03)" : "#f8fafc" }}>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{t.description}</p>
                        <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{t.category}</p>
                      </div>
                      <span className="text-sm font-bold" style={{ color: t.type === "income" ? (isDark ? "#39ff14" : "#16a34a") : (isDark ? "#ff2d8a" : "#e11d48") }}>
                        {t.type === "income" ? "+" : "-"}₹{t.amount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-10">
              <p className="text-3xl mb-3">📅</p>
              <p className="font-semibold" style={{ color: "var(--text-primary)" }}>Select a day</p>
              <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Click on any date to see that day's transactions.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
