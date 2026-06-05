import { useState, useEffect } from "react";
import { Plus, Trash2, Pencil, RotateCcw, Users, AlertCircle } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import api from "../api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Skeleton } from "../components/ui/skeleton";
import { CircularProgress } from "../components/ui/circular-progress";
import { Progress } from "../components/ui/progress";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "../components/ui/dialog";

function getStatus(pct) {
  if (pct >= 100) return { label: "Over budget", variant: "destructive", color: "#ff2d8a", trackColor: "rgba(255,45,138,0.1)", barColor: "hsl(var(--destructive))" };
  if (pct >= 80) return { label: "Warning", variant: "warning", color: "#f59e0b", trackColor: "rgba(245,158,11,0.1)", barColor: "#f59e0b" };
  return { label: "On track", variant: "success", color: "#16a34a", trackColor: "rgba(22,163,74,0.1)", barColor: "#16a34a" };
}

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState("");
  const [rollover, setRollover] = useState(false);
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState("personal");
  const [hasFamily, setHasFamily] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    api.get("/family").then(({ data }) => { if (data) setHasFamily(true); }).catch(() => {});
    api.get("/categories").then(({ data }) => setCategories(data.filter((c) => c.type !== "income"))).catch(() => {});
  }, []);

  useEffect(() => { fetchBudgets(); }, [scope]);

  const fetchBudgets = async () => {
    try {
      const { data } = await api.get(`/budgets?scope=${scope}`);
      setBudgets(data);
    } catch { } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await api.put(`/budgets/${editId}`, { limit, rollover }); }
      else { await api.post("/budgets", { category, limit, rollover }); }
      setCategory(""); setLimit(""); setRollover(false); setEditId(null); setShowForm(false);
      fetchBudgets();
    } catch { }
  };

  const handleEdit = (b) => {
    setCategory(b.category); setLimit(b.baseLimit || b.limit); setRollover(b.rollover || false);
    setEditId(b._id); setShowForm(true);
  };

  const handleDelete = async (id) => {
    await api.delete(`/budgets/${id}`);
    fetchBudgets();
  };

  const totalBudget = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const overBudget = budgets.filter((b) => b.remaining < 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Monthly Budgets</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            ₹{totalSpent.toLocaleString("en-IN")} of ₹{totalBudget.toLocaleString("en-IN")} used
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasFamily && (
            <div className="flex rounded-lg border border-border p-1 bg-muted/50">
              {["personal", "family"].map((s) => (
                <button
                  key={s}
                  onClick={() => setScope(s)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    scope === s ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {s === "family" && <Users size={12} />} {s === "personal" ? "Mine" : "Family"}
                </button>
              ))}
            </div>
          )}
          <Button size="sm" onClick={() => { setShowForm(true); setEditId(null); setCategory(""); setLimit(""); setRollover(false); }} className="gap-1.5">
            <Plus size={14} /> Set Budget
          </Button>
        </div>
      </div>

      {/* Summary row */}
      {budgets.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Total Budgeted</p>
              <p className="text-xl font-bold text-foreground">₹{totalBudget.toLocaleString("en-IN")}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Total Spent</p>
              <p className="text-xl font-bold" style={{ color: isDark ? "#ff2d8a" : "#e11d48" }}>
                ₹{totalSpent.toLocaleString("en-IN")}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">Over Budget</p>
              <p className="text-xl font-bold" style={{ color: overBudget > 0 ? (isDark ? "#ff2d8a" : "#e11d48") : (isDark ? "#39ff14" : "#16a34a") }}>
                {overBudget} {overBudget === 1 ? "category" : "categories"}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Budget Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Card key={i}><CardContent className="p-5"><Skeleton className="h-32 w-full" /></CardContent></Card>)}
        </div>
      ) : budgets.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground text-sm">No budgets set. Create one to track your spending limits!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((b) => {
            const pct = Math.min((b.spent / b.limit) * 100, 100);
            const status = getStatus(pct);
            return (
              <Card key={b._id} className="overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md border-border/50">
                <CardContent className="p-5">
                  {/* Header row */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-foreground">{b.category}</h3>
                        {b.rollover && b.rolledOverAmount > 0 && (
                          <Badge variant="secondary" className="text-[10px] gap-1 h-4">
                            <RotateCcw size={8} /> +₹{b.rolledOverAmount.toLocaleString("en-IN")}
                          </Badge>
                        )}
                      </div>
                      {scope === "family" && b.userName && (
                        <div className="flex items-center gap-1.5 mt-1">
                          <div className="w-5 h-5 rounded flex items-center justify-center text-white text-[10px] font-bold"
                            style={{ background: "linear-gradient(135deg, #00d4e6, #b44aff)" }}>
                            {b.userName.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-xs text-muted-foreground">{b.userName}</span>
                        </div>
                      )}
                    </div>
                    {/* Circular Progress */}
                    <div className="relative flex-shrink-0 ml-3">
                      <CircularProgress
                        value={pct}
                        size={56}
                        circleStrokeWidth={6}
                        progressStrokeWidth={6}
                        showLabel
                        renderLabel={(v) => `${Math.round(v)}%`}
                        progressClassName={pct >= 100 ? "stroke-destructive" : pct >= 80 ? "stroke-warning" : "stroke-primary"}
                        labelClassName="text-[10px] font-bold text-foreground"
                      />
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5 mb-3">
                    <Progress
                      value={pct}
                      className="h-2"
                      indicatorClassName={
                        pct >= 100 ? "bg-destructive" : pct >= 80 ? "bg-warning" : "bg-success"
                      }
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>₹{b.spent.toLocaleString("en-IN")} spent</span>
                      <span>₹{b.limit.toLocaleString("en-IN")} limit</span>
                    </div>
                  </div>

                  {/* Status + actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {b.remaining < 0 && <AlertCircle size={12} style={{ color: status.color }} />}
                      <span className="text-xs font-bold" style={{ color: status.color }}>
                        {b.remaining >= 0
                          ? `₹${b.remaining.toLocaleString("en-IN")} remaining`
                          : `Over by ₹${Math.abs(b.remaining).toLocaleString("en-IN")}`}
                      </span>
                    </div>
                    <div className="flex gap-0.5">
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={() => handleEdit(b)}>
                        <Pencil size={13} />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(b._id)}>
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => { if (!open) { setShowForm(false); setEditId(null); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Budget" : "New Budget"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            {!editId && (
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Category</Label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="neon-select w-full" required>
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c.name} value={c.name}>{c.emoji} {c.name}</option>)}
                </select>
              </div>
            )}
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Monthly Limit (₹)</Label>
              <Input type="number" value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="5000" required className="h-10" />
            </div>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={rollover}
                onChange={(e) => setRollover(e.target.checked)}
                className="w-4 h-4 rounded accent-primary"
              />
              <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                <RotateCcw size={13} /> Rollover unspent balance to next month
              </span>
            </label>
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditId(null); }}>Cancel</Button>
              <Button type="submit">{editId ? "Update" : "Save Budget"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
