import { useState, useEffect } from "react";
import {
  CheckCircle, XCircle, Eye, TrendingUp, Users,
  Briefcase, IndianRupee, Bell, BarChart2, Loader2, RefreshCw, AlertTriangle, X,
} from "lucide-react";
import { getMyCampaigns, updateCampaignStatus, registerInfluencer, getBusinessesForInfluencer } from "../../services/api";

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
  const [campaigns,    setCampaigns]    = useState<any[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [notification, setNotification] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "businesses">("overview");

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
  const avatar   = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(userName)}`;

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
      const [res, bizRes] = await Promise.all([
        getMyCampaigns(userId, "influencer"),
        getBusinessesForInfluencer({ limit: 50 }).catch(() => ({ businesses: [] }))
      ]);
      setCampaigns(res.campaigns ?? []);
      setBusinesses(bizRes.businesses ?? []);
    } catch (e: any) {
      setError(e.message ?? "Failed to load dashboard.");
    } finally {
      setLoading(false);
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
    { label: "Total Campaigns",  value: String(campaigns.length), icon: <Briefcase size={22} color="#6C63FF" />, bg: "#EEF0FD", change: `${completedCount} completed` },
    { label: "Total Earnings",   value: `₹${totalEarnings.toLocaleString()}`, icon: <IndianRupee size={22} color="#22c55e" />, bg: "#F0FDF4", change: "From completed" },
    { label: "Active Campaigns", value: String(activeCampaigns.length), icon: <Users size={22} color="#FF6B6B" />, bg: "#FFF0F0", change: "Ongoing" },
    { label: "Pending Requests", value: String(pendingRequests.length), icon: <TrendingUp size={22} color="#f59e0b" />, bg: "#FFFBEB", change: "Awaiting response" },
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
      <div style={{ background: "linear-gradient(135deg, #FF6B6B 0%, #ff8e53 100%)", padding: "32px 16px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -60, right: -60, width: 240, height: 240, borderRadius: "50%", background: "rgba(255,255,255,0.1)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ padding: 3, background: "rgba(255,255,255,0.3)", borderRadius: "50%" }}>
                <img src={avatar} alt={userName} style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: "3px solid rgba(255,255,255,0.8)", display: "block" }} />
              </div>
              <div>
                <p style={{ color: "rgba(255,255,255,0.8)", margin: "0 0 3px", fontSize: "0.85rem" }}>Welcome back 👋</p>
                <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#fff", fontSize: "clamp(1.2rem, 3vw, 1.75rem)", margin: 0, lineHeight: 1.2 }}>
                  {userName}
                </h1>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              {profileStatus === "complete" && (
                <button onClick={() => setShowSetup(true)} style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 12, padding: "10px 16px", display: "flex", alignItems: "center", gap: 8, cursor: "pointer", color: "#fff", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.88rem" }}>
                  <Briefcase size={16} /> Edit Profile
                </button>
              )}
              <button onClick={fetchData} style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 12, padding: "10px 16px", display: "flex", alignItems: "center", gap: 8, cursor: "pointer", color: "#fff", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.88rem" }}>
                <RefreshCw size={16} /> Refresh
              </button>
              <div style={{ backgroundColor: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", borderRadius: 12, padding: "10px 16px", display: "flex", alignItems: "center", gap: 8, cursor: "pointer", position: "relative" }}>
                <Bell size={18} color="#fff" />
                <span style={{ color: "#fff", fontWeight: 600, fontSize: "0.88rem" }}>Notifications</span>
                {pendingRequests.length > 0 && (
                  <span style={{ position: "absolute", top: 6, right: 6, backgroundColor: "#1a1a2e", color: "#fff", width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.65rem", fontWeight: 700 }}>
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
        <div style={{ display: "flex", gap: 6, marginBottom: 20, background: "#fff", borderRadius: 14, padding: "6px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid rgba(108,99,255,0.06)", width: "fit-content" }}>
          {([
            { key: "overview", label: "My Campaigns", icon: <Briefcase size={15} /> },
            { key: "businesses", label: "Find Businesses", icon: <Users size={15} /> },
          ] as const).map(t => (
            <button key={t.key}
              onClick={() => setActiveTab(t.key)}
              style={{ padding: "9px 20px", borderRadius: 10, border: "none", background: activeTab === t.key ? "linear-gradient(135deg,#6C63FF,#a78bfa)" : "transparent", color: activeTab === t.key ? "#fff" : "#888", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.88rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 7, transition: "all 0.2s" }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <>
        {/* Stats */}
        <div className="dashboard-stats-grid">
          {stats.map(stat => (
            <div
              key={stat.label}
              style={{ backgroundColor: "#fff", borderRadius: 18, padding: "20px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid rgba(108,99,255,0.06)", transition: "transform 0.2s, box-shadow 0.2s" }}
              onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "0 12px 32px rgba(0,0,0,0.1)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 20px rgba(0,0,0,0.06)"; }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: stat.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>{stat.icon}</div>
                <BarChart2 size={16} color="#ccc" />
              </div>
              <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#1a1a2e", fontSize: "clamp(1.2rem, 2vw, 1.5rem)", margin: "0 0 2px" }}>{stat.value}</p>
              <p style={{ color: "#888", fontSize: "0.78rem", margin: "0 0 4px" }}>{stat.label}</p>
              <p style={{ color: "#22c55e", fontSize: "0.72rem", margin: 0, fontWeight: 500 }}>{stat.change}</p>
            </div>
          ))}
        </div>

        {/* Two-col: pending requests + active campaigns */}
        <div className="dashboard-two-col">
          {/* Pending Campaign Requests */}
          <div style={{ backgroundColor: "#fff", borderRadius: 20, padding: "20px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid rgba(108,99,255,0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#1a1a2e", margin: 0, display: "flex", alignItems: "center", gap: 8, fontSize: "1rem" }}>
                <span style={{ width: 4, height: 18, backgroundColor: "#FF6B6B", borderRadius: 2, display: "inline-block" }} />
                Campaign Requests
              </h3>
              {pendingRequests.length > 0 && (
                <span style={{ backgroundColor: "#FFF0F0", color: "#FF6B6B", padding: "3px 10px", borderRadius: 20, fontSize: "0.72rem", fontWeight: 700 }}>
                  {pendingRequests.length} New
                </span>
              )}
            </div>

            {pendingRequests.length === 0 ? (
              <div style={{ textAlign: "center", padding: "36px 20px", color: "#aaa" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: 10 }}>🎉</div>
                <p style={{ fontFamily: "'Poppins', sans-serif", color: "#555", fontWeight: 500, margin: "0 0 4px" }}>All caught up!</p>
                <p style={{ fontSize: "0.85rem", margin: 0 }}>No pending requests at the moment.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {pendingRequests.map(req => (
                  <div
                    key={req.id}
                    style={{ border: "1.5px solid #f0f0f0", borderRadius: 16, padding: "16px", transition: "border-color 0.2s" }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(108,99,255,0.28)")}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = "#f0f0f0")}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                      <div style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: "#F5F6FA", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", flexShrink: 0 }}>
                        💼
                      </div>
                      <div style={{ flex: 1, overflow: "hidden" }}>
                        <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#333", margin: 0, fontSize: "0.88rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {req.title ?? "Campaign Request"}
                        </p>
                        {req.deadline && <p style={{ color: "#888", fontSize: "0.75rem", margin: "2px 0 0" }}>Deadline: {new Date(req.deadline).toLocaleDateString()}</p>}
                      </div>
                      <span style={{ backgroundColor: "#FFFBEB", color: "#f59e0b", padding: "3px 10px", borderRadius: 20, fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>
                        ₹{(req.budget ?? 0).toLocaleString()}
                      </span>
                    </div>

                    {req.description && <p style={{ color: "#666", fontSize: "0.83rem", lineHeight: 1.65, margin: "0 0 12px" }}>{req.description}</p>}

                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={() => handleAction(req.id, "accepted")}
                        disabled={actionLoading === req.id}
                        style={{ flex: 1, padding: "9px 12px", background: "linear-gradient(135deg, #22c55e, #16a34a)", color: "#fff", border: "none", borderRadius: 10, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.82rem", cursor: actionLoading === req.id ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, opacity: actionLoading === req.id ? 0.7 : 1, transition: "transform 0.2s", minHeight: "auto" }}
                        onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-1px)")}
                        onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}
                      >
                        <CheckCircle size={14} /> Accept
                      </button>
                      <button
                        onClick={() => handleAction(req.id, "rejected")}
                        disabled={actionLoading === req.id}
                        style={{ flex: 1, padding: "9px 12px", background: "none", color: "#FF6B6B", border: "1.5px solid #FF6B6B", borderRadius: 10, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.82rem", cursor: actionLoading === req.id ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, transition: "background 0.2s", minHeight: "auto", opacity: actionLoading === req.id ? 0.7 : 1 }}
                        onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#FFF0F0")}
                        onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                      >
                        <XCircle size={14} /> Decline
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
                  const progress = campaign.status === "completed" ? 100 : campaign.status === "active" ? 60 : campaign.status === "accepted" ? 30 : 10;
                  return (
                    <div
                      key={campaign.id}
                      style={{ border: "1.5px solid #f0f0f0", borderRadius: 16, padding: "16px", transition: "border-color 0.2s" }}
                      onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(108,99,255,0.28)")}
                      onMouseLeave={e => (e.currentTarget.style.borderColor = "#f0f0f0")}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                        <div style={{ overflow: "hidden" }}>
                          <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#333", margin: 0, fontSize: "0.9rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {campaign.title ?? "Campaign"}
                          </p>
                          {campaign.deadline && (
                            <p style={{ color: "#888", fontSize: "0.78rem", margin: "2px 0 0" }}>
                              Due: {new Date(campaign.deadline).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <span style={{ backgroundColor: sc.bg, color: sc.color, padding: "3px 10px", borderRadius: 20, fontSize: "0.72rem", fontWeight: 700, flexShrink: 0, marginLeft: 8, textTransform: "capitalize" }}>
                          {campaign.status}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                          <span style={{ fontSize: "0.72rem", color: "#888" }}>Progress</span>
                          <span style={{ fontSize: "0.72rem", color: "#555", fontWeight: 600 }}>{progress}%</span>
                        </div>
                        <div style={{ height: 6, backgroundColor: "#f0f0f0", borderRadius: 10, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${progress}%`, background: progress === 100 ? "linear-gradient(90deg, #6C63FF, #a78bfa)" : "linear-gradient(90deg, #22c55e, #4ade80)", borderRadius: 10, transition: "width 0.4s ease" }} />
                        </div>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                        <span style={{ fontSize: "0.8rem", color: "#555" }}>
                          <span style={{ color: "#aaa" }}>Budget: </span>
                          <strong style={{ color: "#333" }}>₹{(campaign.budget ?? 0).toLocaleString()}</strong>
                        </span>
                        <button style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 12px", borderRadius: 8, border: "1.5px solid #6C63FF", backgroundColor: "transparent", color: "#6C63FF", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.75rem", cursor: "pointer", minHeight: "auto" }}>
                          <Eye size={12} /> Details
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {profileStatus === "incomplete" && (
          <div style={{ marginTop: 24, background: "linear-gradient(135deg, #6C63FF, #a78bfa)", borderRadius: 20, padding: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", boxShadow: "0 8px 32px rgba(108,99,255,0.25)", flexWrap: "wrap", gap: 16 }}>
            <div>
              <p style={{ color: "rgba(255,255,255,0.8)", margin: "0 0 4px", fontSize: "0.85rem" }}>Grow your presence</p>
              <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#fff", margin: "0 0 6px", fontSize: "1rem" }}>Complete your profile to get more campaigns!</h3>
              <p style={{ color: "rgba(255,255,255,0.75)", margin: 0, fontSize: "0.85rem" }}>Add your media kit and link your Instagram account to attract premium brands.</p>
            </div>
            <button onClick={() => setShowSetup(true)} style={{ padding: "12px 24px", backgroundColor: "#fff", color: "#6C63FF", border: "none", borderRadius: 12, fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", whiteSpace: "nowrap", boxShadow: "0 4px 14px rgba(0,0,0,0.1)", transition: "transform 0.2s" }} onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-2px)")} onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
              Complete Profile →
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

                      <button style={{ width: "100%", padding: "10px", background: "none", color: "#6C63FF", border: "2px solid #6C63FF", borderRadius: 10, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", transition: "all 0.2s" }}
                        onMouseEnter={e => { e.currentTarget.style.background = "#6C63FF"; e.currentTarget.style.color = "#fff"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#6C63FF"; }}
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
    </div>
  );
}
