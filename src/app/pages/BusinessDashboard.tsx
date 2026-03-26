import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Search, TrendingUp, Users, Briefcase, ChevronDown,
  Eye, BarChart2, IndianRupee, Loader2, RefreshCw, AlertTriangle,
} from "lucide-react";
import {
  getInfluencersForBusiness,
  getMyCampaigns,
  getAdminDashboard,
} from "../../services/api";

const filterCategories = ["All", "Food", "Fitness", "Fashion", "Travel", "Beauty", "Technology", "Lifestyle"];
const followerRanges   = ["All", "Under 50K", "50K - 100K", "100K - 500K", "500K+"];
const budgetRanges     = ["All", "Under ₹5000", "₹5000 - ₹10000", "₹10000 - ₹20000", "₹20000+"];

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

function normaliseInfluencer(data: any) {
  const followers: number = data.followers ?? 0;
  let followersDisplay = `${followers}`;
  if (followers >= 1_000_000) followersDisplay = `${(followers / 1_000_000).toFixed(1)}M`;
  else if (followers >= 1_000) followersDisplay = `${(followers / 1_000).toFixed(0)}K`;
  return {
    id: data.id,
    username: data.instagram_username?.startsWith("@") ? data.instagram_username : `@${data.instagram_username ?? "unknown"}`,
    name: data.name ?? data.instagram_username ?? "Influencer",
    avatar: data.avatar_url ?? `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(data.instagram_username ?? "inf")}`,
    followers,
    followersDisplay,
    category: data.category ?? "General",
    location: data.location ?? "India",
    engagementRate: data.engagement_rate ?? 0,
    pricePerPost: data.price_per_post ?? 0,
  };
}

