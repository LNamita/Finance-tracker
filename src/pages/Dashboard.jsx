import { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, DollarSign, Zap, Users, Sparkles } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { useTheme } from "../context/ThemeContext";
import api from "../api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Skeleton } from "../components/ui/skeleton";
import { NumberTicker } from "../components/ui/number-ticker";
import { GlowEffect } from "../components/ui/glow-effect";

const COLORS_DARK = ["#00f0ff", "#b44aff", "#ff2d8a", "#39ff14", "#f59e0b", "#06b6d4", "#ec4899", "#6366f1"];
const COLORS_LIGHT = ["#0891b2", "#7c3aed", "#e11d48", "#16a34a", "#d97706", "#0891b2", "#db2777", "#4f46e5"];

const STAT_CARDS = [
  {
    key: "monthlyIncome",
    label: "Monthly Income",
    icon: TrendingUp,
    colorDark: "#39ff14",
    colorLight: "#16a34a",
    glowDark: "rgba(57,255,20,0.18)",
    bgDark: "rgba(57,255,20,0.06)",
    bgLight: "#f0fdf4",
    badgeDark: "rgba(57,255,20,0.12)",
    badgeColorDark: "#39ff14",
    badgeLight: "#dcfce7",
    badgeColorLight: "#16a34a",
    badgeLabel: "Income",
  },
  {
    key: "monthlyExpenses",
    label: "Monthly Expenses",
    icon: TrendingDown,
    colorDark: "#ff2d8a",
    colorLight: "#e11d48",
    glowDark: "rgba(255,45,138,0.18)",
    bgDark: "rgba(255,45,138,0.06)",
    bgLight: "#fff1f2",
    badgeLabel: "Expenses",
  },
  {
    key: "monthlySavings",
    label: "Monthly Savings",
    icon: DollarSign,
    colorDark: "#00f0ff",
    colorLight: "#0891b2",
    glowDark: "rgba(0,240,255,0.18)",
    bgDark: "rgba(0,240,255,0.06)",
    bgLight: "#ecfeff",
    badgeLabel: "Saved",
  },
  {
    key: "savings",
    label: "Total Balance",
    icon: Sparkles,
    colorDark: "#b44aff",
    colorLight: "#7c3aed",
    glowDark: "rgba(180,74,255,0.18)",
    bgDark: "rgba(180,74,255,0.06)",
    bgLight: "#faf5ff",
    badgeLabel: "Net Worth",
  },
];

