import { useState, useEffect } from "react";
import { FiUser, FiLock, FiShield, FiCheck, FiAlertCircle } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../api";

export default function Profile() {
  const { user, token } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("profile");

  // Profile form
  const [pForm, setPForm] = useState({ name: "", phone: "", currency: "INR" });
  const [pMsg, setPMsg] = useState(null);

  // Password form
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState(null);

  // 2FA
  const [tfaSetup, setTfaSetup] = useState(null);
  const [tfaToken, setTfaToken] = useState("");
  const [tfaMsg, setTfaMsg] = useState(null);
  const [disableToken, setDisableToken] = useState("");

  useEffect(() => {
    api.get("/profile").then(({ data }) => {
      setProfile(data);
      setPForm({ name: data.name, phone: data.phone || "", currency: data.currency || "INR" });
    }).finally(() => setLoading(false));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault(); setPMsg(null);
    try {
      const { data } = await api.put("/profile", pForm);
      setProfile(data);
      setPMsg({ type: "success", text: "Profile updated successfully" });
    } catch (err) {
      setPMsg({ type: "error", text: err.response?.data?.error || "Failed to update profile" });
    }
  };

  const changePassword = async (e) => {
    e.preventDefault(); setPwMsg(null);
    if (pwForm.newPassword !== pwForm.confirm) return setPwMsg({ type: "error", text: "Passwords do not match" });
    try {
      await api.put("/profile/password", { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwMsg({ type: "success", text: "Password changed successfully" });
      setPwForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      setPwMsg({ type: "error", text: err.response?.data?.error || "Failed to change password" });
    }
  };

  const setup2FA = async () => {
    setTfaMsg(null);
    try {
      const { data } = await api.post("/profile/2fa/setup");
      setTfaSetup(data);
    } catch {
      setTfaMsg({ type: "error", text: "Failed to setup 2FA" });
    }
  };

  const verify2FA = async () => {
    setTfaMsg(null);
    try {
      await api.post("/profile/2fa/verify", { token: tfaToken });
      setTfaMsg({ type: "success", text: "2FA enabled successfully!" });
      setTfaSetup(null); setTfaToken("");
      setProfile(p => ({ ...p, twoFactorEnabled: true }));
    } catch (err) {
      setTfaMsg({ type: "error", text: err.response?.data?.error || "Invalid code" });
    }
  };

  const disable2FA = async () => {
    setTfaMsg(null);
    try {
      await api.post("/profile/2fa/disable", { token: disableToken });
      setTfaMsg({ type: "success", text: "2FA disabled" });
      setDisableToken("");
      setProfile(p => ({ ...p, twoFactorEnabled: false }));
    } catch (err) {
      setTfaMsg({ type: "error", text: err.response?.data?.error || "Invalid code" });
    }
  };

  const TABS = [
    { id: "profile", label: "Profile", icon: <FiUser size={15} /> },
    { id: "password", label: "Password", icon: <FiLock size={15} /> },
    { id: "2fa", label: "2FA Security", icon: <FiShield size={15} /> },
  ];

  const Alert = ({ msg }) => msg ? (
    <div className={`flex items-center gap-2 p-3 rounded-xl text-sm border ${msg.type === "success" ? (isDark ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-green-50 text-green-700 border-green-200") : (isDark ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : "bg-rose-50 text-rose-700 border-rose-200")}`}>
      {msg.type === "success" ? <FiCheck size={15} /> : <FiAlertCircle size={15} />}
      {msg.text}
    </div>
  ) : null;

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-extrabold" style={{ color: "var(--text-primary)" }}>Profile & Settings</h1>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ background: isDark ? "rgba(0,240,255,0.04)" : "#f1f5f9" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-semibold transition-all ${tab === t.id ? (isDark ? "bg-neon-cyan/10 text-neon-cyan" : "bg-white text-cyan-700 shadow-sm") : "text-slate-500"}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === "profile" && (
        <div className="glass-card p-6 space-y-5">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white" style={{ background: "linear-gradient(135deg, #00f0ff, #b44aff)" }}>
              {profile?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>{profile?.name}</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>{profile?.email}</p>
            </div>
          </div>

          <form onSubmit={saveProfile} className="space-y-4">
            <Alert msg={pMsg} />
            <div>
              <label className="text-xs font-semibold mb-1.5 block" style={{ color: "var(--text-muted)" }}>Full Name</label>
              <input type="text" value={pForm.name} onChange={e => setPForm({ ...pForm, name: e.target.value })} className="neon-input" required />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1.5 block" style={{ color: "var(--text-muted)" }}>Phone (optional)</label>
              <input type="tel" value={pForm.phone} onChange={e => setPForm({ ...pForm, phone: e.target.value })} className="neon-input" placeholder="+91 9999999999" />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1.5 block" style={{ color: "var(--text-muted)" }}>Currency</label>
              <select value={pForm.currency} onChange={e => setPForm({ ...pForm, currency: e.target.value })} className="neon-select">
                <option value="INR">₹ Indian Rupee (INR)</option>
                <option value="USD">$ US Dollar (USD)</option>
                <option value="EUR">€ Euro (EUR)</option>
                <option value="GBP">£ British Pound (GBP)</option>
                <option value="AED">د.إ UAE Dirham (AED)</option>
                <option value="SGD">S$ Singapore Dollar (SGD)</option>
              </select>
            </div>
            <button type="submit" className="neon-btn"><span className="relative z-10">Save Changes</span></button>
          </form>
        </div>
      )}

      {/* Password Tab */}
      {tab === "password" && (
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-bold" style={{ color: "var(--text-primary)" }}>Change Password</h3>
          <form onSubmit={changePassword} className="space-y-4">
            <Alert msg={pwMsg} />
            {[
              { label: "Current Password", key: "currentPassword" },
              { label: "New Password", key: "newPassword" },
              { label: "Confirm New Password", key: "confirm" },
            ].map(f => (
              <div key={f.key}>
                <label className="text-xs font-semibold mb-1.5 block" style={{ color: "var(--text-muted)" }}>{f.label}</label>
                <input type="password" value={pwForm[f.key]} onChange={e => setPwForm({ ...pwForm, [f.key]: e.target.value })} className="neon-input" required />
              </div>
            ))}
            <button type="submit" className="neon-btn"><span className="relative z-10">Update Password</span></button>
          </form>
        </div>
      )}

      {/* 2FA Tab */}
      {tab === "2fa" && (
        <div className="glass-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold" style={{ color: "var(--text-primary)" }}>Two-Factor Authentication</h3>
              <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Add an extra layer of security using an authenticator app like Google Authenticator.</p>
            </div>
            <span className={`text-xs px-3 py-1 rounded-full font-bold ${profile?.twoFactorEnabled ? (isDark ? "bg-green-500/15 text-green-400" : "bg-green-100 text-green-700") : (isDark ? "bg-slate-700 text-slate-400" : "bg-slate-100 text-slate-500")}`}>
              {profile?.twoFactorEnabled ? "Enabled" : "Disabled"}
            </span>
          </div>
          <Alert msg={tfaMsg} />

          {!profile?.twoFactorEnabled ? (
            <>
              {!tfaSetup ? (
                <button onClick={setup2FA} className="neon-btn flex items-center gap-2"><FiShield size={15} /><span className="relative z-10">Enable 2FA</span></button>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Scan this QR code with your authenticator app:</p>
                  <img src={tfaSetup.qrCode} alt="2FA QR Code" className="rounded-xl mx-auto" style={{ width: 200 }} />
                  <p className="text-xs text-center font-mono p-2 rounded-lg" style={{ background: isDark ? "rgba(0,0,0,0.3)" : "#f1f5f9", color: "var(--text-muted)" }}>
                    Manual key: {tfaSetup.secret}
                  </p>
                  <div className="flex gap-2">
                    <input type="text" placeholder="Enter 6-digit code" value={tfaToken} onChange={e => setTfaToken(e.target.value)} className="neon-input flex-1" maxLength={6} />
                    <button onClick={verify2FA} className="neon-btn px-4"><span className="relative z-10">Verify</span></button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-3 p-4 rounded-xl border" style={{ borderColor: isDark ? "rgba(255,45,138,0.2)" : "#fecdd3", background: isDark ? "rgba(255,45,138,0.05)" : "#fff1f2" }}>
              <p className="text-sm font-semibold" style={{ color: isDark ? "#ff2d8a" : "#e11d48" }}>Disable 2FA</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Enter your current authenticator code to disable 2FA.</p>
              <div className="flex gap-2">
                <input type="text" placeholder="6-digit code" value={disableToken} onChange={e => setDisableToken(e.target.value)} className="neon-input flex-1" maxLength={6} />
                <button onClick={disable2FA} className="px-4 py-2.5 rounded-xl text-sm font-bold text-white" style={{ background: "linear-gradient(135deg, #ff2d8a, #b44aff)" }}>Disable</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
