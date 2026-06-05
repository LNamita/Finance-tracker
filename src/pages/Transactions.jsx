import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, Pencil, Filter, X, Download, Paperclip, Users, Search } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import api from "../api";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Skeleton } from "../components/ui/skeleton";
import { Separator } from "../components/ui/separator";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "../components/ui/dialog";

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [form, setForm] = useState({
    type: "expense", amount: "", category: "", description: "",
    date: new Date().toISOString().split("T")[0], tags: "",
  });
  const [editId, setEditId] = useState(null);
  const [categorizing, setCategorizing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [scope, setScope] = useState("personal");
  const [filterType, setFilterType] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterMember, setFilterMember] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");
  const [searchText, setSearchText] = useState("");
  const [hasFamily, setHasFamily] = useState(false);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [uploadingId, setUploadingId] = useState(null);
  const [exportLoading, setExportLoading] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    api.get("/family").then(({ data }) => { if (data) { setHasFamily(true); setFamilyMembers(data.members); } }).catch(() => {});
    api.get("/categories").then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  useEffect(() => { setPage(1); setTransactions([]); }, [scope, filterMember]);
  useEffect(() => { fetchTransactions(page === 1); }, [scope, filterMember, page]);

  const fetchTransactions = async (reset = false) => {
    reset ? setLoading(true) : setLoadingMore(true);
    try {
      let url = `/transactions?scope=${scope}&page=${page}&limit=20`;
      if (filterMember) url += `&memberId=${filterMember}`;
      const { data } = await api.get(url);
      setTransactions((prev) => reset ? (data.transactions || []) : [...prev, ...(data.transactions || [])]);
      setTotal(data.total || 0);
      setTotalPages(data.pages || 1);
    } catch { } finally { setLoading(false); setLoadingMore(false); }
  };

  const handleDescriptionChange = async (e) => {
    const description = e.target.value;
    setForm({ ...form, description });
    if (description.length > 3 && !form.category) {
      setCategorizing(true);
      try {
        const { data } = await api.post("/ai/categorize", { description });
        setForm((prev) => ({ ...prev, category: data.category }));
      } catch { } finally { setCategorizing(false); }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await api.put(`/transactions/${editId}`, form); }
      else { await api.post("/transactions", form); }
      setForm({ type: "expense", amount: "", category: "", description: "", date: new Date().toISOString().split("T")[0], tags: "" });
      setEditId(null); setShowForm(false); setPage(1); setTransactions([]);
      fetchTransactions(true);
    } catch { }
  };

  const handleEdit = (t) => {
    setForm({ type: t.type, amount: t.amount, category: t.category, description: t.description, date: new Date(t.date).toISOString().split("T")[0], tags: (t.tags || []).join(", ") });
    setEditId(t._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this transaction?")) return;
    await api.delete(`/transactions/${id}`);
    setPage(1); setTransactions([]); fetchTransactions(true);
  };

  const handleReceiptUpload = async (e, txId) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingId(txId);
    try {
      const formData = new FormData();
      formData.append("receipt", file);
      const { data } = await api.post(`/transactions/${txId}/attachment`, formData, { headers: { "Content-Type": "multipart/form-data" } });
      setTransactions((prev) => prev.map((t) => t._id === txId ? data : t));
    } catch { alert("Failed to upload receipt"); } finally { setUploadingId(null); }
  };

  const handleExport = async (format) => {
    setExportLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterDateFrom) params.set("from", filterDateFrom);
      if (filterDateTo) params.set("to", filterDateTo);
      if (filterType) params.set("type", filterType);
      if (filterCategory) params.set("category", filterCategory);
      const resp = await api.get(`/export/${format}?${params}`, { responseType: "blob" });
      const url = URL.createObjectURL(resp.data);
      const a = document.createElement("a");
      a.href = url; a.download = `transactions.${format}`; a.click();
      URL.revokeObjectURL(url);
    } catch { alert("Export failed"); } finally { setExportLoading(false); }
  };

  const clearFilters = () => { setFilterType(""); setFilterCategory(""); setFilterMember(""); setFilterDateFrom(""); setFilterDateTo(""); setSearchText(""); };

  const filtered = transactions.filter((t) => {
    if (filterType && t.type !== filterType) return false;
    if (filterCategory && t.category !== filterCategory) return false;
    if (searchText && !t.description.toLowerCase().includes(searchText.toLowerCase())) return false;
    if (filterDateFrom && new Date(t.date) < new Date(filterDateFrom)) return false;
    if (filterDateTo && new Date(t.date) > new Date(filterDateTo + "T23:59:59")) return false;
    return true;
  });

  const activeFilterCount = [filterType, filterCategory, filterMember, filterDateFrom, filterDateTo, searchText].filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Transactions</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{total} total transactions</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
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
          <Button variant="outline" size="sm" onClick={() => handleExport("csv")} disabled={exportLoading} className="gap-1.5">
            <Download size={13} /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport("pdf")} disabled={exportLoading} className="gap-1.5">
            <Download size={13} /> PDF
          </Button>
          <Button
            variant={showFilters || activeFilterCount > 0 ? "secondary" : "outline"}
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="gap-1.5"
          >
            <Filter size={13} />
            Filters
            {activeFilterCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                {activeFilterCount}
              </span>
            )}
          </Button>
          <Button
            size="sm"
            onClick={() => { setShowForm(true); setEditId(null); setForm({ type: "expense", amount: "", category: "", description: "", date: new Date().toISOString().split("T")[0], tags: "" }); }}
            className="gap-1.5"
          >
            <Plus size={14} /> Add
          </Button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-semibold text-foreground">Filter Transactions</span>
              {activeFilterCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 h-7 text-destructive hover:text-destructive">
                  <X size={12} /> Clear all
                </Button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search..." value={searchText} onChange={(e) => setSearchText(e.target.value)} className="pl-8 h-9 text-sm" />
              </div>
              <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="neon-select h-9">
                <option value="">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="neon-select h-9">
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
              {scope === "family" && (
                <select value={filterMember} onChange={(e) => setFilterMember(e.target.value)} className="neon-select h-9">
                  <option value="">All Members</option>
                  {familyMembers.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
                </select>
              )}
              <Input type="date" value={filterDateFrom} onChange={(e) => setFilterDateFrom(e.target.value)} className="h-9 text-sm" />
              <Input type="date" value={filterDateTo} onChange={(e) => setFilterDateTo(e.target.value)} className="h-9 text-sm" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Transactions Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <CardContent className="p-6 space-y-3">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
          </CardContent>
        ) : filtered.length === 0 ? (
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground text-sm">
              {transactions.length === 0 ? "No transactions yet. Add your first one!" : "No transactions match your filters."}
            </p>
          </CardContent>
        ) : (
          <>
            <div className="px-5 py-3 flex items-center justify-between border-b border-border/60">
              <span className="text-xs text-muted-foreground">{filtered.length} shown of {total} total</span>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-b border-border/60">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">Date</TableHead>
                  {scope === "family" && <TableHead className="text-xs font-semibold uppercase tracking-wider">Member</TableHead>}
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">Description</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">Category</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Amount</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-center">Receipt</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((t) => (
                  <TableRow key={t._id} className="border-b border-border/40 hover:bg-muted/30 transition-colors">
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(t.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </TableCell>
                    {scope === "family" && (
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-md flex items-center justify-center text-white text-xs font-bold"
                            style={{ background: "linear-gradient(135deg, #00d4e6, #b44aff)" }}>
                            {(t.user?.name || "?").charAt(0).toUpperCase()}
                          </div>
                          <span className="text-xs text-muted-foreground">{t.user?.name || "Unknown"}</span>
                        </div>
                      </TableCell>
                    )}
                    <TableCell>
                      <p className="text-sm font-medium text-foreground">{t.description}</p>
                      {t.tags?.length > 0 && (
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {t.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-[10px] h-4 px-1.5">#{tag}</Badge>
                          ))}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs font-medium">{t.category}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-bold text-sm whitespace-nowrap"
                      style={{ color: t.type === "income" ? (isDark ? "#39ff14" : "#16a34a") : (isDark ? "#ff2d8a" : "#e11d48") }}>
                      {t.type === "income" ? "+" : "-"}₹{t.amount.toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="text-center">
                      {t.attachment ? (
                        <a href={`${SERVER_URL}${t.attachment}`} target="_blank" rel="noreferrer"
                          className="text-xs font-semibold text-primary hover:underline">View</a>
                      ) : (
                        <label className={`cursor-pointer ${uploadingId === t._id ? "opacity-50 pointer-events-none" : ""}`}>
                          <Paperclip size={13} className="mx-auto text-muted-foreground hover:text-foreground transition-colors" />
                          <input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => handleReceiptUpload(e, t._id)} disabled={uploadingId === t._id} />
                        </label>
                      )}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={() => handleEdit(t)}>
                        <Pencil size={13} />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(t._id)}>
                        <Trash2 size={13} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {page < totalPages && (
              <div className="px-5 py-4 text-center border-t border-border/60">
                <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={loadingMore}>
                  {loadingMore ? "Loading..." : `Load more (${total - transactions.length} remaining)`}
                </Button>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => { if (!open) { setShowForm(false); setEditId(null); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Transaction" : "Add Transaction"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Type</Label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="neon-select w-full">
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Amount (₹)</Label>
                <Input type="number" placeholder="0.00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required className="h-10" />
              </div>
            </div>
            <div className="relative">
              <Label className="text-xs font-medium mb-1.5 block">Description</Label>
              <Input
                placeholder="Description (AI auto-categorizes)"
                value={form.description}
                onChange={handleDescriptionChange}
                required
                className="h-10"
              />
              {categorizing && (
                <span className="absolute right-3 top-8 text-xs text-primary animate-pulse">AI thinking...</span>
              )}
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Category</Label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="neon-select w-full" required>
                <option value="">Select Category</option>
                {categories.map((c) => <option key={c.name} value={c.name}>{c.emoji} {c.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Date</Label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="h-10" />
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Tags (comma-separated)</Label>
                <Input placeholder="food, travel..." value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="h-10" />
              </div>
            </div>
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditId(null); }}>Cancel</Button>
              <Button type="submit">{editId ? "Update" : "Add Transaction"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