function StatCard({ card, value, isDark }) {
  const Icon = card.icon;
  const color = isDark ? card.colorDark : card.colorLight;
  const bg = isDark ? card.bgDark : card.bgLight;
  const glow = isDark ? card.glowDark : null;

  return (
    <div className="relative group">
      {isDark && (
        <GlowEffect
          colors={[card.colorDark, "#b44aff"]}
          mode="pulse"
          blur="strongest"
          scale={0.85}
          duration={3}
          className="opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        />
      )}
      <Card className="relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg border-border/50">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-0.5">{card.label}</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-xl font-bold" style={{ color }}>₹</span>
                <span className="text-2xl font-extrabold tabular-nums" style={{ color }}>
                  <NumberTicker
                    value={Math.abs(value)}
                    className="text-2xl font-extrabold"
                    style={{ color }}
                    decimalPlaces={0}
                    damping={60}
                    stiffness={200}
                  />
                </span>
              </div>
            </div>
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: bg }}
            >
              <Icon size={20} style={{ color }} />
            </div>
          </div>
          <Badge
            variant="secondary"
            className="text-[10px] font-semibold px-2 py-0.5"
            style={{ background: bg, color, border: `1px solid ${color}22` }}
          >
            {card.badgeLabel}
          </Badge>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState("personal");
  const [hasFamily, setHasFamily] = useState(false);
  const [forecast, setForecast] = useState(null);
  const [forecastLoading, setForecastLoading] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const COLORS = isDark ? COLORS_DARK : COLORS_LIGHT;

  useEffect(() => {
    api.get("/family").then(({ data }) => { if (data) setHasFamily(true); }).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api.get(`/dashboard/summary?scope=${scope}`)
      .then(({ data }) => setSummary(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [scope]);

  const getForecast = async () => {
    setForecastLoading(true);
    try {
      const { data } = await api.get("/ai/forecast");
      setForecast(data);
    } catch { } finally { setForecastLoading(false); }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
          <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
        </div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="text-center py-20 text-muted-foreground">Failed to load dashboard</div>
    );
  }

  const pieData = Object.entries(summary.categorySpending).map(([name, value]) => ({ name, value }));
  const memberData = summary.memberBreakdown || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Overview</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Your financial snapshot for this month</p>
        </div>
        {hasFamily && (
          <div className="flex rounded-lg border border-border p-1 bg-muted/50">
            {["personal", "family"].map((s) => (
              <button
                key={s}
                onClick={() => setScope(s)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  scope === s
                    ? "bg-background shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {s === "family" && <Users size={12} />}
                {s === "personal" ? "Personal" : "Family"}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map((card) => (
          <StatCard key={card.key} card={card} value={summary[card.key] ?? 0} isDark={isDark} />
        ))}
      </div>

      {/* Member Breakdown */}
      {scope === "family" && memberData.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Member Breakdown</CardTitle>
            <CardDescription>Spending breakdown by family member this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {memberData.map((m, i) => (
                <div key={m._id} className="flex items-center gap-3 p-3 rounded-xl border border-border/60 bg-muted/30">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  >
                    {m.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">{m.name}</p>
                    <div className="flex gap-3 text-xs mt-0.5">
                      <span className="text-success">+₹{m.income.toLocaleString("en-IN")}</span>
                      <span className="text-destructive">-₹{m.expenses.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Monthly Trend</CardTitle>
            <CardDescription>Income vs Expenses over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            {summary.monthlyTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={summary.monthlyTrend} barCategoryGap="30%">
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? "rgba(255,255,255,0.05)" : "#f1f5f9"}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: isDark ? "#64748b" : "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: isDark ? "#64748b" : "#94a3b8" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid hsl(var(--border))",
                      background: "hsl(var(--card))",
                      boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
                      color: "hsl(var(--foreground))",
                      fontSize: "12px",
                    }}
                    formatter={(v) => `₹${v.toLocaleString("en-IN")}`}
                  />
                  <Bar dataKey="income" fill={isDark ? "#39ff14" : "#16a34a"} name="Income" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expenses" fill={isDark ? "#ff2d8a" : "#e11d48"} name="Expenses" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">No data yet</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Spending by Category</CardTitle>
            <CardDescription>Where your money is going this month</CardDescription>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    innerRadius={55}
                    dataKey="value"
                    paddingAngle={3}
                    stroke="none"
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => `₹${v.toLocaleString("en-IN")}`}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid hsl(var(--border))",
                      background: "hsl(var(--card))",
                      color: "hsl(var(--foreground))",
                      fontSize: "12px",
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "11px", color: "hsl(var(--muted-foreground))" }}
                    formatter={(value) => <span style={{ color: "hsl(var(--muted-foreground))" }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
                No expenses this month
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI Forecast */}
      <Card className="relative overflow-hidden">
        {isDark && (
          <div className="absolute top-0 right-0 w-64 h-64 opacity-10 pointer-events-none"
            style={{ background: "radial-gradient(circle, #b44aff, transparent 70%)" }} />
        )}
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Zap size={16} className={isDark ? "text-yellow-400" : "text-amber-500"} />
                AI Spending Forecast
              </CardTitle>
              <CardDescription>Powered by Gemini AI</CardDescription>
            </div>
            <Button
              onClick={getForecast}
              disabled={forecastLoading}
              variant="secondary"
              size="sm"
              className="gap-1.5"
            >
              <Zap size={13} />
              {forecastLoading ? "Forecasting..." : "Generate"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {forecast ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="grid grid-cols-2 gap-3 lg:col-span-1">
                {[
                  { label: "Projected Expenses", value: `₹${forecast.projectedExpenses?.toLocaleString("en-IN")}`, color: isDark ? "#ff2d8a" : "#e11d48" },
                  { label: "Projected Income", value: `₹${forecast.projectedIncome?.toLocaleString("en-IN")}`, color: isDark ? "#39ff14" : "#16a34a" },
                  { label: "Days Remaining", value: forecast.daysRemaining, color: isDark ? "#00f0ff" : "#0891b2" },
                  { label: "Current Expenses", value: `₹${forecast.currentExpenses?.toLocaleString("en-IN")}`, color: isDark ? "#f59e0b" : "#d97706" },
                ].map((s) => (
                  <div key={s.label} className="p-3 rounded-xl bg-muted/40 border border-border/50">
                    <p className="text-[10px] font-medium text-muted-foreground">{s.label}</p>
                    <p className="text-base font-bold mt-1" style={{ color: s.color }}>{s.value}</p>
                  </div>
                ))}
              </div>
              <div className="lg:col-span-2 text-sm whitespace-pre-wrap leading-relaxed text-muted-foreground bg-muted/20 rounded-xl p-4 border border-border/40">
                {forecast.forecast}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-12 h-12 rounded-xl bg-muted/50 flex items-center justify-center mb-3">
                <Zap size={24} className="text-muted-foreground opacity-50" />
              </div>
              <p className="text-sm text-muted-foreground max-w-sm">
                Click "Generate" to get AI-powered predictions for your month-end finances.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
