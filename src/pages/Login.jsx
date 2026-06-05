import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Sun, Moon, Shield, ArrowRight, Sparkles } from "lucide-react";
import api from "../api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { GlowEffect } from "../components/ui/glow-effect";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [requires2FA, setRequires2FA] = useState(false);
  const [tempToken, setTempToken] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      if (data.requires2FA) { setRequires2FA(true); setTempToken(data.tempToken); }
      else { login(data.user, data.token); }
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    } finally { setLoading(false); }
  };

  const handle2FA = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login/2fa", { tempToken, totpCode });
      login(data.user, data.token);
    } catch (err) {
      setError(err.response?.data?.error || "Invalid code");
    } finally { setLoading(false); }
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden bg-background ${isDark ? "dark dark-grid-bg" : ""}`}>
      {/* Ambient glow blobs */}
      {isDark && (
        <>
          <div className="absolute top-1/4 -left-48 w-[500px] h-[500px] rounded-full opacity-15 blur-3xl pointer-events-none"
            style={{ background: "radial-gradient(circle, #00f0ff, transparent 70%)" }} />
          <div className="absolute bottom-1/4 -right-48 w-[500px] h-[500px] rounded-full opacity-10 blur-3xl pointer-events-none"
            style={{ background: "radial-gradient(circle, #b44aff, transparent 70%)" }} />
        </>
      )}

      {/* Theme toggle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleTheme}
        className="absolute top-5 right-5 z-10 h-9 w-9 rounded-xl"
      >
        {isDark ? <Sun size={17} className="text-amber-400" /> : <Moon size={17} />}
      </Button>

      <div className="w-full max-w-[400px] z-10 space-y-6">
        {/* Logo */}
        <div className="text-center space-y-3">
          <div className="relative inline-block">
            {isDark && (
              <GlowEffect
                colors={["#00f0ff", "#b44aff"]}
                mode="rotate"
                blur="strong"
                scale={0.9}
                duration={4}
                className="rounded-2xl"
              />
            )}
            <div
              className="relative w-16 h-16 rounded-2xl flex items-center justify-center mx-auto"
              style={{ background: "linear-gradient(135deg, #00d4e6, #b44aff)" }}
            >
              <span className="text-white font-black text-2xl">F</span>
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight bg-clip-text text-transparent"
              style={{ backgroundImage: "linear-gradient(135deg, #00d4e6, #b44aff)" }}>
              FinTrack
            </h1>
            <p className="text-sm text-muted-foreground mt-1 flex items-center justify-center gap-1">
              <Sparkles size={12} /> AI-Powered Finance Tracker
            </p>
          </div>
        </div>

        {/* Card */}
        <Card className="shadow-xl border-border/50 backdrop-blur-xl">
          <CardHeader className="pb-4">
            {!requires2FA ? (
              <>
                <CardTitle className="text-xl">Welcome back</CardTitle>
                <CardDescription>Sign in to your account to continue</CardDescription>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, #00d4e6, #b44aff)" }}>
                  <Shield className="text-white" size={18} />
                </div>
                <div>
                  <CardTitle className="text-lg">Two-Factor Auth</CardTitle>
                  <CardDescription>Enter the code from your authenticator app</CardDescription>
                </div>
              </div>
            )}
          </CardHeader>
          <CardContent>
            {error && (
              <div className="p-3 rounded-xl text-sm mb-4 border bg-destructive/10 text-destructive border-destructive/20">
                {error}
              </div>
            )}
            {!requires2FA ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Email</Label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="h-10"
                    autoComplete="email"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Password</Label>
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="h-10"
                    autoComplete="current-password"
                  />
                </div>
                <Button type="submit" disabled={loading} className="w-full h-10 gap-2 mt-2">
                  {loading ? "Signing in..." : (
                    <><span>Sign In</span><ArrowRight size={15} /></>
                  )}
                </Button>
              </form>
            ) : (
              <form onSubmit={handle2FA} className="space-y-4">
                <Input
                  type="text"
                  placeholder="000000"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ""))}
                  className="text-center text-3xl font-mono tracking-[0.5em] h-14"
                  maxLength={6}
                  autoFocus
                />
                <Button type="submit" disabled={loading || totpCode.length !== 6} className="w-full h-10">
                  {loading ? "Verifying..." : "Verify Code"}
                </Button>
                <button
                  type="button"
                  onClick={() => { setRequires2FA(false); setTotpCode(""); setError(""); }}
                  className="w-full text-sm text-center text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Back to login
                </button>
              </form>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            Sign up free
          </Link>
        </p>
      </div>
    </div>
  );
}