export function BusinessDashboard() {
  const navigate  = useNavigate();
  const [category, setCategory]   = useState("All");
  const [followers, setFollowers] = useState("All");
  const [budget, setBudget]       = useState("All");
  const [activeTab, setActiveTab] = useState<"all" | "active" | "pending" | "completed" | "accepted" | "rejected">("all");

  // API state
  const [recommended, setRecommended]   = useState<any[]>([]);
  const [campaigns,   setCampaigns]     = useState<any[]>([]);
  const [platformStats, setPlatformStats] = useState<any>(null);
  const [loading,   setLoading]         = useState(true);
  const [error,     setError]           = useState("");

  const userId = localStorage.getItem("user_id") ?? "";
  const userName = localStorage.getItem("name") ?? "Business";

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    setLoading(true);
    setError("");
    try {
      const [infRes, statsRes] = await Promise.all([
        getInfluencersForBusiness({ limit: 5 }),
        getAdminDashboard().catch(() => null),
      ]);
      setRecommended((infRes.influencers ?? []).map(normaliseInfluencer));
      if (statsRes) setPlatformStats(statsRes.platform_stats);

      if (userId) {
        const campRes = await getMyCampaigns(userId, "business").catch(() => ({ campaigns: [] }));
        setCampaigns(campRes.campaigns ?? []);
      }
    } catch (e: any) {
      setError(e.message ?? "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  const filteredCampaigns = campaigns.filter(c => {
    if (activeTab === "all") return true;
    return (c.status ?? "").toLowerCase() === activeTab;
  });

  const stats = [
    { label: "Total Campaigns",    value: String(campaigns.length),                   icon: <Briefcase size={22} color="#6C63FF" />,    bg: "#EEF0FD",  change: "Your campaigns" },
    { label: "Active Influencers", value: String(recommended.length),                  icon: <Users size={22} color="#FF6B6B" />,        bg: "#FFF0F0",  change: "In platform" },
    { label: "Platform Campaigns", value: String(platformStats?.total_campaigns ?? "—"), icon: <IndianRupee size={22} color="#f59e0b" />, bg: "#FFFBEB",  change: "All campaigns" },
    { label: "Avg. Engagement",    value: "—",                                         icon: <TrendingUp size={22} color="#22c55e" />,   bg: "#F0FDF4",  change: "Track via campaigns" },
  ];

  const selectStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 32px 10px 14px",
    borderRadius: 10,
    border: "1.5px solid #e5e7eb",
    backgroundColor: "#F5F6FA",
    color: "#333",
    fontFamily: "'Inter', sans-serif",
    fontSize: "0.88rem",
    fontWeight: 500,
    appearance: "none",
    cursor: "pointer",
    outline: "none",
    transition: "border-color 0.2s",
  };

  if (loading) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, backgroundColor: "#F5F6FA" }}>
        <Loader2 size={44} color="#6C63FF" style={{ animation: "spin 1s linear infinite" }} />
        <p style={{ color: "#888", fontFamily: "'Inter', sans-serif" }}>Loading your dashboard…</p>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "#F5F6FA", minHeight: "100vh", fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-header-inner">
          <div>
            <p style={{ color: "rgba(255,255,255,0.75)", margin: "0 0 4px", fontSize: "0.88rem" }}>
              Welcome back, {userName} 👋
            </p>
            <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#fff", fontSize: "clamp(1.4rem, 3vw, 2rem)", margin: 0 }}>
              Business Dashboard
            </h1>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button onClick={fetchAll} style={{ padding: "11px 16px", background: "rgba(255,255,255,0.18)", backdropFilter: "blur(8px)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 12, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.9rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              <RefreshCw size={16} /> Refresh
            </button>
            <button onClick={() => navigate("/influencers")} style={{ padding: "11px 22px", background: "linear-gradient(135deg, #FF6B6B, #ff8e53)", color: "#fff", border: "none", borderRadius: 12, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.9rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 14px rgba(255,107,107,0.35)", whiteSpace: "nowrap" }}>
              <Search size={16} /> Find Influencers
            </button>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div style={{ margin: "0 auto", padding: "12px 24px", display: "flex", alignItems: "center", gap: 10, backgroundColor: "#FFF0F0", color: "#d32f2f", borderBottom: "1px solid rgba(211,47,47,0.2)" }}>
          <AlertTriangle size={18} /> {error}
        </div>
      )}

      {/* Body */}
      <div className="dashboard-body">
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

        {/* Search section */}
        <div style={{ backgroundColor: "#fff", borderRadius: 20, padding: "20px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", marginBottom: 24, border: "1px solid rgba(108,99,255,0.06)" }}>
          <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#1a1a2e", marginBottom: 16, display: "flex", alignItems: "center", gap: 8, fontSize: "1rem" }}>
            <span style={{ width: 4, height: 18, backgroundColor: "#6C63FF", borderRadius: 2, display: "inline-block" }} />
            Search Influencers
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, alignItems: "end" }}>
            {[
              { label: "Category", value: category,  setter: setCategory,  options: filterCategories },
              { label: "Followers", value: followers, setter: setFollowers, options: followerRanges },
              { label: "Budget",    value: budget,    setter: setBudget,    options: budgetRanges },
            ].map(({ label, value, setter, options }) => (
              <div key={label}>
                <label style={{ display: "block", fontSize: "0.7rem", fontWeight: 700, color: "#999", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</label>
                <div style={{ position: "relative" }}>
                  <select value={value} onChange={e => setter(e.target.value)} style={selectStyle}>
                    {options.map(o => <option key={o}>{o}</option>)}
                  </select>
                  <ChevronDown size={13} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "#888", pointerEvents: "none" }} />
                </div>
              </div>
            ))}
            <button onClick={() => navigate("/influencers")} style={{ padding: "10px 22px", background: "linear-gradient(135deg, #6C63FF, #a78bfa)", color: "#fff", border: "none", borderRadius: 10, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.88rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 7, boxShadow: "0 4px 14px rgba(108,99,255,0.3)", whiteSpace: "nowrap", justifyContent: "center" }}>
              <Search size={15} /> Search
            </button>
          </div>
        </div>

        {/* Two-column: recommended + campaigns */}
        <div className="dashboard-two-col">
          {/* Recommended Influencers — from API */}
          <div style={{ backgroundColor: "#fff", borderRadius: 20, padding: "20px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid rgba(108,99,255,0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#1a1a2e", margin: 0, display: "flex", alignItems: "center", gap: 8, fontSize: "1rem" }}>
                <span style={{ width: 4, height: 18, backgroundColor: "#FF6B6B", borderRadius: 2, display: "inline-block" }} />
                Registered Influencers
              </h3>
              <button onClick={() => navigate("/influencers")} style={{ color: "#6C63FF", background: "none", border: "none", cursor: "pointer", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.82rem", padding: 0, minHeight: "auto" }}>
                View All →
              </button>
            </div>

            {recommended.length === 0 ? (
              <div style={{ textAlign: "center", padding: "28px", color: "#aaa" }}>
                <div style={{ fontSize: "2rem", marginBottom: 8 }}>👥</div>
                <p style={{ fontSize: "0.85rem", margin: 0 }}>No influencers registered yet.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {recommended.map(inf => (
                  <div
                    key={inf.id}
                    style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px", borderRadius: 14, backgroundColor: "#F5F6FA", transition: "background 0.2s", cursor: "pointer" }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#EEF0FD")}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = "#F5F6FA")}
                    onClick={() => navigate(`/influencers/${inf.id}`)}
                  >
                    <img src={inf.avatar} alt={inf.name} style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
                    <div style={{ flex: 1, overflow: "hidden" }}>
                      <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#333", margin: 0, fontSize: "0.88rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{inf.username}</p>
                      <p style={{ color: "#888", fontSize: "0.75rem", margin: "1px 0 0" }}>{inf.followersDisplay} · {inf.category}</p>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <p style={{ color: "#22c55e", fontSize: "0.8rem", fontWeight: 600, margin: 0 }}>{inf.engagementRate}%</p>
                      <p style={{ color: "#aaa", fontSize: "0.68rem", margin: "1px 0 0" }}>engagement</p>
                    </div>
                    <button
                      style={{ padding: "6px 12px", backgroundColor: "#FF6B6B", color: "#fff", border: "none", borderRadius: 8, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.75rem", cursor: "pointer", flexShrink: 0, minHeight: "auto" }}
                      onClick={e => { e.stopPropagation(); navigate(`/influencers/${inf.id}`); }}
                    >
                      View
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* My Campaigns — from API */}
          <div style={{ backgroundColor: "#fff", borderRadius: 20, padding: "20px", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid rgba(108,99,255,0.06)" }}>
            <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#1a1a2e", marginBottom: 14, display: "flex", alignItems: "center", gap: 8, fontSize: "1rem" }}>
              <span style={{ width: 4, height: 18, backgroundColor: "#6C63FF", borderRadius: 2, display: "inline-block" }} />
              My Campaigns
            </h3>

            {/* Tabs */}
            <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
              {(["all", "active", "pending", "accepted", "completed", "rejected"] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{ padding: "6px 14px", borderRadius: 8, border: "none", backgroundColor: activeTab === tab ? "#6C63FF" : "#F5F6FA", color: activeTab === tab ? "#fff" : "#888", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.75rem", cursor: "pointer", textTransform: "capitalize", transition: "all 0.2s", minHeight: "auto" }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {!userId ? (
              <div style={{ textAlign: "center", padding: "28px", color: "#aaa" }}>
                <p style={{ fontSize: "0.85rem" }}>Please <a onClick={() => navigate("/login")} style={{ color: "#6C63FF", cursor: "pointer" }}>log in</a> to view your campaigns.</p>
              </div>
            ) : (
              <div style={{ overflowX: "auto", borderRadius: 12 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 440 }}>
                  <thead>
                    <tr>
                      {["Campaign", "Budget", "Status", "Action"].map(h => (
                        <th key={h} style={{ padding: "9px 10px", textAlign: "left", fontSize: "0.68rem", fontWeight: 700, color: "#aaa", letterSpacing: "0.05em", textTransform: "uppercase", borderBottom: "1px solid #f0f0f0", whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCampaigns.map((c, i) => {
                      const sc = statusColors(c.status);
                      return (
                        <tr key={c.id ?? i} style={{ borderBottom: i < filteredCampaigns.length - 1 ? "1px solid #f8f8f8" : "none", transition: "background 0.15s" }} onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#fafafa")} onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}>
                          <td style={{ padding: "11px 10px", fontSize: "0.85rem", color: "#333", fontWeight: 500 }}>{c.title ?? "Untitled"}</td>
                          <td style={{ padding: "11px 10px", fontSize: "0.85rem", color: "#555", fontWeight: 600 }}>₹{(c.budget ?? 0).toLocaleString()}</td>
                          <td style={{ padding: "11px 10px" }}>
                            <span style={{ backgroundColor: sc.bg, color: sc.color, padding: "3px 10px", borderRadius: 20, fontSize: "0.72rem", fontWeight: 700, whiteSpace: "nowrap", textTransform: "capitalize" }}>
                              {c.status === "active" && "● "}{c.status ?? "unknown"}
                            </span>
                          </td>
                          <td style={{ padding: "11px 10px" }}>
                            <button style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", borderRadius: 8, border: "1.5px solid #6C63FF", backgroundColor: "transparent", color: "#6C63FF", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.75rem", cursor: "pointer", minHeight: "auto" }}>
                              <Eye size={12} /> View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filteredCampaigns.length === 0 && (
                  <div style={{ textAlign: "center", padding: "28px", color: "#aaa", fontSize: "0.85rem" }}>
                    {campaigns.length === 0 ? "You haven't created any campaigns yet." : `No campaigns with "${activeTab}" status.`}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
