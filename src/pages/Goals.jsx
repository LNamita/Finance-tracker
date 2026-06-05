import { useState, useEffect } from "react";
import { FiPlus, FiTrash2, FiEdit2, FiTarget, FiCheck } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import api from "../api";

const EMOJIS = ["🎯", "🏠", "✈️", "🚗", "💍", "📱", "🎓", "💰", "🏖️", "🎸"];
const COLORS = ["#00f0ff", "#b44aff", "#ff2d8a", "#39ff14", "#f59e0b", "#06b6d4", "#ec4899", "#6366f1"];

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [contributeId, setContributeId] = useState(null);
  const [contributeAmt, setContributeAmt] = useState("");
  const [form, setForm] = useState({ name: "", targetAmount: "", deadline: "", color: COLORS[0], emoji: "🎯" });
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => { fetchGoals(); }, []);

  const fetchGoals = async () => {
    try {
      const { data } = await api.get("/goals");
      setGoals(data);
    } catch { } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/goals/${editId}`, form);
      } else {
        await api.post("/goals", form);
      }
      setForm({ name: "", targetAmount: "", deadline: "", color: COLORS[0], emoji: "🎯" });
      setEditId(null); setShowForm(false);
      fetchGoals();
    } catch { }
  };

  const handleEdit = (g) => {
    setForm({ name: g.name, targetAmount: g.targetAmount, deadline: g.deadline ? new Date(g.deadline).toISOString().split("T")[0] : "", color: g.color, emoji: g.emoji });
    setEditId(g._id); setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this goal?")) return;
    await api.delete(`/goals/${id}`);
    fetchGoals();
  };

  const handleContribute = async (id) => {
    if (!contributeAmt || parseFloat(contributeAmt) <= 0) return;
    await api.put(`/goals/${id}/contribute`, { amount: parseFloat(contributeAmt) });
    setContributeId(null); setContributeAmt(""); fetchGoals();
  };

  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = goals.reduce((s, g) => s + g.currentAmount, 0);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold" style={{ color: "var(--text-primary)" }}>Savings Goals</h1>
        <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ name: "", targetAmount: "", deadline: "", color: COLORS[0], emoji: "🎯" }); }} className="neon-btn flex items-center gap-1.5">
          <FiPlus size={16} /> <span className="relative z-10">New Goal</span>
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Goals", value: goals.length, suffix: "" },
          { label: "Total Saved", value: `₹${totalSaved.toLocaleString("en-IN")}`, suffix: "" },
          { label: "Total Target", value: `₹${totalTarget.toLocaleString("en-IN")}`, suffix: "" },
        ].map(s => (
          <div key={s.label} className="glass-card p-5">
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>{s.label}</p>
            <p className="text-2xl font-extrabold mt-1" style={{ color: "var(--text-primary)" }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4" style={{ color: "var(--text-primary)" }}>{editId ? "Edit Goal" : "New Goal"}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" placeholder="Goal name (e.g. Vacation, New Phone)" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="neon-input" required />
              <input type="number" placeholder="Target amount (₹)" value={form.targetAmount} onChange={e => setForm({ ...form, targetAmount: e.target.value })} className="neon-input" required />
              <input type="date" placeholder="Deadline (optional)" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} className="neon-input" />
              <div className="space-y-2">
                <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>Pick emoji & color</p>
                <div className="flex gap-2 flex-wrap">
                  {EMOJIS.map(em => (
                    <button key={em} type="button" onClick={() => setForm({ ...form, emoji: em })}
                      className={`text-xl p-1.5 rounded-lg transition-all ${form.emoji === em ? "ring-2 ring-neon-cyan scale-110" : "opacity-60 hover:opacity-100"}`}>
                      {em}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 mt-1">
                  {COLORS.map(c => (
                    <button key={c} type="button" onClick={() => setForm({ ...form, color: c })}
                      className={`w-7 h-7 rounded-full transition-all ${form.color === c ? "ring-2 ring-offset-1 ring-white scale-110" : ""}`}
                      style={{ background: c }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="neon-btn"><span className="relative z-10">{editId ? "Update" : "Create Goal"}</span></button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); }} className="px-4 py-2.5 rounded-xl text-sm font-medium border" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <div className="text-5xl mb-4">🎯</div>
          <p className="font-semibold" style={{ color: "var(--text-primary)" }}>No goals yet</p>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Create your first savings goal to start tracking progress.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {goals.map(g => {
            const pct = Math.min((g.currentAmount / g.targetAmount) * 100, 100);
            const done = g.currentAmount >= g.targetAmount;
            return (
              <div key={g._id} className="glass-card p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl" style={{ background: `${g.color}20`, boxShadow: isDark ? `0 0 15px ${g.color}30` : "none" }}>{g.emoji}</div>
                    <div>
                      <p className="font-bold" style={{ color: "var(--text-primary)" }}>{g.name}</p>
                      {g.deadline && <p className="text-xs" style={{ color: "var(--text-muted)" }}>Due {new Date(g.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => handleEdit(g)} className={`p-1.5 rounded-lg transition-colors ${isDark ? "text-slate-600 hover:text-neon-cyan" : "text-slate-300 hover:text-cyan-600"}`}><FiEdit2 size={14} /></button>
                    <button onClick={() => handleDelete(g._id)} className={`p-1.5 rounded-lg transition-colors ${isDark ? "text-slate-600 hover:text-neon-pink" : "text-slate-300 hover:text-rose-500"}`}><FiTrash2 size={14} /></button>
                  </div>
                </div>

                {/* Progress */}
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span style={{ color: "var(--text-muted)" }}>₹{g.currentAmount.toLocaleString("en-IN")}</span>
                    <span style={{ color: "var(--text-muted)" }}>₹{g.targetAmount.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="h-2.5 rounded-full overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.06)" : "#e2e8f0" }}>
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: done ? "#39ff14" : g.color, boxShadow: isDark ? `0 0 8px ${g.color}60` : "none" }} />
                  </div>
                  <div className="flex justify-between items-center mt-1.5">
                    <span className="text-xs font-semibold" style={{ color: g.color }}>{Math.round(pct)}%</span>
                    {done && <span className="text-xs font-bold flex items-center gap-1" style={{ color: "#39ff14" }}><FiCheck size={11} /> Completed!</span>}
                  </div>
                </div>

                {/* Contribute */}
                {!done && (
                  contributeId === g._id ? (
                    <div className="flex gap-2">
                      <input type="number" placeholder="Amount (₹)" value={contributeAmt} onChange={e => setContributeAmt(e.target.value)} className="neon-input flex-1 text-sm py-2" autoFocus />
                      <button onClick={() => handleContribute(g._id)} className="px-3 py-2 rounded-xl text-sm font-bold text-white" style={{ background: g.color }}>Add</button>
                      <button onClick={() => { setContributeId(null); setContributeAmt(""); }} className="px-3 py-2 rounded-xl text-sm border" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>✕</button>
                    </div>
                  ) : (
                    <button onClick={() => setContributeId(g._id)} className="w-full py-2 rounded-xl text-sm font-semibold transition-all" style={{ background: `${g.color}15`, color: g.color, border: `1px solid ${g.color}30` }}>
                      + Add Funds
                    </button>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
