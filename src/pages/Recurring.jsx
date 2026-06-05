import { useState, useEffect } from "react";
import { FiPlus, FiTrash2, FiEdit2, FiRepeat, FiToggleLeft, FiToggleRight } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import api from "../api";

const FREQUENCIES = ["daily", "weekly", "monthly", "yearly"];

export default function Recurring() {
  const [recurring, setRecurring] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ type: "expense", amount: "", category: "", description: "", frequency: "monthly", startDate: new Date().toISOString().split("T")[0], endDate: "" });
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    Promise.all([
      api.get("/recurring").then(({ data }) => setRecurring(data)),
      api.get("/categories").then(({ data }) => setCategories(data)),
    ]).finally(() => setLoading(false));
  }, []);

  const fetchRecurring = async () => {
    const { data } = await api.get("/recurring");
    setRecurring(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/recurring/${editId}`, form);
      } else {
        await api.post("/recurring", form);
      }
      setForm({ type: "expense", amount: "", category: "", description: "", frequency: "monthly", startDate: new Date().toISOString().split("T")[0], endDate: "" });
      setEditId(null); setShowForm(false); fetchRecurring();
    } catch { }
  };

  const handleEdit = (r) => {
    setForm({ type: r.type, amount: r.amount, category: r.category, description: r.description, frequency: r.frequency, startDate: new Date(r.startDate).toISOString().split("T")[0], endDate: r.endDate ? new Date(r.endDate).toISOString().split("T")[0] : "" });
    setEditId(r._id); setShowForm(true);
  };

  const toggleActive = async (r) => {
    await api.put(`/recurring/${r._id}`, { ...r, active: !r.active });
    fetchRecurring();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this recurring transaction?")) return;
    await api.delete(`/recurring/${id}`);
    fetchRecurring();
  };

  const freqLabel = { daily: "Daily", weekly: "Weekly", monthly: "Monthly", yearly: "Yearly" };
  const freqBadge = { daily: "#ff2d8a", weekly: "#f59e0b", monthly: "#00f0ff", yearly: "#b44aff" };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold" style={{ color: "var(--text-primary)" }}>Recurring Transactions</h1>
        <button onClick={() => { setShowForm(!showForm); setEditId(null); }} className="neon-btn flex items-center gap-1.5">
          <FiPlus size={16} /> <span className="relative z-10">Add Recurring</span>
        </button>
      </div>

      {showForm && (
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4" style={{ color: "var(--text-primary)" }}>{editId ? "Edit Recurring" : "New Recurring Transaction"}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="neon-select">
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <input type="number" placeholder="Amount (₹)" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="neon-input" required />
            <input type="text" placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="neon-input" required />
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="neon-select" required>
              <option value="">Select Category</option>
              {categories.map(c => <option key={c.name} value={c.name}>{c.emoji} {c.name}</option>)}
            </select>
            <select value={form.frequency} onChange={e => setForm({ ...form, frequency: e.target.value })} className="neon-select">
              {FREQUENCIES.map(f => <option key={f} value={f}>{freqLabel[f]}</option>)}
            </select>
            <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} className="neon-input" />
            <input type="date" placeholder="End date (optional)" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} className="neon-input" />
            <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
              <button type="submit" className="neon-btn flex-1"><span className="relative z-10">{editId ? "Update" : "Create"}</span></button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); }} className="px-4 py-2.5 rounded-xl text-sm font-medium border" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {recurring.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <FiRepeat size={40} className="mx-auto mb-4 opacity-30" style={{ color: "var(--text-muted)" }} />
          <p className="font-semibold" style={{ color: "var(--text-primary)" }}>No recurring transactions</p>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Set up salary, rent, subscriptions to auto-record daily/weekly/monthly.</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ background: isDark ? "rgba(0,240,255,0.02)" : "#f8fafc" }}>
                  {["Description", "Amount", "Category", "Frequency", "Next Due", "Status", ""].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recurring.map(r => (
                  <tr key={r._id} style={{ borderBottom: "1px solid var(--border)", opacity: r.active ? 1 : 0.5 }}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>{r.description}</p>
                      <p className="text-xs" style={{ color: r.type === "income" ? (isDark ? "#39ff14" : "#16a34a") : (isDark ? "#ff2d8a" : "#e11d48") }}>{r.type}</p>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-sm" style={{ color: r.type === "income" ? (isDark ? "#39ff14" : "#16a34a") : (isDark ? "#ff2d8a" : "#e11d48") }}>
                      {r.type === "income" ? "+" : "-"}₹{r.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs px-2.5 py-1 rounded-full font-semibold" style={{ background: isDark ? "rgba(0,240,255,0.08)" : "#f1f5f9", color: isDark ? "#00f0ff" : "#475569" }}>{r.category}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs px-2.5 py-1 rounded-full font-bold capitalize" style={{ background: `${freqBadge[r.frequency]}15`, color: freqBadge[r.frequency] }}>{r.frequency}</span>
                    </td>
                    <td className="px-5 py-3.5 text-sm" style={{ color: "var(--text-muted)" }}>
                      {new Date(r.nextDueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => toggleActive(r)} className="flex items-center gap-1 text-xs font-semibold">
                        {r.active
                          ? <><FiToggleRight size={18} style={{ color: isDark ? "#39ff14" : "#16a34a" }} /> <span style={{ color: isDark ? "#39ff14" : "#16a34a" }}>Active</span></>
                          : <><FiToggleLeft size={18} style={{ color: "var(--text-muted)" }} /> <span style={{ color: "var(--text-muted)" }}>Paused</span></>}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button onClick={() => handleEdit(r)} className={`mr-2 ${isDark ? "text-slate-600 hover:text-neon-cyan" : "text-slate-300 hover:text-cyan-600"}`}><FiEdit2 size={14} /></button>
                      <button onClick={() => handleDelete(r._id)} className={`${isDark ? "text-slate-600 hover:text-neon-pink" : "text-slate-300 hover:text-rose-500"}`}><FiTrash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
