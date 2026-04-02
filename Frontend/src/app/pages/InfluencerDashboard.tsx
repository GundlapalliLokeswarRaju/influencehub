import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  CheckCircle, XCircle, Eye, TrendingUp, Users,
  Briefcase, IndianRupee, Bell, BarChart2, Loader2, RefreshCw, AlertTriangle, X, Instagram,
  Send, Zap,
} from "lucide-react";
import {
  getMyCampaigns, updateCampaignStatus, registerInfluencer, 
  getBusinessesForInfluencer, getInstagramAuthUrl, getMyInfluencerProfile,
  getAIInfluencerChatResponse,
} from "../../services/api";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, MessageCircle, Send as SendIcon, Trash2, Bot, User as UserIcon,
} from "lucide-react";

function statusColors(status: string): { color: string; bg: string } {
  switch (status?.toLowerCase()) {
    case "active":    return { color: "#22c55e", bg: "#F0FDF4" };
    case "pending":   return { color: "#f59e0b", bg: "#FFFBEB" };
    case "completed": return { color: "#6C63FF", bg: "#EEF0FD" };
    case "rejected":  return { color: "#ef4444", bg: "#FFF0F0" };
    case "accepted":  return { color: "#22c55e", bg: "#F0FDF4" };
    default:          return { color: "#888",    bg: "#F5F6FA" };
  }
}

