import { useState, useEffect } from "react";
import { FiUsers, FiCopy, FiUserPlus, FiUserMinus, FiCheck, FiShield } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../api";

export default function Family() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [family, setFamily] = useState(null);
  const [loading, setLoading] = useState(true);
  const [familyName, setFamilyName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => { fetchFamily(); }, []);

  const fetchFamily = async () => {
    try {
      const { data } = await api.get("/family");
      setFamily(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createFamily = async (e) => {
    e.preventDefault(); setError("");
    try {
      const { data } = await api.post("/family", { name: familyName });
      setFamily(data); setFamilyName("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create family");
    }
  };

  const joinFamily = async (e) => {
    e.preventDefault(); setError("");
    try {
      const { data } = await api.post("/family/join", { inviteCode });
      setFamily(data); setInviteCode("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to join family");
    }
  };

  const leaveFamily = async () => {
    if (!confirm("Are you sure you want to leave this family?")) return;
    try {
      await api.post("/family/leave");
      setFamily(null);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to leave family");
    }
  };

  const removeMember = async (memberId) => {
    if (!confirm("Remove this member from the family?")) return;
    try {
      await api.delete(`/family/member/${memberId}`);
      fetchFamily();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to remove member");
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(family.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin" />
      </div>
    );

  // No family
  if (!family) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold" style={{ color: "var(--text-primary)" }}>Family</h1>

        {error && (
          <div className={`p-3 rounded-xl text-sm border ${isDark ? "bg-neon-pink/10 text-neon-pink border-neon-pink/20" : "bg-rose-50 text-rose-600 border-rose-100"}`}>
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create */}
          <div className="glass-card p-8">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
              style={{
                background: "linear-gradient(135deg, #00f0ff, #b44aff)",
                boxShadow: isDark ? "0 0 25px rgba(0, 240, 255, 0.3)" : "none",
              }}
            >
              <FiUsers className="text-white text-2xl" />
            </div>
            <h3 className="text-lg font-bold mb-2" style={{ color: "var(--text-primary)" }}>Create a Family</h3>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
              Start a new family group and invite members to track expenses together.
            </p>
            <form onSubmit={createFamily} className="space-y-3">
              <input
                type="text"
                placeholder="Family name (e.g. Sharma Family)"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                className="neon-input"
                required
              />
              <button type="submit" className="neon-btn w-full">
                <span className="relative z-10">Create Family</span>
              </button>
            </form>
          </div>

          {/* Join */}
          <div className="glass-card p-8">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
              style={{
                background: "linear-gradient(135deg, #b44aff, #ff2d8a)",
                boxShadow: isDark ? "0 0 25px rgba(180, 74, 255, 0.3)" : "none",
              }}
            >
              <FiUserPlus className="text-white text-2xl" />
            </div>
            <h3 className="text-lg font-bold mb-2" style={{ color: "var(--text-primary)" }}>Join a Family</h3>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
              Enter the invite code shared by your family admin to join their group.
            </p>
            <form onSubmit={joinFamily} className="space-y-3">
              <input
                type="text"
                placeholder="Enter invite code"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                className="neon-input uppercase tracking-widest text-center font-mono"
                required
              />
              <button type="submit" className="w-full px-5 py-2.5 rounded-xl font-semibold text-sm transition-all overflow-hidden text-white"
                style={{
                  background: "linear-gradient(135deg, #b44aff, #ff2d8a)",
                  boxShadow: isDark ? "0 0 20px rgba(180, 74, 255, 0.3)" : "none",
                }}
              >
                Join Family
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Has family
  const isAdmin = family.owner.toString() === user?.id;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-extrabold" style={{ color: "var(--text-primary)" }}>Family</h1>
        <button
          onClick={leaveFamily}
          className={`text-sm px-3 py-1.5 rounded-xl transition-all font-medium ${isDark ? "text-slate-500 hover:text-neon-pink hover:bg-neon-pink/10" : "text-slate-400 hover:text-rose-500 hover:bg-rose-50"}`}
        >
          Leave Family
        </button>
      </div>

      {error && (
        <div className={`p-3 rounded-xl text-sm border ${isDark ? "bg-neon-pink/10 text-neon-pink border-neon-pink/20" : "bg-rose-50 text-rose-600 border-rose-100"}`}>
          {error}
        </div>
      )}

      {/* Family Info Banner */}
      <div
        className="p-6 rounded-2xl text-white relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #00d4e6, #b44aff)",
          boxShadow: isDark ? "0 0 40px rgba(0, 240, 255, 0.2)" : "0 10px 40px rgba(0, 212, 230, 0.2)",
        }}
      >
        {/* Subtle grid overlay */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
            backgroundSize: "30px 30px",
          }}
        />
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
          <div>
            <h2 className="text-2xl font-extrabold">{family.name}</h2>
            <p className="text-white/70 mt-1">{family.members.length} member{family.members.length !== 1 ? "s" : ""}</p>
          </div>
          <div className="bg-white/15 backdrop-blur-sm rounded-xl px-4 py-3 flex items-center gap-3">
            <div>
              <p className="text-xs text-white/60">Invite Code</p>
              <p className="text-xl font-mono font-extrabold tracking-widest">{family.inviteCode}</p>
            </div>
            <button onClick={copyCode} className="p-2 hover:bg-white/20 rounded-lg transition-colors" title="Copy invite code">
              {copied ? <FiCheck size={18} /> : <FiCopy size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Members */}
      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4" style={{ borderBottom: `1px solid var(--border)` }}>
          <h3 className="font-bold" style={{ color: "var(--text-primary)" }}>Members</h3>
        </div>
        <div>
          {family.members.map((member) => (
            <div
              key={member._id}
              className="px-6 py-4 flex items-center justify-between transition-colors"
              style={{ borderBottom: `1px solid var(--border)` }}
              onMouseEnter={(e) => e.currentTarget.style.background = isDark ? "rgba(0, 240, 255, 0.02)" : "#f8fafc"}
              onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg, #00f0ff, #b44aff)",
                    boxShadow: isDark ? "0 0 12px rgba(0, 240, 255, 0.2)" : "none",
                  }}
                >
                  <span className="text-white font-bold text-sm">{member.name.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{member.name}</span>
                    {member._id === user?.id && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                        style={{ background: isDark ? "rgba(0, 240, 255, 0.08)" : "#ecfdf5", color: isDark ? "#00f0ff" : "#0d9488" }}
                      >
                        You
                      </span>
                    )}
                    {member.role === "admin" && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-semibold flex items-center gap-0.5"
                        style={{ background: isDark ? "rgba(245, 158, 11, 0.1)" : "#fffbeb", color: isDark ? "#fbbf24" : "#d97706" }}
                      >
                        <FiShield size={10} /> Admin
                      </span>
                    )}
                  </div>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>{member.email}</p>
                </div>
              </div>
              {isAdmin && member._id !== user?.id && (
                <button
                  onClick={() => removeMember(member._id)}
                  className={`p-2 rounded-xl transition-colors ${isDark ? "text-slate-600 hover:text-neon-pink hover:bg-neon-pink/10" : "text-slate-300 hover:text-rose-500 hover:bg-rose-50"}`}
                  title="Remove member"
                >
                  <FiUserMinus size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
