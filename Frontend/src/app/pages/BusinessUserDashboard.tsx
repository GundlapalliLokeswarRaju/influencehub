import React, { useState, useEffect, useCallback, useRef, CSSProperties, FormEvent } from "react";
import { useNavigate } from "react-router";
import {
  Search, TrendingUp, Users, Briefcase, ChevronDown, Star,
  Eye, BarChart2, IndianRupee, Loader2, RefreshCw, AlertTriangle,
  MapPin, Zap, Filter, X, Send, CheckCircle, Bell, LayoutDashboard,
} from "lucide-react";
import {
  getInfluencersForBusiness,
  getMyCampaigns,
  getAdminStats,
  registerBusiness,
  getAIRecommendations,
  getAIChatResponse,
} from "../../services/api";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, MessageCircle, Send as SendIcon, Trash2, Bot, User as UserIcon
} from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────
const CATEGORIES  = ["All", "Food", "Fitness", "Fashion", "Travel", "Beauty", "Technology", "Lifestyle", "Art & Design", "Sports", "Gaming", "Education"];
const LOCATIONS   = ["All", "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Jaipur", "Ahmedabad"];
const FOLLOWER_RANGES = ["All", "Under 10K", "10K – 50K", "50K – 100K", "100K – 500K", "500K+"];
const BUDGET_RANGES   = ["All", "Under ₹5,000", "₹5K – ₹10K", "₹10K – ₹20K", "₹20K+"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtFollowers(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(0)}K`;
  return `${n}`;
}

function matchFollowers(n: number, range: string): boolean {
  if (range === "All") return true;
  if (range === "Under 10K")       return n < 10_000;
  if (range === "10K – 50K")       return n >= 10_000  && n < 50_000;
  if (range === "50K – 100K")      return n >= 50_000  && n < 100_000;
  if (range === "100K – 500K")     return n >= 100_000 && n < 500_000;
  if (range === "500K+")           return n >= 500_000;
  return true;
}
function matchBudget(price: number, range: string): boolean {
  if (range === "All") return true;
  if (range === "Under ₹5,000")    return price < 5_000;
  if (range === "₹5K – ₹10K")     return price >= 5_000  && price < 10_000;
  if (range === "₹10K – ₹20K")    return price >= 10_000 && price < 20_000;
  if (range === "₹20K+")           return price >= 20_000;
  return true;
}

function statusColor(s: string): { color: string; bg: string } {
  switch (s?.toLowerCase()) {
    case "active":    return { color: "#22c55e", bg: "#F0FDF4" };
    case "pending":   return { color: "#f59e0b", bg: "#FFFBEB" };
    case "completed": return { color: "#6C63FF", bg: "#EEF0FD" };
    case "rejected":  return { color: "#ef4444", bg: "#FFF0F0" };
    case "accepted":  return { color: "#22c55e", bg: "#F0FDF4" };
    default:          return { color: "#888",    bg: "#F5F6FA" };
  }
}

function normalise(d: any) {
  const followers = d.followers ?? 0;
  
  // High quality avatar mapping for major influencers/brands
  const nameImgMap: Record<string, string> = {
    "nike": "https://upload.wikimedia.org/wikipedia/commons/9/94/Nike_logo.jpg",
    "@nike": "https://upload.wikimedia.org/wikipedia/commons/9/94/Nike_logo.jpg",
    "kendalljenner": "https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=300&auto=format&fit=crop",
    "@kendalljenner": "https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=300&auto=format&fit=crop",
    "teddysphotos": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&auto=format&fit=crop",
    "@teddysphotos": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&auto=format&fit=crop",
    "cristiano": "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=300&auto=format&fit=crop",
    "@cristiano": "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=300&auto=format&fit=crop",
  };

  const uname = (d.instagram_username || "inf").toLowerCase();
  const avatarFallback = nameImgMap[uname] || `https://i.pravatar.cc/300?u=${encodeURIComponent(uname)}`;

  return {
    id:             d.id,
    username:       d.instagram_username?.startsWith("@") ? d.instagram_username : `@${d.instagram_username ?? "unknown"}`,
    name:           d.name ?? d.instagram_username ?? "Influencer",
    avatar:         d.avatar_url ?? avatarFallback,
    followers,
    followersDisplay: fmtFollowers(followers),
    category:       d.category ?? "General",
    location:       d.location ?? "India",
    engagementRate: d.engagement_rate ?? 0,
    pricePerPost:   d.price_per_post ?? 0,
    bio:            d.bio ?? "",
    platform:       d.platform ?? "Instagram",
  };
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function BusinessUserDashboard() {
  const navigate = useNavigate();

  // Auth
  const userId   = localStorage.getItem("user_id") ?? "";
  const userName = localStorage.getItem("name")    ?? "Business";
  const avatar   = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(userName)}`;

  // Data
  const [influencers,  setInfluencers]  = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [recoLoading, setRecoLoading] = useState(false);
  const [campaigns,    setCampaigns]    = useState<any[]>([]);
  const [platformStats, setPlatformStats] = useState<any>(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [lastUpdated,  setLastUpdated]  = useState<Date | null>(null);

  // Filters
  const [searchText,      setSearchText]      = useState("");
  const [selCategory,     setSelCategory]     = useState("All");
  const [selLocation,     setSelLocation]     = useState("All");
  const [selFollowers,    setSelFollowers]    = useState("All");
  const [selBudget,       setSelBudget]       = useState("All");
  const [showFilters,     setShowFilters]     = useState(false);

  // UI
  const [activeTab, setActiveTab]       = useState<"influencers" | "campaigns">("influencers");
  const [campaignTab, setCampaignTab]   = useState<"all" | "active" | "pending" | "completed" | "accepted" | "rejected">("all");
  const [notification, setNotification] = useState<string | null>(null);

  // Business profile setup
  const [profileStatus, setProfileStatus] = useState(localStorage.getItem("profile_status") ?? "incomplete");
  const [showSetup,     setShowSetup]     = useState(false);
  const [setupLoading,  setSetupLoading]  = useState(false);
  const [setupData, setSetupData] = useState({
    business_name: "", category: "Fashion", budget: "", description: "", website: "",
  });

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [infRes, statsRes] = await Promise.all([
        getInfluencersForBusiness({ limit: 100 }),
        getAdminStats().catch(() => null),
      ]);
      setInfluencers((infRes.influencers ?? []).map(normalise));
      if (statsRes) setPlatformStats(statsRes.reach_metrics);

      if (userId) {
        const campRes = await getMyCampaigns(userId, "business").catch(() => ({ campaigns: [] }));
        setCampaigns(campRes.campaigns ?? []);

        // AI Recommendations
        if (localStorage.getItem("profile_status") === "complete") {
          setRecoLoading(true);
          getAIRecommendations(userId)
            .then(res => {
              setRecommendations((res.recommendations ?? []).map(r => ({
                ...normalise(r),
                aiMatchReason: r.ai_match_reason
              })));
            })
            .catch(console.error)
            .finally(() => setRecoLoading(false));
        }
      }
      setLastUpdated(new Date());
    } catch (e: any) {
      setError(e.message ?? "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchAll();
    if (profileStatus === "incomplete") setShowSetup(true);
  }, []);

  // ── Auto-refresh every 60s ─────────────────────────────────────────────────
  useEffect(() => {
    const id = setInterval(fetchAll, 60_000);
    return () => clearInterval(id);
  }, [fetchAll]);

  // ── Profile setup ──────────────────────────────────────────────────────────
  async function handleSetupSubmit(e: FormEvent) {
    e.preventDefault();
    if (!setupData.business_name.trim()) return;
    setSetupLoading(true);
    try {
      await registerBusiness({
        user_id:       userId,
        business_name: setupData.business_name,
        category:      setupData.category,
        budget:        Number(setupData.budget) || 0,
        description:   setupData.description || undefined,
        website:       setupData.website || undefined,
      });
      localStorage.setItem("profile_status", "complete");
      setProfileStatus("complete");
      setShowSetup(false);
      toast("✅ Business profile created! You can now send collaboration requests.");
    } catch (e: any) {
      toast(`⚠️ ${e.message ?? "Setup failed."}`);
    } finally {
      setSetupLoading(false);
    }
  }

  function toast(msg: string) {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  }

  // ── Filtering ──────────────────────────────────────────────────────────────
  const filtered = influencers.filter(inf => {
    const matchCat    = selCategory === "All" || inf.category === selCategory;
    const matchLoc    = selLocation === "All" || inf.location  === selLocation;
    const matchSearch = !searchText ||
      inf.name.toLowerCase().includes(searchText.toLowerCase()) ||
      inf.username.toLowerCase().includes(searchText.toLowerCase()) ||
      inf.category.toLowerCase().includes(searchText.toLowerCase()) ||
      inf.location.toLowerCase().includes(searchText.toLowerCase());
    return matchCat && matchLoc && matchSearch &&
      matchFollowers(inf.followers, selFollowers) &&
      matchBudget(inf.pricePerPost, selBudget);
  });

  const activeFilterCount = [
    selCategory !== "All", selLocation !== "All",
    selFollowers !== "All", selBudget !== "All", searchText !== "",
  ].filter(Boolean).length;

  const filteredCampaigns = campaigns.filter(c =>
    campaignTab === "all" ? true : (c.status ?? "").toLowerCase() === campaignTab
  );

  // ── Computed analytics ─────────────────────────────────────────────────────
  const totalFollowers    = influencers.reduce((s, i) => s + i.followers, 0);
  const avgEngagement     = influencers.length
    ? (influencers.reduce((s, i) => s + i.engagementRate, 0) / influencers.length).toFixed(1)
    : "0";
  const totalCampaigns  = campaigns.length;
  const activeCampaigns = campaigns.filter(c => ["active","accepted"].includes((c.status ?? "").toLowerCase())).length;

  // ── Stats cards ────────────────────────────────────────────────────────────
  const statCards = [
    {
      label: "Influencers in DB",
      value: influencers.length,
      icon: <Users size={22} color="#6C63FF" />,
      bg: "#EEF0FD",
      sub: `${filtered.length} matching filters`,
    },
    {
      label: "Total Reach",
      value: fmtFollowers(totalFollowers),
      icon: <TrendingUp size={22} color="#22c55e" />,
      bg: "#F0FDF4",
      sub: "Combined followers",
    },
    {
      label: "Avg. Engagement",
      value: `${avgEngagement}%`,
      icon: <Star size={22} color="#f59e0b" />,
      bg: "#FFFBEB",
      sub: "Across all influencers",
    },
    {
      label: "My Campaigns",
      value: totalCampaigns,
      icon: <Briefcase size={22} color="#FF6B6B" />,
      bg: "#FFF0F0",
      sub: `${activeCampaigns} active`,
    },
  ];

  // ── Loading screen ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, background: "linear-gradient(135deg, #f8f8ff 0%, #f5f6fa 100%)" }}>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }`}</style>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "linear-gradient(135deg, #6C63FF, #a78bfa)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 32px rgba(108,99,255,0.35)" }}>
          <Loader2 size={36} color="#fff" style={{ animation: "spin 1s linear infinite" }} />
        </div>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#1a1a2e", fontSize: "1.1rem", margin: "0 0 4px" }}>
            Loading your dashboard…
          </p>
          <p style={{ color: "#888", fontSize: "0.88rem", margin: 0 }}>
            Fetching influencer data from the database
          </p>
        </div>
      </div>
    );
  }

  // ── Styles ─────────────────────────────────────────────────────────────────
  const selStyle: CSSProperties = {
    width: "100%", padding: "10px 32px 10px 14px", borderRadius: 10,
    border: "1.5px solid #e5e7eb", backgroundColor: "#F5F6FA", color: "#333",
    fontFamily: "'Inter', sans-serif", fontSize: "0.88rem", fontWeight: 500,
    appearance: "none", cursor: "pointer", outline: "none", transition: "border-color 0.2s",
  };
  const inputStyle: CSSProperties = {
    width: "100%", padding: "11px 14px", border: "2px solid #eee", borderRadius: 10,
    fontSize: "0.9rem", fontFamily: "'Inter', sans-serif", outline: "none", boxSizing: "border-box",
  };

  return (
    <div style={{ backgroundColor: "#F5F6FA", minHeight: "100vh", fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        .inf-card { transition: transform 0.22s, box-shadow 0.22s; }
        .inf-card:hover { transform: translateY(-4px); box-shadow: 0 16px 40px rgba(108,99,255,0.12) !important; }
        .stat-card { transition: transform 0.2s, box-shadow 0.2s; }
        .stat-card:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(0,0,0,0.1) !important; }
        .tab-btn { transition: all 0.2s; }
      `}</style>

      {/* ── Business Profile Setup Modal ─────────────────────────────────── */}
      {showSetup && (
        <div style={{ position: "fixed", inset: 0, zIndex: 2000, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 24, padding: "36px 32px", width: "100%", maxWidth: 480, boxShadow: "0 24px 80px rgba(0,0,0,0.25)", maxHeight: "90vh", overflowY: "auto", animation: "fadeInUp 0.3s ease" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: "linear-gradient(135deg,#6C63FF,#a78bfa)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Briefcase size={22} color="#fff" />
                </div>
                <div>
                  <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: "1.15rem", color: "#1a1a2e", margin: 0 }}>Complete Business Profile</h2>
                  <p style={{ color: "#999", fontSize: "0.78rem", margin: 0 }}>Required to send collaboration requests</p>
                </div>
              </div>
              <button onClick={() => setShowSetup(false)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: "#aaa", display: "flex" }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSetupSubmit} style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { key: "business_name", label: "Business Name *", type: "text", placeholder: "e.g. My Brand", required: true },
                { key: "budget",        label: "Campaign Budget (₹)", type: "number", placeholder: "e.g. 50000", required: false },
                { key: "website",       label: "Website (optional)", type: "url", placeholder: "https://yourbusiness.com", required: false },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ display: "block", marginBottom: 5, fontSize: "0.83rem", fontWeight: 600, color: "#444" }}>{f.label}</label>
                  <input
                    type={f.type} required={f.required} placeholder={f.placeholder}
                    value={(setupData as any)[f.key]}
                    onChange={e => setSetupData(p => ({ ...p, [f.key]: e.target.value }))}
                    style={inputStyle}
                    onFocus={e => { e.target.style.borderColor = "#6C63FF"; }}
                    onBlur={e => { e.target.style.borderColor = "#eee"; }}
                  />
                </div>
              ))}
              <div>
                <label style={{ display: "block", marginBottom: 5, fontSize: "0.83rem", fontWeight: 600, color: "#444" }}>Category</label>
                <select value={setupData.category} onChange={e => setSetupData(p => ({ ...p, category: e.target.value }))}
                  style={{ ...inputStyle, appearance: "none", background: "#fafafa" }}>
                  {["Fashion","Beauty","Food","Travel","Tech","Fitness","Lifestyle","Gaming","Education","Finance","Other"].map(c => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: 5, fontSize: "0.83rem", fontWeight: 600, color: "#444" }}>About Your Business</label>
                <textarea
                  placeholder="Brief description of what you do..."
                  value={setupData.description}
                  onChange={e => setSetupData(p => ({ ...p, description: e.target.value }))}
                  rows={3}
                  style={{ ...inputStyle, resize: "vertical" }}
                  onFocus={e => { e.target.style.borderColor = "#6C63FF"; }}
                  onBlur={e => { e.target.style.borderColor = "#eee"; }}
                />
              </div>
              <button type="submit" disabled={setupLoading}
                style={{ width: "100%", padding: "13px", background: "linear-gradient(135deg,#6C63FF,#a78bfa)", color: "#fff", border: "none", borderRadius: 12, fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: "0.95rem", cursor: setupLoading ? "not-allowed" : "pointer", opacity: setupLoading ? 0.7 : 1, marginTop: 4, boxShadow: "0 4px 14px rgba(108,99,255,0.3)" }}>
                {setupLoading ? "Saving…" : "Save & Continue →"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Toast ────────────────────────────────────────────────────────── */}
      {notification && (
        <div style={{ position: "fixed", top: 80, right: 16, background: "#fff", borderRadius: 14, padding: "14px 20px", boxShadow: "0 8px 32px rgba(0,0,0,0.15)", fontFamily: "'Inter', sans-serif", fontWeight: 500, color: "#333", zIndex: 1500, border: "1px solid rgba(108,99,255,0.12)", fontSize: "0.9rem", maxWidth: "min(340px, calc(100vw - 32px))", animation: "slideIn 0.25s ease" }}>
          {notification}
        </div>
      )}

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <div className="dashboard-header">
        <div className="dashboard-header-inner">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ padding: 3, background: "rgba(255,255,255,0.25)", borderRadius: "50%" }}>
              <img src={avatar} alt={userName} style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: "3px solid rgba(255,255,255,0.8)", display: "block" }} />
            </div>
            <div>
              <p style={{ color: "rgba(255,255,255,0.78)", margin: "0 0 2px", fontSize: "0.85rem" }}>Welcome back 👋</p>
              <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#fff", fontSize: "clamp(1.1rem,2.5vw,1.75rem)", margin: 0 }}>
                {userName}
              </h1>
              {lastUpdated && (
                <p style={{ color: "rgba(255,255,255,0.6)", margin: "2px 0 0", fontSize: "0.72rem" }}>
                  Last synced: {lastUpdated.toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            {profileStatus === "incomplete" && (
              <button
                onClick={() => setShowSetup(true)}
                style={{ padding: "10px 16px", background: "#fff", color: "#6C63FF", border: "none", borderRadius: 12, fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 7, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
              >
                <Zap size={15} /> Complete Profile
              </button>
            )}
            <button
              onClick={fetchAll}
              style={{ padding: "10px 16px", background: "rgba(255,255,255,0.18)", backdropFilter: "blur(8px)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 12, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.88rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}
            >
              <RefreshCw size={15} /> Refresh
            </button>
            <button
              onClick={() => navigate("/influencers")}
              style={{ padding: "10px 20px", background: "linear-gradient(135deg, #FF6B6B, #ff8e53)", color: "#fff", border: "none", borderRadius: 12, fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: "0.88rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 14px rgba(255,107,107,0.4)", whiteSpace: "nowrap" }}
            >
              <Search size={15} /> Find Influencers
            </button>
          </div>
        </div>
      </div>

      {/* ── Error Banner ─────────────────────────────────────────────────── */}
      {error && (
        <div style={{ padding: "12px 24px", display: "flex", alignItems: "center", gap: 10, backgroundColor: "#FFF0F0", color: "#d32f2f", borderBottom: "1px solid rgba(211,47,47,0.2)" }}>
          <AlertTriangle size={18} /> {error}
        </div>
      )}

      {/* ── Body ─────────────────────────────────────────────────────────── */}
      <div className="dashboard-body">

        {/* ── Stat Cards ───────────────────────────────────────────────── */}
        <div className="dashboard-stats-grid">
          {statCards.map(s => (
            <div key={s.label} className="stat-card"
              style={{ backgroundColor: "#fff", borderRadius: 18, padding: "20px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid rgba(108,99,255,0.06)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: s.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>{s.icon}</div>
                <BarChart2 size={16} color="#ddd" />
              </div>
              <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#1a1a2e", fontSize: "clamp(1.2rem,2vw,1.55rem)", margin: "0 0 2px" }}>{s.value}</p>
              <p style={{ color: "#888", fontSize: "0.78rem", margin: "0 0 3px" }}>{s.label}</p>
              <p style={{ color: "#22c55e", fontSize: "0.72rem", margin: 0, fontWeight: 500 }}>{s.sub}</p>
            </div>
          ))}
        </div>

        {/* ── Tab Navigation ───────────────────────────────────────────── */}
        <div style={{ display: "flex", gap: 6, marginBottom: 20, background: "#fff", borderRadius: 14, padding: "6px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid rgba(108,99,255,0.06)", width: "fit-content" }}>
          {([
            { key: "influencers", label: "Influencers", icon: <Users size={15} /> },
            { key: "campaigns",   label: "My Campaigns", icon: <Briefcase size={15} /> },
          ] as const).map(t => (
            <button key={t.key} className="tab-btn"
              onClick={() => setActiveTab(t.key)}
              style={{ padding: "9px 20px", borderRadius: 10, border: "none", background: activeTab === t.key ? "linear-gradient(135deg,#6C63FF,#a78bfa)" : "transparent", color: activeTab === t.key ? "#fff" : "#888", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.88rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 7, boxShadow: activeTab === t.key ? "0 4px 14px rgba(108,99,255,0.28)" : "none" }}>
              {t.icon} {t.label}
              {t.key === "campaigns" && campaigns.length > 0 && (
                <span style={{ background: activeTab === "campaigns" ? "rgba(255,255,255,0.25)" : "#6C63FF", color: "#fff", padding: "1px 7px", borderRadius: 20, fontSize: "0.68rem", fontWeight: 700 }}>
                  {campaigns.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ═══════════════════════════════════════════════════════════════ */}
        {/* ── INFLUENCERS TAB ──────────────────────────────────────────── */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        {activeTab === "influencers" && (
          <div style={{ animation: "fadeInUp 0.3s ease" }}>
            {/* Search + Filter bar */}
            <div style={{ background: "#fff", borderRadius: 18, padding: "18px 20px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid rgba(108,99,255,0.06)", marginBottom: 20 }}>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {/* Search */}
                <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
                  <Search size={16} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#aaa", pointerEvents: "none" }} />
                  <input
                    type="text"
                    placeholder="Search by name, username, category, location…"
                    value={searchText}
                    onChange={e => setSearchText(e.target.value)}
                    style={{ width: "100%", padding: "11px 40px 11px 40px", borderRadius: 10, border: "1.5px solid #e5e7eb", fontFamily: "'Inter', sans-serif", fontSize: "0.88rem", outline: "none", boxSizing: "border-box", background: "#F5F6FA", color: "#333", transition: "border-color 0.2s, box-shadow 0.2s" }}
                    onFocus={e => { e.target.style.borderColor = "#6C63FF"; e.target.style.boxShadow = "0 0 0 3px rgba(108,99,255,0.1)"; }}
                    onBlur={e => { e.target.style.borderColor = "#e5e7eb"; e.target.style.boxShadow = "none"; }}
                  />
                  {searchText && (
                    <button onClick={() => setSearchText("")} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#aaa", display: "flex", padding: 0, minHeight: "auto" }}>
                      <X size={14} />
                    </button>
                  )}
                </div>
                {/* Filter toggle */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 18px", borderRadius: 10, border: "1.5px solid", borderColor: showFilters ? "#6C63FF" : "#e5e7eb", background: showFilters ? "#EEF0FD" : "#F5F6FA", color: showFilters ? "#6C63FF" : "#555", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.88rem", cursor: "pointer", position: "relative", whiteSpace: "nowrap", transition: "all 0.2s" }}>
                  <Filter size={15} /> Filters
                  {activeFilterCount > 0 && (
                    <span style={{ position: "absolute", top: -6, right: -6, background: "#FF6B6B", color: "#fff", width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.65rem", fontWeight: 700 }}>{activeFilterCount}</span>
                  )}
                </button>
              </div>

              {showFilters && (
                <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
                  {[
                    { label: "Category",  value: selCategory,  setter: setSelCategory,  opts: CATEGORIES },
                    { label: "Location",  value: selLocation,  setter: setSelLocation,  opts: LOCATIONS },
                    { label: "Followers", value: selFollowers, setter: setSelFollowers, opts: FOLLOWER_RANGES },
                    { label: "Price/Post",value: selBudget,    setter: setSelBudget,    opts: BUDGET_RANGES },
                  ].map(({ label, value, setter, opts }) => (
                    <div key={label} style={{ position: "relative" }}>
                      <label style={{ display: "block", fontSize: "0.68rem", fontWeight: 700, color: "#aaa", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>
                      <select value={value} onChange={e => setter(e.target.value)} style={selStyle}
                        onFocus={e => (e.target.style.borderColor = "#6C63FF")}
                        onBlur={e => (e.target.style.borderColor = "#e5e7eb")}>
                        {opts.map(o => <option key={o}>{o}</option>)}
                      </select>
                      <ChevronDown size={13} style={{ position: "absolute", right: 10, bottom: 12, color: "#888", pointerEvents: "none" }} />
                    </div>
                  ))}
                  {activeFilterCount > 0 && (
                    <div style={{ display: "flex", alignItems: "flex-end" }}>
                      <button
                        onClick={() => { setSelCategory("All"); setSelLocation("All"); setSelFollowers("All"); setSelBudget("All"); setSearchText(""); }}
                        style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid #FF6B6B", background: "none", color: "#FF6B6B", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "#FFF0F0")}
                        onMouseLeave={e => (e.currentTarget.style.background = "none")}>
                        <X size={13} /> Clear All
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* AI Recommendations Section */}
            {recommendations.length > 0 && activeTab === "influencers" && (
              <div style={{ marginBottom: 30, animation: "fadeInUp 0.4s ease" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                  <div style={{ padding: "6px 12px", background: "linear-gradient(135deg, #FFD700, #FFA500)", borderRadius: 20, display: "flex", alignItems: "center", gap: 6, boxShadow: "0 4px 12px rgba(255,215,0,0.3)" }}>
                    <Zap size={14} color="#fff" />
                    <span style={{ color: "#fff", fontWeight: 800, fontSize: "0.75rem", letterSpacing: "0.02em" }}>AI RECOMMENDED</span>
                  </div>
                  <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#1a1a2e", fontSize: "1.1rem", margin: 0 }}>Smart Matches for Your Brand</h3>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
                  {recommendations.slice(0, 3).map(inf => (
                    <div key={`reco-${inf.id}`} style={{ position: "relative" }}>
                      <InfluencerCard inf={inf} navigate={navigate} profileStatus={profileStatus} onSetupNeeded={() => setShowSetup(true)} onToast={toast} />
                      {inf.aiMatchReason && (
                        <div style={{ position: "absolute", bottom: 85, left: 16, right: 16, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(4px)", padding: "8px 12px", borderRadius: 12, borderLeft: "4px solid #FFA500", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", zIndex: 2 }}>
                          <p style={{ margin: 0, fontSize: "0.72rem", color: "#555", fontWeight: 500, fontStyle: "italic", lineHeight: 1.3 }}>
                            ✨ &ldquo;{inf.aiMatchReason}&rdquo;
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div style={{ height: 1.5, background: "linear-gradient(90deg, rgba(108,99,255,0.1), rgba(108,99,255,0.02))", marginTop: 30 }}></div>
              </div>
            )}

            {/* Results header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
              <p style={{ color: "#555", fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: "0.9rem", margin: 0 }}>
                Showing <span style={{ color: "#6C63FF", fontWeight: 700 }}>{filtered.length}</span> influencer{filtered.length !== 1 ? "s" : ""}
                {activeFilterCount > 0 && " matching filters"}{" "}
                <span style={{ color: "#aaa", fontSize: "0.8rem" }}>({influencers.length} total in database)</span>
              </p>
              {/* Legend badges */}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {[
                  { label: "Live Data", color: "#22c55e" },
                  { label: "Database", color: "#6C63FF" },
                ].map(b => (
                  <span key={b.label} style={{ display: "flex", alignItems: "center", gap: 5, background: "#fff", border: `1px solid ${b.color}22`, borderRadius: 20, padding: "3px 10px", fontSize: "0.72rem", color: b.color, fontWeight: 600 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: b.color, display: "inline-block" }} /> {b.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Grid */}
            {influencers.length === 0 ? (
              <div style={{ textAlign: "center", padding: "80px 24px", backgroundColor: "#fff", borderRadius: 24, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
                <div style={{ fontSize: "3.5rem", marginBottom: 14 }}>👥</div>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", color: "#333", fontSize: "1.2rem", marginBottom: 8 }}>No influencers in database yet</h3>
                <p style={{ color: "#888", fontSize: "0.9rem" }}>Invite influencers to register on InfluenceHub to appear here!</p>
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "80px 24px", backgroundColor: "#fff", borderRadius: 24, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
                <div style={{ fontSize: "3rem", marginBottom: 14 }}>🔍</div>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", color: "#333", fontSize: "1.2rem", marginBottom: 8 }}>No results found</h3>
                <p style={{ color: "#888", fontSize: "0.9rem" }}>Try adjusting your search or filters.</p>
              </div>
            ) : (
              <div className="influencer-cards-grid">
                {filtered.map(inf => (
                  <InfluencerCard key={inf.id} inf={inf} navigate={navigate} profileStatus={profileStatus} onSetupNeeded={() => setShowSetup(true)} onToast={toast} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════ */}
        {/* ── CAMPAIGNS TAB ────────────────────────────────────────────── */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        {activeTab === "campaigns" && (
          <div style={{ backgroundColor: "#fff", borderRadius: 20, padding: "24px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid rgba(108,99,255,0.06)", animation: "fadeInUp 0.3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
              <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#1a1a2e", margin: 0, display: "flex", alignItems: "center", gap: 8, fontSize: "1.05rem" }}>
                <span style={{ width: 4, height: 18, backgroundColor: "#6C63FF", borderRadius: 2, display: "inline-block" }} />
                My Campaign Requests
              </h3>
              <button
                onClick={() => navigate("/influencers")}
                style={{ padding: "9px 18px", background: "linear-gradient(135deg,#6C63FF,#a78bfa)", color: "#fff", border: "none", borderRadius: 10, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 7, boxShadow: "0 4px 14px rgba(108,99,255,0.3)" }}>
                <Send size={14} /> New Campaign
              </button>
            </div>

            {/* Sub-tabs */}
            <div style={{ display: "flex", gap: 6, marginBottom: 18, flexWrap: "wrap" }}>
              {(["all","active","pending","accepted","completed","rejected"] as const).map(tab => {
                const count = tab === "all" ? campaigns.length : campaigns.filter(c => (c.status ?? "").toLowerCase() === tab).length;
                return (
                  <button key={tab} className="tab-btn"
                    onClick={() => setCampaignTab(tab)}
                    style={{ padding: "6px 14px", borderRadius: 20, border: "none", background: campaignTab === tab ? "#6C63FF" : "#F5F6FA", color: campaignTab === tab ? "#fff" : "#888", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.75rem", cursor: "pointer", textTransform: "capitalize" }}>
                    {tab} {count > 0 && `(${count})`}
                  </button>
                );
              })}
            </div>

            {/* Table */}
            {!userId ? (
              <p style={{ textAlign: "center", padding: "32px", color: "#aaa", fontSize: "0.9rem" }}>
                Please <span onClick={() => navigate("/login")} style={{ color: "#6C63FF", cursor: "pointer" }}>log in</span> to view your campaigns.
              </p>
            ) : filteredCampaigns.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 24px", color: "#aaa" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>📋</div>
                <p style={{ fontFamily: "'Poppins',sans-serif", color: "#555", fontWeight: 500, margin: "0 0 6px" }}>
                  {campaigns.length === 0 ? "No campaigns yet" : `No "${campaignTab}" campaigns`}
                </p>
                <p style={{ fontSize: "0.85rem", margin: "0 0 20px" }}>
                  {campaigns.length === 0 ? "Head to the Influencers tab to send your first collaboration request." : "Try a different filter above."}
                </p>
                {campaigns.length === 0 && (
                  <button onClick={() => { setActiveTab("influencers"); }}
                    style={{ padding: "11px 24px", background: "linear-gradient(135deg,#6C63FF,#a78bfa)", color: "#fff", border: "none", borderRadius: 12, fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", boxShadow: "0 4px 14px rgba(108,99,255,0.3)" }}>
                    Browse Influencers →
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
                {filteredCampaigns.map((c, i) => (
                  <CampaignInfoCard key={c.id ?? i} campaign={c} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Quick Analytics Banner ─────────────────────────────────────── */}
        <div style={{ marginTop: 24, background: "linear-gradient(135deg,#1a1a2e 0%,#252550 100%)", borderRadius: 20, padding: "24px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20, boxShadow: "0 8px 32px rgba(26,26,46,0.3)" }}>
          <div>
            <p style={{ color: "rgba(255,255,255,0.6)", margin: "0 0 4px", fontSize: "0.82rem" }}>Live Platform Analytics</p>
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, color: "#fff", margin: "0 0 4px", fontSize: "1.05rem" }}>Database auto-synced every 60 seconds</h3>
            <p style={{ color: "rgba(255,255,255,0.5)", margin: 0, fontSize: "0.82rem" }}>
              {influencers.length} influencers · {fmtFollowers(totalFollowers)} total reach · {avgEngagement}% avg. engagement
            </p>
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {platformStats && (
              <>
                <div style={{ textAlign: "center", background: "rgba(255,255,255,0.07)", borderRadius: 12, padding: "12px 20px" }}>
                  <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, color: "#fff", fontSize: "1.3rem", margin: 0 }}>{fmtFollowers(platformStats.total_followers_on_platform ?? 0)}</p>
                  <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.72rem", margin: 0 }}>Platform Reach</p>
                </div>
                <div style={{ textAlign: "center", background: "rgba(255,255,255,0.07)", borderRadius: 12, padding: "12px 20px" }}>
                  <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, color: "#fff", fontSize: "1.3rem", margin: 0 }}>{platformStats.average_engagement_rate ?? 0}%</p>
                  <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.72rem", margin: 0 }}>Avg. Engagement</p>
                </div>
              </>
            )}
            <button
              onClick={() => setActiveTab("influencers")}
              style={{ padding: "12px 22px", background: "linear-gradient(135deg,#6C63FF,#a78bfa)", color: "#fff", border: "none", borderRadius: 12, fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: "0.88rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 14px rgba(108,99,255,0.35)", whiteSpace: "nowrap", alignSelf: "center" }}>
              <LayoutDashboard size={15} /> View All Influencers
            </button>
          </div>
        </div>
      </div>

      {/* ── AI CHAT BOT ─────────────────────────────────────────────────── */}
      <FloatingAIChatBot businessId={userId} />
    </div>
  );
}

// ─── Floating AI Chat Bot Component ──────────────────────────────────────────
function FloatingAIChatBot({ businessId }: { businessId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "model"; content: string }[]>([
    { role: "model", content: "Hello! I'm your InfluenceHub AI Growth Expert. How can I help you scale your business today?" }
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
      const res = await getAIChatResponse(businessId, userMsg, messages);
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
        .chat-bubble-user { background: #6C63FF; color: #fff; border-bottom-right-radius: 4px; align-self: flex-end; }
        .chat-bubble-model { background: #f0f2f5; color: #1a1a2e; border-bottom-left-radius: 4px; align-self: flex-start; }
        .chat-input:focus { outline: none; border-color: #6C63FF !important; }
        .typing-dot { width: 6px; height: 6px; background: #aaa; border-radius: 50%; display: inline-block; animation: bounce 1.4s infinite ease-in-out; }
        @keyframes bounce { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1.0); } }
      `}</style>

      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: "fixed", bottom: 24, right: 24, width: 64, height: 64,
          borderRadius: "50%", background: "linear-gradient(135deg, #6C63FF, #a78bfa)",
          color: "#fff", border: "none", cursor: "pointer", zIndex: 1000,
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 8px 32px rgba(108,99,255,0.4)",
        }}
      >
        {isOpen ? <X size={28} /> : <Sparkles size={28} />}
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 }}
            style={{ position: "absolute", right: 80, background: "#fff", color: "#6C63FF", padding: "8px 16px", borderRadius: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.1)", whiteSpace: "nowrap", border: "1px solid #EEF0FD", fontSize: "0.85rem", fontWeight: 700 }}
          >
            Need growth advice? ✨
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
              height: "min(600px, calc(100vh - 150px))", background: "rgba(255, 255, 255, 0.92)",
              backdropFilter: "blur(12px)", borderRadius: 24, zIndex: 1000,
              boxShadow: "0 24px 60px rgba(0,0,0,0.15)", border: "1px solid rgba(255,255,255,0.5)",
              display: "flex", flexDirection: "column", overflow: "hidden"
            }}
          >
            {/* Header */}
            <div style={{ background: "linear-gradient(135deg, #6C63FF, #a78bfa)", padding: "20px 24px", color: "#fff", display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Bot size={24} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "1rem" }}>AI Strategy Expert</h4>
                <p style={{ margin: 0, fontSize: "0.72rem", opacity: 0.8, display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e" }} /> Online & Ready to Help
                </p>
              </div>
              <button 
                onClick={() => setMessages([{ role: "model", content: "Hello! I'm your InfluenceHub AI Growth Expert. How can I help you scale your business today?" }])}
                style={{ marginLeft: "auto", background: "none", border: "none", color: "#fff", opacity: 0.7, cursor: "pointer", padding: 4 }}
              >
                <Trash2 size={18} />
              </button>
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} style={{ flex: 1, padding: 20, overflowY: "auto", display: "flex", flexDirection: "column", gap: 16 }}>
              {messages.map((m, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }}
                  style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "85%", display: "flex", gap: 8, flexDirection: m.role === "user" ? "row-reverse" : "row" }}
                >
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: m.role === "user" ? "#EEF0FD" : "#6C63FF22", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 4 }}>
                    {m.role === "user" ? <UserIcon size={14} color="#6C63FF" /> : <Bot size={14} color="#6C63FF" />}
                  </div>
                  <div className={`chat-bubble chat-bubble-${m.role}`}>
                    {m.content.split('\n').map((line, idx) => (
                      <p key={idx} style={{ margin: line.trim() ? "0" : "8px 0" }}>{line}</p>
                    ))}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div style={{ alignSelf: "flex-start", background: "#f0f2f5", padding: "12px 16px", borderRadius: "16px 16px 16px 4px", display: "flex", gap: 4 }}>
                  <div className="typing-dot" style={{ animationDelay: "0s" }} />
                  <div className="typing-dot" style={{ animationDelay: "0.2s" }} />
                  <div className="typing-dot" style={{ animationDelay: "0.4s" }} />
                </div>
              )}
            </div>

            {/* Input Area */}
            <div style={{ padding: 20, borderTop: "1px solid #eee", background: "#fff" }}>
              <div style={{ display: "flex", gap: 10, background: "#f5f6fa", padding: "6px 6px 6px 16px", borderRadius: 16, border: "1px solid #eee" }}>
                <input
                  className="chat-input"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSend()}
                  placeholder="Ask about strategy, marketing, growth..."
                  style={{ flex: 1, border: "none", background: "transparent", fontSize: "0.85rem", fontFamily: "'Inter', sans-serif" }}
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  style={{
                    width: 40, height: 40, borderRadius: 12, border: "none",
                    background: input.trim() ? "linear-gradient(135deg, #6C63FF, #a78bfa)" : "#ccc",
                    color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: input.trim() ? "0 4px 12px rgba(108,99,255,0.3)" : "none",
                    transition: "all 0.2s"
                  }}
                >
                  <SendIcon size={18} />
                </button>
              </div>
              <p style={{ margin: "10px 0 0", fontSize: "0.6rem", textAlign: "center", color: "#aaa", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                <i>Ask AI • Powered by InfluenceHub</i>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Campaign Info Card & Tracker ──────────────────────────────────────────────
function CampaignInfoCard({ campaign }: { campaign: any }) {
  const steps = [
    { id: "awaiting_admin", label: "Requested", icon: <Send size={14} /> },
    { id: "admin_vetted", label: "Admin Vetted", icon: <Users size={14} /> },
    { id: "influencer_contacted", label: "Contacting", icon: <SendIcon size={14} /> },
    { id: "influencer_accepted", label: "Inf. Accepted", icon: <CheckCircle size={14} /> },
    { id: "proposal_moved", label: "Final Proposal", icon: <Zap size={14} /> },
    { id: "active", label: "Live", icon: <TrendingUp size={14} /> },
  ];

  const currentIdx = steps.findIndex(s => s.id === (campaign.admin_status || "awaiting_admin"));
  const finalIdx = (campaign.status === "active" || campaign.status === "completed") ? 5 : currentIdx;

  return (
    <div style={{ backgroundColor: "#fafaff", border: "1px solid #eee", borderRadius: 20, padding: 24, animation: "fadeInUp 0.3s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h4 style={{ margin: "0 0 4px", fontFamily: "'Poppins', sans-serif", fontSize: "1.1rem", color: "#1a1a2e" }}>{campaign.title}</h4>
          <p style={{ margin: 0, fontSize: "0.82rem", color: "#888" }}>Budget: <strong style={{ color: "#22c55e" }}>₹{campaign.budget?.toLocaleString()}</strong> · Created: {new Date(campaign.created_at).toLocaleDateString()}</p>
        </div>
        <div style={{ padding: "8px 16px", background: "rgba(108,99,255,0.08)", borderRadius: 12, border: "1px dashed #6C63FF" }}>
          <p style={{ margin: 0, fontSize: "0.85rem", color: "#6C63FF", fontWeight: 700 }}>
            ✨ AI Status: <span style={{ fontWeight: 500, fontStyle: "italic", color: "#555" }}>{campaign.ai_tracker_summary || "Admin is reviewing your request."}</span>
          </p>
        </div>
      </div>

      {/* Visual Tracker */}
      <div style={{ position: "relative", padding: "0 10px" }}>
        <div style={{ position: "absolute", top: 18, left: 24, right: 24, height: 4, backgroundColor: "#eee", borderRadius: 2 }}>
          <div style={{ height: "100%", width: `${(finalIdx / (steps.length - 1)) * 100}%`, backgroundColor: "#6C63FF", transition: "width 1s ease", borderRadius: 2 }} />
        </div>
        
        <div style={{ display: "flex", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
          {steps.map((s, idx) => {
            const isDone = idx <= finalIdx;
            const isCurrent = idx === finalIdx;
            return (
              <div key={s.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: 80 }}>
                <div style={{ 
                  width: 36, height: 36, borderRadius: "50%", 
                  backgroundColor: isDone ? "#6C63FF" : "#fff", 
                  border: isDone ? "none" : "2px solid #eee",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: isDone ? "#fff" : "#ccc",
                  boxShadow: isCurrent ? "0 0 0 6px rgba(108,99,255,0.15)" : "none",
                  transition: "all 0.3s ease"
                }}>
                  {isDone && idx < finalIdx ? <CheckCircle size={18} /> : s.icon}
                </div>
                <p style={{ 
                  margin: 0, fontSize: "0.65rem", fontWeight: isDone ? 700 : 500, 
                  color: isDone ? "#1a1a2e" : "#aaa", textAlign: "center",
                  textTransform: "uppercase", letterSpacing: "0.02em"
                }}>
                  {s.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Inline Influencer Card ────────────────────────────────────────────────────
function InfluencerCard({ inf, navigate, profileStatus, onSetupNeeded, onToast }: {
  inf: any;
  navigate: (path: string) => void;
  profileStatus: string;
  onSetupNeeded: () => void;
  onToast: (msg: string) => void;
}) {
  const engColor = inf.engagementRate >= 5 ? "#22c55e" : inf.engagementRate >= 2 ? "#f59e0b" : "#aaa";

  return (
    <div className="inf-card"
      style={{ backgroundColor: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid rgba(108,99,255,0.06)", display: "flex", flexDirection: "column", cursor: "pointer" }}
      onClick={() => navigate(`/influencers/${inf.id}`)}>
      {/* Top gradient band */}
      <div style={{ height: 72, background: `linear-gradient(135deg, #6C63FF, #a78bfa)`, position: "relative", flexShrink: 0 }}>
        <div style={{ position: "absolute", top: -20, right: -20, width: 100, height: 100, background: "rgba(255,107,107,0.18)", borderRadius: "50%" }} />
      </div>

      {/* Avatar */}
      <div style={{ display: "flex", justifyContent: "center", marginTop: -36, marginBottom: 10, position: "relative", zIndex: 1 }}>
        <div style={{ padding: 3, background: "linear-gradient(135deg,#6C63FF,#FF6B6B)", borderRadius: "50%", boxShadow: "0 4px 16px rgba(108,99,255,0.3)" }}>
          <img src={inf.avatar} alt={inf.name}
            style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", border: "3px solid #fff", display: "block" }} />
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: "0 18px 18px", flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ textAlign: "center", marginBottom: 14 }}>
          <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, color: "#1a1a2e", margin: "0 0 2px", fontSize: "0.95rem" }}>{inf.username}</p>
          <p style={{ color: "#888", fontSize: "0.78rem", margin: "0 0 10px" }}>{inf.name !== inf.username.replace("@", "") ? inf.name : "Influencer"}</p>

          {/* Stats row */}
          <div style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 12 }}>
            <div style={{ background: "#EEF0FD", borderRadius: 10, padding: "6px 14px", textAlign: "center" }}>
              <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, color: "#6C63FF", fontSize: "0.9rem", margin: 0 }}>{inf.followersDisplay}</p>
              <p style={{ color: "#888", fontSize: "0.65rem", margin: 0 }}>Followers</p>
            </div>
            <div style={{ background: "#F0FDF4", borderRadius: 10, padding: "6px 14px", textAlign: "center" }}>
              <p style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, color: engColor, fontSize: "0.9rem", margin: 0 }}>{inf.engagementRate}%</p>
              <p style={{ color: "#888", fontSize: "0.65rem", margin: 0 }}>Engagement</p>
            </div>
          </div>

          {/* Tags */}
          <div style={{ display: "flex", justifyContent: "center", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            <span style={{ background: "#FFF0F0", color: "#FF6B6B", padding: "3px 10px", borderRadius: 20, fontSize: "0.72rem", fontWeight: 600 }}>{inf.category}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 4, background: "#F5F6FA", color: "#888", padding: "3px 10px", borderRadius: 20, fontSize: "0.72rem", fontWeight: 500 }}>
              <MapPin size={11} color="#6C63FF" /> {inf.location}
            </span>
          </div>

          {/* Price */}
          <p style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "#FFFBEB", color: "#f59e0b", padding: "4px 12px", borderRadius: 20, fontSize: "0.75rem", fontWeight: 700, margin: "4px 0 0" }}>
            <IndianRupee size={12} /> ₹{inf.pricePerPost.toLocaleString()} / post
          </p>
        </div>

        {/* Engagement bar */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontSize: "0.68rem", color: "#aaa", fontWeight: 600 }}>ENGAGEMENT</span>
            <span style={{ fontSize: "0.68rem", color: engColor, fontWeight: 700 }}>{inf.engagementRate}%</span>
          </div>
          <div style={{ height: 5, background: "#f0f0f0", borderRadius: 10, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${Math.min(inf.engagementRate * 10, 100)}%`, background: `linear-gradient(90deg, ${engColor}, ${engColor}88)`, borderRadius: 10, transition: "width 0.5s ease" }} />
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
          <button
            onClick={e => { e.stopPropagation(); navigate(`/influencers/${inf.id}`); }}
            style={{ flex: 1, padding: "10px", background: "#F5F6FA", color: "#555", border: "none", borderRadius: 12, fontFamily: "'Inter',sans-serif", fontWeight: 600, fontSize: "0.82rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 5, transition: "background 0.2s" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#EEF0FD")}
            onMouseLeave={e => (e.currentTarget.style.background = "#F5F6FA")}>
            <Eye size={14} /> View
          </button>
          <button
            onClick={e => {
              e.stopPropagation();
              if (profileStatus !== "complete") { onSetupNeeded(); return; }
              navigate(`/influencers/${inf.id}`);
            }}
            style={{ flex: 2, padding: "10px", background: "linear-gradient(135deg,#FF6B6B,#ff8e53)", color: "#fff", border: "none", borderRadius: 12, fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 5, boxShadow: "0 4px 12px rgba(255,107,107,0.3)", transition: "transform 0.2s, box-shadow 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 16px rgba(255,107,107,0.4)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(255,107,107,0.3)"; }}>
            <SendIcon size={13} /> Collaborate
          </button>
        </div>
      </div>
    </div>
  );
}
