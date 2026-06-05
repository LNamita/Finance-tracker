import { useState, useEffect } from "react";
import { FiPlus, FiTrash2, FiEdit2, FiTrendingUp, FiTrendingDown } from "react-icons/fi";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useTheme } from "../context/ThemeContext";
import api from "../api";

const ASSET_CATEGORIES = ["Savings Account", "Fixed Deposit", "Stocks", "Mutual Funds", "Real Estate", "Gold", "Crypto", "Other Assets"];
const LIABILITY_CATEGORIES = ["Home Loan", "Car Loan", "Personal Loan", "Credit Card", "Education Loan", "Other Liability"];
const COLORS = ["#00f0ff", "#39ff14", "#b44aff", "#f59e0b", "#06b6d4", "#ec4899", "#6366f1", "#84cc16"];

export default function NetWorth() {
  const [data, setData] = useState({ entries: [], totalAssets: 0, totalLiabilities: 0, netWorth: 0 });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [activeTab, setActiveTab] = useState("asset");
  const [form, setForm] = useState({ name: "", type: "asset", category: "Savings Account", amount: "", notes: "" });
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const { data } = await api.get("/networth");
      setData(data);
    } catch { } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/networth/${editId}`, form);
      } else {
        await api.post("/networth", form);
      }
      setForm({ name: "", type: "asset", category: "Savings Account", amount: "", notes: "" });
      setEditId(null); setShowForm(false); fetchData();
    } catch { }
  };

  const handleEdit = (entry) => {
    setForm({ name: entry.name, type: entry.type, category: entry.category, amount: entry.amount, notes: entry.notes || "" });
    setEditId(entry._id); setShowForm(true); setActiveTab(entry.type);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this entry?")) return;
    await api.delete(`/networth/${id}`);
    fetchData();
  };

  const assets = data.entries.filter(e => e.type === "asset");
  const liabilities = data.entries.filter(e => e.type === "liability");
  const pieData = assets.map((e, i) => ({ name: e.name, value: e.amount }));

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold" style={{ color: "var(--text-primary)" }}>Net Worth</h1>
        <button onClick={() => { setShowForm(!showForm); setEditId(null); }} className="neon-btn flex items-center gap-1.5">
          <FiPlus size={16} /> <span className="relative z-10">Add Entry</span>
        </button>
      </div>

      {/* Net Worth Banner */}
      <div className="p-6 rounded-2xl text-white relative overflow-hidden" style={{ background: data.netWorth >= 0 ? "linear-gradient(135deg, #00d4e6, #39ff14)" : "linear-gradient(135deg, #ff2d8a, #b44aff)" }}>
        <div className="text-center">
          <p className="text-white/70 text-sm font-medium mb-1">Your Net Worth</p>
          <p className="text-4xl font-extrabold">{data.netWorth < 0 ? "-" : ""}₹{Math.abs(data.netWorth).toLocaleString("en-IN")}</p>
        </div>
        <div className="flex justify-around mt-5">
          <div className="text-center">
            <p className="text-white/60 text-xs">Total Assets</p>
            <p className="text-xl font-bold">₹{data.totalAssets.toLocaleString("en-IN")}</p>
          </div>
          <div className="w-px bg-white/20" />
          <div className="text-center">
            <p className="text-white/60 text-xs">Total Liabilities</p>
            <p className="text-xl font-bold">₹{data.totalLiabilities.toLocaleString("en-IN")}</p>
          </div>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4" style={{ color: "var(--text-primary)" }}>{editId ? "Edit Entry" : "Add Entry"}</h3>
          <div className="flex gap-2 mb-4">
            {["asset", "liability"].map(t => (
              <button key={t} onClick={() => { setActiveTab(t); setForm(f => ({ ...f, type: t, category: t === "asset" ? "Savings Account" : "Home Loan" })); }}
                className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${activeTab === t ? (t === "asset" ? (isDark ? "bg-green-500/20 text-green-400" : "bg-green-100 text-green-700") : (isDark ? "bg-rose-500/20 text-rose-400" : "bg-rose-100 text-rose-700")) : "text-slate-500"}`}>
                {t === "asset" ? "Asset" : "Liability"}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="text" placeholder="Name (e.g. SBI Savings)" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="neon-input" required />
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="neon-select">
              {(form.type === "asset" ? ASSET_CATEGORIES : LIABILITY_CATEGORIES).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="number" placeholder="Amount (₹)" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="neon-input" required />
            <input type="text" placeholder="Notes (optional)" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="neon-input" />
            <div className="flex gap-2 sm:col-span-2">
              <button type="submit" className="neon-btn"><span className="relative z-10">{editId ? "Update" : "Add"}</span></button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); }} className="px-4 py-2.5 rounded-xl text-sm font-medium border" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assets */}
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-3.5 flex items-center gap-2" style={{ borderBottom: "1px solid var(--border)", background: isDark ? "rgba(57,255,20,0.03)" : "#f0fdf4" }}>
            <FiTrendingUp style={{ color: isDark ? "#39ff14" : "#16a34a" }} />
            <span className="font-bold" style={{ color: isDark ? "#39ff14" : "#16a34a" }}>Assets</span>
            <span className="ml-auto text-sm font-semibold" style={{ color: isDark ? "#39ff14" : "#16a34a" }}>₹{data.totalAssets.toLocaleString("en-IN")}</span>
          </div>
          {assets.length === 0 ? <p className="text-center py-8 text-sm" style={{ color: "var(--text-muted)" }}>No assets added yet</p> : assets.map(e => (
            <div key={e._id} className="px-5 py-3.5 flex items-center justify-between" style={{ borderBottom: "1px solid var(--border)" }}>
              <div>
                <p className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>{e.name}</p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>{e.category}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm" style={{ color: isDark ? "#39ff14" : "#16a34a" }}>₹{e.amount.toLocaleString("en-IN")}</span>
                <button onClick={() => handleEdit(e)} className={`${isDark ? "text-slate-600 hover:text-neon-cyan" : "text-slate-300 hover:text-cyan-600"}`}><FiEdit2 size={14} /></button>
                <button onClick={() => handleDelete(e._id)} className={`${isDark ? "text-slate-600 hover:text-neon-pink" : "text-slate-300 hover:text-rose-500"}`}><FiTrash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>

        {/* Liabilities */}
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-3.5 flex items-center gap-2" style={{ borderBottom: "1px solid var(--border)", background: isDark ? "rgba(255,45,138,0.03)" : "#fff1f2" }}>
            <FiTrendingDown style={{ color: isDark ? "#ff2d8a" : "#e11d48" }} />
            <span className="font-bold" style={{ color: isDark ? "#ff2d8a" : "#e11d48" }}>Liabilities</span>
            <span className="ml-auto text-sm font-semibold" style={{ color: isDark ? "#ff2d8a" : "#e11d48" }}>₹{data.totalLiabilities.toLocaleString("en-IN")}</span>
          </div>
          {liabilities.length === 0 ? <p className="text-center py-8 text-sm" style={{ color: "var(--text-muted)" }}>No liabilities added yet</p> : liabilities.map(e => (
            <div key={e._id} className="px-5 py-3.5 flex items-center justify-between" style={{ borderBottom: "1px solid var(--border)" }}>
              <div>
                <p className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>{e.name}</p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>{e.category}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm" style={{ color: isDark ? "#ff2d8a" : "#e11d48" }}>₹{e.amount.toLocaleString("en-IN")}</span>
                <button onClick={() => handleEdit(e)} className={`${isDark ? "text-slate-600 hover:text-neon-cyan" : "text-slate-300 hover:text-cyan-600"}`}><FiEdit2 size={14} /></button>
                <button onClick={() => handleDelete(e._id)} className={`${isDark ? "text-slate-600 hover:text-neon-pink" : "text-slate-300 hover:text-rose-500"}`}><FiTrash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Asset breakdown pie */}
      {assets.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4" style={{ color: "var(--text-primary)" }}>Asset Breakdown</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" paddingAngle={2} stroke={isDark ? "#0f1729" : "#ffffff"} strokeWidth={2}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={v => `₹${v.toLocaleString("en-IN")}`} contentStyle={{ borderRadius: "12px", background: isDark ? "#0f1729" : "#fff", border: isDark ? "1px solid rgba(0,240,255,0.1)" : "1px solid #e2e8f0", color: isDark ? "#e2e8f0" : "#0f172a" }} />
              <Legend wrapperStyle={{ fontSize: "12px", color: isDark ? "#94a3b8" : "#64748b" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