export function InfluencerDashboard() {
  const navigate = useNavigate();
  const [campaigns,    setCampaigns]    = useState<any[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [notification, setNotification] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "businesses">("overview");
  const [fullProfile, setFullProfile] = useState<any>(null);
  const [isConnectingIG, setIsConnectingIG] = useState(false);

  // Business profile setup state
  const [showSetup, setShowSetup] = useState(false);
  const [profileStatus, setProfileStatus] = useState(
    localStorage.getItem("profile_status") ?? "incomplete"
  );
  const [setupLoading, setSetupLoading] = useState(false);
  const [setupData, setSetupData] = useState({
    instagram_username: "",
    category: "Fashion",
    followers: "",
    location: "",
    price_per_post: "",
    platform: "Instagram",
    bio: "",
    engagement_rate: "",
  });

  const userId   = localStorage.getItem("user_id") ?? "";
  const userName = localStorage.getItem("name")    ?? "Business";
  const avatar   = fullProfile?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(userName)}`;

  useEffect(() => { fetchData(); }, []);
  useEffect(() => {
    // Auto-open setup if profile incomplete
    if (profileStatus === "incomplete") setShowSetup(true);
  }, [profileStatus]);

  async function handleSetupSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!setupData.instagram_username.trim()) return;
    setSetupLoading(true);
    try {
      await registerInfluencer({
        user_id: userId,
        instagram_username: setupData.instagram_username,
        followers: Number(setupData.followers) || 0,
        category: setupData.category,
        location: setupData.location || "India",
        price_per_post: Number(setupData.price_per_post) || 0,
        bio: setupData.bio || "",
        platform: setupData.platform || "Instagram",
        engagement_rate: Number(setupData.engagement_rate) || 0,
      });
      localStorage.setItem("profile_status", "complete");
      setProfileStatus("complete");
      setShowSetup(false);
      setNotification("✅ Influencer profile created! Brands can now discover you.");
      setTimeout(() => setNotification(null), 4000);
    } catch (e: any) {
      setNotification(`⚠️ ${e.message ?? "Setup failed."}`);
      setTimeout(() => setNotification(null), 4000);
    } finally {
      setSetupLoading(false);
    }
  }

  async function fetchData() {
    setLoading(true);
    setError("");
    try {
      if (!userId) throw new Error("Please log in to view your dashboard.");
      const [res, bizRes, profileRes] = await Promise.all([
        getMyCampaigns(userId, "influencer"),
        getBusinessesForInfluencer({ limit: 50 }).catch(() => ({ businesses: [] })),
        getMyInfluencerProfile(userId).catch(() => null)
      ]);
      setCampaigns(res.campaigns ?? []);
      setBusinesses(bizRes.businesses ?? []);
      if (profileRes?.influencer) {
        setFullProfile(profileRes.influencer);
        // Sync profile status if needed
        if (profileRes.status === "complete" && profileStatus !== "complete") {
          setProfileStatus("complete");
          localStorage.setItem("profile_status", "complete");
        }
      }
    } catch (e: any) {
      setError(e.message ?? "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConnectInstagram() {
    if (!userId) return;
    setIsConnectingIG(true);
    try {
      const res = await getInstagramAuthUrl(userId);
      if (res.auth_url) {
        window.location.href = res.auth_url;
      } else {
        throw new Error("Could not retrieve Instagram Auth URL.");
      }
    } catch (err: any) {
      setNotification(`⚠️ ${err.message || "Failed to start Instagram connection."}`);
      setIsConnectingIG(false);
      setTimeout(() => setNotification(null), 4000);
    }
  }

  const pendingRequests = campaigns.filter(c => (c.status ?? "").toLowerCase() === "pending");
  const activeCampaigns = campaigns.filter(c => ["active", "accepted"].includes((c.status ?? "").toLowerCase()));
  const completedCount  = campaigns.filter(c => (c.status ?? "").toLowerCase() === "completed").length;
  const totalEarnings   = campaigns
    .filter(c => (c.status ?? "").toLowerCase() === "completed")
    .reduce((s, c) => s + (c.budget ?? 0), 0);

  async function handleAction(campaignId: string, newStatus: "accepted" | "rejected") {
    setActionLoading(campaignId);
    try {
      await updateCampaignStatus(campaignId, newStatus);
      setCampaigns(prev => prev.map(c => c.id === campaignId ? { ...c, status: newStatus } : c));
      setNotification(newStatus === "accepted" ? "✅ Campaign accepted! You'll be contacted soon." : "❌ Campaign declined.");
    } catch (e: any) {
      setNotification(`⚠️ ${e.message ?? "Action failed."}`);
    } finally {
      setActionLoading(null);
      setTimeout(() => setNotification(null), 3500);
    }
  }

  const stats = [
    { label: "Total Campaigns",  value: String(campaigns.length), icon: <Briefcase size={22} color="#6366f1" />, bg: "#f5f3ff", color: "#6366f1", change: `${completedCount} completed` },
    { label: "Total Earnings",   value: `₹${totalEarnings.toLocaleString()}`, icon: <IndianRupee size={22} color="#10b981" />, bg: "#f0fdf4", color: "#10b981", change: "Verified Income" },
    { label: "Active Campaigns", value: String(activeCampaigns.length), icon: <Users size={22} color="#f43f5e" />, bg: "#fff1f2", color: "#f43f5e", change: "Ongoing Growth" },
    { label: "Pending Requests", value: String(pendingRequests.length), icon: <TrendingUp size={22} color="#f59e0b" />, bg: "#fffbeb", color: "#f59e0b", change: "Awaiting review" },
  ];

  if (loading) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, backgroundColor: "#F5F6FA" }}>
        <Loader2 size={44} color="#FF6B6B" style={{ animation: "spin 1s linear infinite" }} />
        <p style={{ color: "#888", fontFamily: "'Inter', sans-serif" }}>Loading your dashboard…</p>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "#F5F6FA", minHeight: "100vh", fontFamily: "'Inter', sans-serif" }}>
      {/* ── Business Profile Setup Modal ── */}
      {showSetup && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 2000,
            background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: "#fff", borderRadius: 24, padding: "36px 32px",
              width: "100%", maxWidth: 480,
              boxShadow: "0 24px 80px rgba(0,0,0,0.2)",
              maxHeight: "90vh", overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#6C63FF,#a78bfa)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Briefcase size={20} color="#fff" />
                </div>
                <div>
                  <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: "1.15rem", color: "#1a1a2e", margin: 0 }}>
                    {profileStatus === 'complete' ? 'Update Profile Details' : 'Complete Influencer Profile'}
                  </h2>
                  <p style={{ color: "#999", fontSize: "0.78rem", margin: 0 }}>
                    {profileStatus === 'complete' ? 'Update your public attributes' : 'Required to receive campaign requests'}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowSetup(false)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: "#aaa", display: "flex" }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSetupSubmit} style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: 5, fontSize: "0.83rem", fontWeight: 600, color: "#444" }}>Instagram Username *</label>
                  <input
                    type="text" required placeholder="@username"
                    value={setupData.instagram_username}
                    onChange={e => setSetupData(p => ({ ...p, instagram_username: e.target.value }))}
                    style={{ width: "100%", padding: "11px 14px", border: "2px solid #eee", borderRadius: 10, fontSize: "0.9rem", fontFamily: "'Inter',sans-serif", outline: "none", boxSizing: "border-box" }}
                    onFocus={e => { e.target.style.borderColor = "#6C63FF"; }}
                    onBlur={e => { e.target.style.borderColor = "#eee"; }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: 5, fontSize: "0.83rem", fontWeight: 600, color: "#444" }}>Platform</label>
                  <select
                    value={setupData.platform}
                    onChange={e => setSetupData(p => ({ ...p, platform: e.target.value }))}
                    style={{ width: "100%", padding: "11px 14px", border: "2px solid #eee", borderRadius: 10, fontSize: "0.9rem", fontFamily: "'Inter',sans-serif", outline: "none", background: "#fff" }}
                  >
                    {["Instagram","YouTube","TikTok","Twitter","LinkedIn"].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: 5, fontSize: "0.83rem", fontWeight: 600, color: "#444" }}>Category</label>
                  <select
                    value={setupData.category}
                    onChange={e => setSetupData(p => ({ ...p, category: e.target.value }))}
                    style={{ width: "100%", padding: "11px 14px", border: "2px solid #eee", borderRadius: 10, fontSize: "0.9rem", fontFamily: "'Inter',sans-serif", outline: "none", background: "#fff" }}
                  >
                    {["Fashion","Beauty","Food","Travel","Tech","Fitness","Lifestyle","Gaming","Education","Finance","Other"].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: 5, fontSize: "0.83rem", fontWeight: 600, color: "#444" }}>Location</label>
                  <input
                    type="text" required placeholder="e.g. Mumbai"
                    value={setupData.location}
                    onChange={e => setSetupData(p => ({ ...p, location: e.target.value }))}
                    style={{ width: "100%", padding: "11px 14px", border: "2px solid #eee", borderRadius: 10, fontSize: "0.9rem", fontFamily: "'Inter',sans-serif", outline: "none", boxSizing: "border-box" }}
                    onFocus={e => { e.target.style.borderColor = "#6C63FF"; }}
                    onBlur={e => { e.target.style.borderColor = "#eee"; }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: 5, fontSize: "0.83rem", fontWeight: 600, color: "#444" }}>Followers</label>
                  <input
                    type="number" required placeholder="e.g. 50000"
                    value={setupData.followers}
                    onChange={e => setSetupData(p => ({ ...p, followers: e.target.value }))}
                    style={{ width: "100%", padding: "11px 14px", border: "2px solid #eee", borderRadius: 10, fontSize: "0.9rem", fontFamily: "'Inter',sans-serif", outline: "none", boxSizing: "border-box" }}
                    onFocus={e => { e.target.style.borderColor = "#6C63FF"; }}
                    onBlur={e => { e.target.style.borderColor = "#eee"; }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: 5, fontSize: "0.83rem", fontWeight: 600, color: "#444" }}>Price per Post (₹)</label>
                  <input
                    type="number" required placeholder="e.g. 10000"
                    value={setupData.price_per_post}
                    onChange={e => setSetupData(p => ({ ...p, price_per_post: e.target.value }))}
                    style={{ width: "100%", padding: "11px 14px", border: "2px solid #eee", borderRadius: 10, fontSize: "0.9rem", fontFamily: "'Inter',sans-serif", outline: "none", boxSizing: "border-box" }}
                    onFocus={e => { e.target.style.borderColor = "#6C63FF"; }}
                    onBlur={e => { e.target.style.borderColor = "#eee"; }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: 5, fontSize: "0.83rem", fontWeight: 600, color: "#444" }}>Eng. Rate (%)</label>
                  <input
                    type="number" step="0.1" required placeholder="e.g. 5.2"
                    value={setupData.engagement_rate}
                    onChange={e => setSetupData(p => ({ ...p, engagement_rate: e.target.value }))}
                    style={{ width: "100%", padding: "11px 14px", border: "2px solid #eee", borderRadius: 10, fontSize: "0.9rem", fontFamily: "'Inter',sans-serif", outline: "none", boxSizing: "border-box" }}
                    onFocus={e => { e.target.style.borderColor = "#6C63FF"; }}
                    onBlur={e => { e.target.style.borderColor = "#eee"; }}
                  />
                </div>
              </div>

              {/* Bio */}
              <div>
                <label style={{ display: "block", marginBottom: 5, fontSize: "0.83rem", fontWeight: 600, color: "#444" }}>Bio / Description</label>
                <textarea
                  required
                  placeholder="Tell brands a bit about yourself..."
                  value={setupData.bio}
                  onChange={e => setSetupData(p => ({ ...p, bio: e.target.value }))}
                  rows={3}
                  style={{ width: "100%", padding: "11px 14px", border: "2px solid #eee", borderRadius: 10, fontSize: "0.9rem", fontFamily: "'Inter',sans-serif", outline: "none", resize: "vertical", boxSizing: "border-box" }}
                  onFocus={e => { e.target.style.borderColor = "#6C63FF"; }}
                  onBlur={e => { e.target.style.borderColor = "#eee"; }}
                />
              </div>

              <button
                type="submit"
                disabled={setupLoading}
                style={{
                  width: "100%", padding: "13px",
                  background: "linear-gradient(135deg,#6C63FF,#a78bfa)",
                  color: "#fff", border: "none", borderRadius: 12,
                  fontFamily: "'Inter',sans-serif", fontWeight: 700,
                  fontSize: "0.95rem", cursor: setupLoading ? "not-allowed" : "pointer",
                  opacity: setupLoading ? 0.7 : 1, marginTop: 4,
                  boxShadow: "0 4px 14px rgba(108,99,255,0.3)",
                }}
              >
                {setupLoading ? "Saving..." : profileStatus === 'complete' ? "Update Profile" : "Save & Continue →"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {notification && (
        <div style={{ position: "fixed", top: 80, right: 16, backgroundColor: "#fff", borderRadius: 14, padding: "14px 20px", boxShadow: "0 8px 32px rgba(0,0,0,0.15)", fontFamily: "'Inter', sans-serif", fontWeight: 500, color: "#333", zIndex: 1000, border: "1px solid rgba(108,99,255,0.1)", fontSize: "0.9rem", maxWidth: "min(340px, calc(100vw - 32px))" }}>
          {notification}
        </div>
      )}

      {/* Header */}
      <div style={{ 
        background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 50%, #312e81 100%)", 
        padding: "48px 20px 80px", 
        position: "relative", 
        overflow: "hidden",
        marginBottom: "-40px" 
      }}>
        {/* Decorative elements */}
        <div style={{ position: "absolute", top: -100, right: -100, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -50, left: "10%", width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.4) 0%, transparent 70%)", pointerEvents: "none" }} />
        
        <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ position: "relative" }}>
                <div style={{ padding: 4, background: "rgba(255,255,255,0.2)", backdropFilter: "blur(10px)", borderRadius: "50%", boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
                  <img src={avatar} alt={userName} style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", border: "4px solid rgba(255,255,255,1)", display: "block" }} />
                </div>
                <div style={{ position: "absolute", bottom: 4, right: 4, width: 22, height: 22, background: "#22c55e", borderRadius: "50%", border: "3px solid #6366f1", boxShadow: "0 2px 8px rgba(0,0,0,0.2)" }} />
              </div>
              <div>
                <p style={{ color: "rgba(255,255,255,0.7)", margin: "0 0 4px", fontSize: "0.95rem", fontWeight: 500, letterSpacing: "0.02em" }}>Welcome back, Creator ✨</p>
                <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, color: "#fff", fontSize: "clamp(1.5rem, 4vw, 2.2rem)", margin: 0, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
                  {userName}
                </h1>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              {profileStatus === "complete" && (
                <button onClick={() => setShowSetup(true)} style={{ background: "rgba(255,255,255,0.1)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 14, padding: "12px 20px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", color: "#fff", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.9rem", transition: "all 0.2s" }} onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.2)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}>
                  <Briefcase size={18} /> Edit Profile
                </button>
              )}
              <div style={{ backgroundColor: "rgba(255,255,255,0.1)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 14, padding: "12px 20px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", position: "relative", color: "#fff" }} onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.2)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}>
                <Bell size={18} />
                <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>Alerts</span>
                {pendingRequests.length > 0 && (
                  <span style={{ position: "absolute", top: -8, right: -8, backgroundColor: "#ef4444", color: "#fff", padding: "2px 8px", borderRadius: 10, fontSize: "0.75rem", fontWeight: 700, boxShadow: "0 4px 12px rgba(239,68,68,0.4)" }}>
                    {pendingRequests.length}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div style={{ padding: "12px 24px", display: "flex", alignItems: "center", gap: 10, backgroundColor: "#FFF0F0", color: "#d32f2f", borderBottom: "1px solid rgba(211,47,47,0.2)" }}>
          <AlertTriangle size={18} /> {error}
          {!userId && <a onClick={() => window.location.href = "/login"} style={{ color: "#6C63FF", cursor: "pointer", marginLeft: 8 }}>Log in</a>}
        </div>
      )}

      {/* Body */}
      <div className="dashboard-body">
        {/* Navigation Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 32, background: "rgba(255,255,255,0.8)", backdropFilter: "blur(20px)", borderRadius: 18, padding: "8px", boxShadow: "0 10px 40px rgba(0,0,0,0.08)", border: "1px solid rgba(255,255,255,1)", width: "fit-content", position: "relative", zIndex: 10 }}>
          {([
            { key: "overview", label: "Dashboard",   icon: <Briefcase size={16} /> },
            { key: "businesses", label: "Explore Brands", icon: <Users size={16} /> },
          ] as const).map(t => (
            <button key={t.key}
              onClick={() => setActiveTab(t.key)}
              style={{ padding: "12px 24px", borderRadius: 14, border: "none", background: activeTab === t.key ? "linear-gradient(135deg, #6366f1, #4f46e5)" : "transparent", color: activeTab === t.key ? "#fff" : "#64748b", fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: "0.92rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)", boxShadow: activeTab === t.key ? "0 8px 20px rgba(99,102,241,0.35)" : "none" }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <>
            {/* Instagram Connection Banner */}
            {profileStatus === "complete" && !fullProfile?.is_ig_connected && (
              <div style={{ 
                background: "linear-gradient(135deg, #FFFCF0, #FFF5F2)", 
                border: "1px solid #FFE4D6", 
                borderRadius: 18, 
                padding: "20px 24px", 
                marginBottom: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 16,
                boxShadow: "0 4px 15px rgba(255, 107, 107, 0.05)"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{ 
                    width: 54, height: 54, borderRadius: 16, 
                    background: "linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 4px 12px rgba(253, 29, 29, 0.2)"
                  }}>
                    <Instagram size={28} color="#fff" />
                  </div>
                  <div>
                    <h3 style={{ margin: "0 0 4px", fontSize: "1.05rem", fontWeight: 700, color: "#333", fontFamily: "'Poppins', sans-serif" }}>
                      Connect your Instagram
                    </h3>
                    <p style={{ margin: 0, color: "#666", fontSize: "0.88rem", lineHeight: 1.4 }}>
                      Unlock live metrics and show brands you're verified. 
                      Linked accounts get <strong>3x more</strong> partnership requests.
                    </p>
                  </div>
                </div>
                <button 
                  onClick={handleConnectInstagram}
                  disabled={isConnectingIG}
                  style={{ 
                    background: "linear-gradient(135deg, #833ab4, #fd1d1d)", 
                    color: "#fff", border: "none", borderRadius: 12, 
                    padding: "12px 24px", fontWeight: 700, fontSize: "0.9rem",
                    cursor: isConnectingIG ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", gap: 8,
                    boxShadow: "0 4px 14px rgba(253, 29, 29, 0.3)",
                    transition: "transform 0.2s"
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = "scale(1.03)"}
                  onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
                >
                  {isConnectingIG ? <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} /> : <Eye size={18} />}
                  Connect Now
                </button>
              </div>
            )}

            {fullProfile?.is_ig_connected && (
               <div style={{ 
                background: "#f0fdf4", 
                border: "1px solid #dcfce7", 
                borderRadius: 18, 
                padding: "14px 20px", 
                marginBottom: 24,
                display: "flex",
                alignItems: "center",
                gap: 12
              }}>
                <div style={{ 
                  width: 32, height: 32, borderRadius: "50%", 
                  background: "#22c55e",
                  display: "flex", alignItems: "center", justifyContent: "center"
                }}>
                  <Instagram size={16} color="#fff" />
                </div>
                <div>
                  <span style={{ color: "#166534", fontWeight: 600, fontSize: "0.85rem" }}>
                    Instagram Connected
                  </span>
                  <span style={{ color: "#166534", marginLeft: 8, fontSize: "0.8rem", opacity: 0.8 }}>
                    @{fullProfile.instagram_username}
                  </span>
                </div>
              </div>
            )}

        {/* Stats */}
        <div className="dashboard-stats-grid">
          {stats.map(stat => (
            <div
              key={stat.label}
              style={{ backgroundColor: "#fff", borderRadius: 24, padding: "28px 24px", boxShadow: "0 10px 40px rgba(0,0,0,0.04)", border: "1px solid rgba(99,102,241,0.08)", transition: "all 0.3s" }}
              onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(-6px)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "0 20px 60px rgba(99,102,241,0.12)"; (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(99,102,241,0.2)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "0 10px 40px rgba(0,0,0,0.04)"; (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(99,102,241,0.08)"; }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <div style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: stat.bg, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 8px 20px ${stat.bg}` }}>{stat.icon}</div>
                <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: stat.color || "#ccc" }} />
              </div>
              <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, color: "#1e293b", fontSize: "1.75rem", margin: "0 0 2px", letterSpacing: "-0.03em" }}>{stat.value}</p>
              <p style={{ color: "#64748b", fontSize: "0.88rem", fontWeight: 600, margin: "0 0 8px" }}>{stat.label}</p>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 8, fontSize: "0.75rem", fontWeight: 700, backgroundColor: "#f0fdf4", color: "#10b981" }}>
                <TrendingUp size={12} /> {stat.change}
              </div>
            </div>
          ))}
        </div>

        {/* Two-col: pending requests + active campaigns */}
        <div className="dashboard-two-col">
          {/* Pending Campaign Requests */}
          <div style={{ backgroundColor: "#fff", borderRadius: 28, padding: "28px", boxShadow: "0 10px 40px rgba(0,0,0,0.04)", border: "1px solid rgba(99,102,241,0.08)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#1e293b", margin: 0, display: "flex", alignItems: "center", gap: 10, fontSize: "1.1rem", letterSpacing: "-0.01em" }}>
                <span style={{ width: 6, height: 22, background: "linear-gradient(to bottom, #FF6B6B, #ff8e53)", borderRadius: 10, display: "inline-block" }} />
                New Requests
              </h3>
              {pendingRequests.length > 0 && (
                <span style={{ backgroundColor: "#fdf2f2", color: "#f87171", padding: "4px 12px", borderRadius: 10, fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {pendingRequests.length} Waiting
                </span>
              )}
            </div>

            {pendingRequests.length === 0 ? (
              <div style={{ textAlign: "center", padding: "48px 20px" }}>
                <div style={{ width: 80, height: 80, borderRadius: "50%", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                  <Briefcase size={32} color="#cbd5e1" />
                </div>
                <p style={{ fontFamily: "'Poppins', sans-serif", color: "#64748b", fontWeight: 600, margin: "0 0 4px", fontSize: "1rem" }}>All caught up!</p>
                <p style={{ color: "#94a3b8", fontSize: "0.88rem", margin: 0 }}>No pending requests at the moment.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {pendingRequests.map(req => (
                  <div
                    key={req.id}
                    style={{ background: "#fcfdff", border: "1.5px solid #f1f5f9", borderRadius: 20, padding: "20px", transition: "all 0.3s ease" }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = "#6366f1"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(99,102,241,0.08)"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = "#f1f5f9"; e.currentTarget.style.boxShadow = "none"; }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 14, background: "linear-gradient(135deg, #f8fafc, #f1f5f9)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", flexShrink: 0, boxShadow: "inset 0 2px 4px rgba(0,0,0,0.02)" }}>
                        ✨
                      </div>
                      <div style={{ flex: 1, overflow: "hidden" }}>
                        <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#1e293b", margin: 0, fontSize: "0.95rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {req.title ?? "Campaign Request"}
                        </p>
                        {req.deadline && <p style={{ color: "#64748b", fontSize: "0.78rem", fontWeight: 500, margin: "2px 0 0" }}>Start Date: {new Date(req.deadline).toLocaleDateString()}</p>}
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <p style={{ margin: 0, color: "#10b981", fontWeight: 800, fontSize: "1rem" }}>₹{(req.budget ?? 0).toLocaleString()}</p>
                        <p style={{ margin: 0, color: "#94a3b8", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase" }}>Fixed Pay</p>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 10 }}>
                      <button
                        onClick={() => handleAction(req.id, "accepted")}
                        disabled={actionLoading === req.id}
                        style={{ flex: 1.5, padding: "12px", background: "linear-gradient(135deg, #6366f1, #4f46e5)", color: "#fff", border: "none", borderRadius: 12, fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: "0.85rem", cursor: actionLoading === req.id ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 4px 12px rgba(99,102,241,0.3)" }}
                      >
                        <CheckCircle size={16} /> Accept
                      </button>
                      <button
                        onClick={() => handleAction(req.id, "rejected")}
                        disabled={actionLoading === req.id}
                        style={{ flex: 1, padding: "12px", background: "#fff", color: "#ef4444", border: "1.5px solid #fecaca", borderRadius: 12, fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: "0.85rem", cursor: actionLoading === req.id ? "not-allowed" : "pointer" }}
                      >
                         Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* All My Campaigns */}
          <div style={{ backgroundColor: "#fff", borderRadius: 20, padding: "20px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid rgba(108,99,255,0.06)" }}>
            <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#1a1a2e", marginBottom: 16, display: "flex", alignItems: "center", gap: 8, fontSize: "1rem" }}>
              <span style={{ width: 4, height: 18, backgroundColor: "#6C63FF", borderRadius: 2, display: "inline-block" }} />
              My Campaigns
            </h3>

            {campaigns.length === 0 ? (
              <div style={{ textAlign: "center", padding: "36px 20px", color: "#aaa" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: 10 }}>📋</div>
                <p style={{ fontFamily: "'Poppins', sans-serif", color: "#555", fontWeight: 500, margin: "0 0 4px" }}>No campaigns yet</p>
                <p style={{ fontSize: "0.85rem", margin: 0 }}>Businesses will send campaign requests to your registered profile.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {campaigns.map(campaign => {
                  const sc = statusColors(campaign.status);
                  const steps = [
                    { id: "awaiting_admin", label: "Requested", icon: <Send size={12} /> },
                    { id: "admin_vetted", label: "Admin Vetted", icon: <Users size={12} /> },
                    { id: "influencer_contacted", label: "Contacting", icon: <Send size={12} /> },
                    { id: "influencer_accepted", label: "Inf. Accepted", icon: <CheckCircle size={12} /> },
                    { id: "proposal_moved", label: "Final Proposal", icon: <Zap size={12} /> },
                    { id: "active", label: "Live", icon: <TrendingUp size={12} /> },
                  ];
                  const currentIdx = steps.findIndex(s => s.id === (campaign.admin_status || "awaiting_admin"));
                  const finalIdx = (campaign.status === "active" || campaign.status === "completed") ? 5 : currentIdx;

                  return (
                    <div
                      key={campaign.id}
                      style={{ border: "1.5px solid #f0f0f0", borderRadius: 20, padding: "20px", transition: "border-color 0.2s", background: "#fff" }}
                      onMouseEnter={e => (e.currentTarget.style.borderColor = "#6C63FF")}
                      onMouseLeave={e => (e.currentTarget.style.borderColor = "#f0f0f0")}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                        <div style={{ overflow: "hidden" }}>
                          <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#333", margin: 0, fontSize: "0.95rem" }}>
                            {campaign.title ?? "Campaign"}
                          </p>
                          <p style={{ color: "#888", fontSize: "0.78rem", margin: "2px 0 0" }}>
                            Budget: <strong style={{ color: "#333" }}>₹{(campaign.budget ?? 0).toLocaleString()}</strong>
                          </p>
                        </div>
                        <span style={{ backgroundColor: sc.bg, color: sc.color, padding: "4px 12px", borderRadius: 20, fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase" }}>
                          {campaign.status}
                        </span>
                      </div>

                      {/* AI Status for Influencer */}
                      <div style={{ background: "rgba(108,99,255,0.05)", borderRadius: 10, padding: "10px 14px", marginBottom: 18, borderLeft: "3px solid #6C63FF" }}>
                        <p style={{ margin: 0, fontSize: "0.8rem", color: "#555", fontStyle: "italic" }}>
                          ✨ <strong>Status:</strong> {campaign.ai_tracker_summary || "Admin is managing this collaboration."}
                        </p>
                      </div>

                      {/* Micro Progress Tracker */}
                      <div style={{ position: "relative", height: 32, marginBottom: 10, padding: "0 10px" }}>
                        <div style={{ position: "absolute", top: 12, left: 10, right: 10, height: 3, background: "#eee", borderRadius: 2 }}>
                          <div style={{ height: "100%", width: `${(finalIdx / 5) * 100}%`, background: "#6C63FF", transition: "width 0.8s ease" }} />
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
                          {steps.map((s, idx) => (
                            <div key={s.id} title={s.label} style={{ width: 24, height: 24, borderRadius: "50%", background: idx <= finalIdx ? "#6C63FF" : "#eee", border: "2px solid #fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                              {idx <= finalIdx ? <CheckCircle size={12} color="#fff" /> : <div style={{ width: 4, height: 4, background: "#ccc", borderRadius: "50%" }} />}
                            </div>
                          ))}
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                           <span style={{ fontSize: "0.6rem", color: "#6C63FF", fontWeight: 700 }}>Requested</span>
                           <span style={{ fontSize: "0.6rem", color: finalIdx === 5 ? "#6C63FF" : "#ccc", fontWeight: 700 }}>Live</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {profileStatus === "incomplete" && (
          <div style={{ marginTop: 32, background: "linear-gradient(135deg, #1e1b4b, #312e81)", borderRadius: 28, padding: "40px", position: "relative", overflow: "hidden", display: "flex", justifyContent: "space-between", alignItems: "center", boxShadow: "0 20px 60px rgba(49,46,129,0.3)", flexWrap: "wrap", gap: 32 }}>
            <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(99,102,241,0.15)", filter: "blur(40px)", pointerEvents: "none" }} />
            <div style={{ flex: 1, minWidth: 260, position: "relative", zIndex: 1 }}>
              <div style={{ display: "inline-block", padding: "4px 12px", borderRadius: 10, background: "rgba(99,102,241,0.2)", color: "#818cf8", fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", marginBottom: 12, letterSpacing: "0.05em" }}>Level Up Your Profile</div>
              <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, color: "#fff", margin: "0 0 10px", fontSize: "1.5rem", letterSpacing: "-0.01em" }}>Ready to attract premium brands?</h3>
              <p style={{ color: "rgba(255,255,255,0.65)", margin: 0, fontSize: "1rem", lineHeight: 1.6 }}>Complete your professional profile and link your Instagram to unlock exclusive campaign opportunities.</p>
            </div>
            <button onClick={() => setShowSetup(true)} style={{ position: "relative", zIndex: 1, padding: "16px 40px", background: "#fff", color: "#312e81", border: "none", borderRadius: 16, fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: "1rem", cursor: "pointer", whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.15)", transition: "all 0.3s" }} onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 15px 40px rgba(0,0,0,0.25)"; }} onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 10px 30px rgba(0,0,0,0.15)"; }}>
              Complete Now →
            </button>
          </div>
        )}
          </>
        )}

        {/* ── BUSINESSES TAB ── */}
        {activeTab === "businesses" && (
          <div style={{ animation: "fadeInUp 0.3s ease" }}>
            <div style={{ backgroundColor: "#fff", borderRadius: 20, padding: "24px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid rgba(108,99,255,0.06)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#1a1a2e", margin: 0, display: "flex", alignItems: "center", gap: 8, fontSize: "1.1rem" }}>
                  <span style={{ width: 4, height: 18, backgroundColor: "#6C63FF", borderRadius: 2, display: "inline-block" }} />
                  Registered Businesses
                </h3>
              </div>

              {businesses.length === 0 ? (
                 <div style={{ textAlign: "center", padding: "40px 20px", color: "#aaa" }}>
                   <div style={{ fontSize: "2.5rem", marginBottom: 10 }}>🏢</div>
                   <p style={{ fontFamily: "'Poppins', sans-serif", color: "#555", fontWeight: 500, margin: "0 0 4px" }}>No businesses registered yet</p>
                   <p style={{ fontSize: "0.85rem", margin: 0 }}>Check back later for new partnership opportunities.</p>
                 </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
                  {businesses.map((biz, i) => (
                    <div key={biz.id || i} style={{ border: "1px solid rgba(108,99,255,0.1)", borderRadius: 16, padding: "20px", background: "#fafafa", transition: "transform 0.2s, box-shadow 0.2s" }}
                      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.06)"; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 14, background: "linear-gradient(135deg, #10b98122, #34d39922)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Briefcase size={22} color="#10b981" />
                        </div>
                        <div>
                          <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#333", margin: "0 0 2px", fontSize: "1rem" }}>{biz.business_name || biz.name || "Business"}</p>
                          <p style={{ color: "#888", fontSize: "0.75rem", margin: 0 }}>{biz.category || "General"}</p>
                        </div>
                      </div>
                      <p style={{ fontSize: "0.85rem", color: "#555", lineHeight: 1.5, marginBottom: 16, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {biz.description || "Looking for amazing influencers to collaborate with on upcoming campaigns."}
                      </p>
                      
                      <div style={{ backgroundColor: "#fff", borderRadius: 10, padding: "10px", border: "1px solid #eee", marginBottom: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "0.75rem", color: "#888", fontWeight: 600 }}>Avg. Budget</span>
                        <span style={{ fontSize: "0.85rem", color: "#f59e0b", fontWeight: 700 }}>₹{(biz.budget || 5000).toLocaleString()}</span>
                      </div>

                      <button 
                        onClick={() => navigate(`/businesses/${biz.id}`)}
                        style={{ width: "100%", padding: "10px", background: "none", color: "#6366f1", border: "2px solid #6366f1", borderRadius: 10, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", transition: "all 0.2s" }}
                        onMouseEnter={e => { e.currentTarget.style.background = "#6366f1"; e.currentTarget.style.color = "#fff"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#6366f1"; }}
                      >
                        View Profile
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── AI CHAT BOT ─────────────────────────────────────────────────── */}
      <FloatingAIChatBot userId={userId} />
    </div>
  );
}

// ─── Floating AI Chat Bot Component for Influencers ──────────────────────────
function FloatingAIChatBot({ userId }: { userId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "model"; content: string }[]>([
    { role: "model", content: "Hello! I'm your InfluenceHub AI Influencer Coach. How can I help you grow your brand and land better deals today?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function handleSend() {
    if (!input.trim() || isLoading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setIsLoading(true);

    try {
      const res = await getAIInfluencerChatResponse(userId, userMsg, messages);
      setMessages(prev => [...prev, { role: "model", content: res.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "model", content: "I apologize, but I'm having trouble connecting right now. Please try again in a moment." }]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <style>{`
        .chat-bubble { max-width: 85%; padding: 12px 16px; border-radius: 16px; font-size: 0.88rem; line-height: 1.5; font-family: 'Inter', sans-serif; position: relative; }
        .chat-bubble-user { background: #6366f1; color: #fff; border-bottom-right-radius: 4px; align-self: flex-end; }
        .chat-bubble-model { background: #f8fafc; color: #1e293b; border: 1px solid #f1f5f9; border-bottom-left-radius: 4px; align-self: flex-start; }
        .chat-input:focus { outline: none; border-color: #6366f1 !important; }
        .typing-dot { width: 6px; height: 6px; background: #cbd5e1; border-radius: 50%; display: inline-block; animation: bounce 1.4s infinite ease-in-out; }
        @keyframes bounce { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1.0); } }
      `}</style>

      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: "fixed", bottom: 24, right: 24, width: 64, height: 64,
          borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #4f46e5)",
          color: "#fff", border: "none", cursor: "pointer", zIndex: 1000,
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 12px 32px rgba(79,70,229,0.4)",
        }}
      >
        {isOpen ? <X size={28} /> : <Sparkles size={28} />}
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 }}
            style={{ position: "absolute", right: 80, background: "#fff", color: "#6366f1", padding: "8px 16px", borderRadius: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.1)", whiteSpace: "nowrap", border: "1px solid #EEF0FD", fontSize: "0.85rem", fontWeight: 700 }}
          >
            Need growth tips? ✨
          </motion.div>
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 100, transformOrigin: "bottom right" }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 100 }}
            style={{
              position: "fixed", bottom: 100, right: 24, width: "min(400px, calc(100vw - 48px))",
              height: "min(600px, calc(100vh - 150px))", background: "#fff",
              borderRadius: 24, zIndex: 1000,
              boxShadow: "0 24px 60px rgba(0,0,0,0.18)", border: "1px solid #f1f5f9",
              display: "flex", flexDirection: "column", overflow: "hidden"
            }}
          >
            {/* Header */}
            <div style={{ background: "linear-gradient(135deg, #6366f1, #4f46e5)", padding: "20px 24px", color: "#fff", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Bot size={24} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: 0, fontSize: "1rem", fontWeight: 700, fontFamily: "'Poppins', sans-serif" }}>AI Growth Expert</h4>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e" }} />
                  <span style={{ fontSize: "0.72rem", opacity: 0.9, fontWeight: 600 }}>Active Now</span>
                </div>
              </div>
              <button onClick={() => setMessages([{ role: "model", content: "Hello! I'm your InfluenceHub AI Influencer Coach. How can I help you grow your brand?" }])} style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: "50%", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", cursor: "pointer" }} title="Clear Chat">
                <Trash2 size={16} />
              </button>
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: 16, backgroundColor: "#fcfdff" }}>
              {messages.map((msg, i) => (
                <div key={i} className={`chat-bubble chat-bubble-${msg.role}`}>
                  <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                    {msg.role === "model" && <Bot size={16} style={{ marginTop: 2, flexShrink: 0, color: "#6366f1" }} />}
                    <div style={{ whiteSpace: "pre-wrap" }}>{msg.content}</div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="chat-bubble chat-bubble-model">
                  <div style={{ display: "flex", gap: 4 }}>
                    <div className="typing-dot" style={{ animationDelay: "0s" }} />
                    <div className="typing-dot" style={{ animationDelay: "0.2s" }} />
                    <div className="typing-dot" style={{ animationDelay: "0.4s" }} />
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div style={{ padding: "20px 24px", borderTop: "1px solid #f1f5f9", background: "#fff" }}>
              <div style={{ position: "relative" }}>
                <input
                  type="text"
                  placeholder="Ask about brand deals, growth..."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSend()}
                  className="chat-input"
                  style={{ width: "100%", padding: "14px 50px 14px 20px", borderRadius: 16, border: "2px solid #f1f5f9", fontSize: "0.9rem", boxSizing: "border-box", transition: "all 0.2s" }}
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  style={{ position: "absolute", right: 8, top: 8, width: 36, height: 36, borderRadius: 12, background: input.trim() ? "linear-gradient(135deg, #6366f1, #4f46e5)" : "#f1f5f9", color: "#fff", border: "none", cursor: input.trim() ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
                >
                  <SendIcon size={18} />
                </button>
              </div>
              <p style={{ margin: "10px 0 0", fontSize: "0.68rem", color: "#94a3b8", textAlign: "center", fontWeight: 500 }}>
                Powered by InfluenceHub Intelligence
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
import { useRef } from "react";
