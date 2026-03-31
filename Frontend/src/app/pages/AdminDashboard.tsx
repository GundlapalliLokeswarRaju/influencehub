import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Users,
  Briefcase,
  TrendingUp,
  DollarSign,
  Star,
  Activity,
  LogOut,
  Shield,
  BarChart2,
  Eye,
  RefreshCw,
  Zap,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  getAdminDashboard,
  getAdminEarnings,
  getAdminStats,
  getAllUsers,
} from "../../services/api";

// ── helpers ──────────────────────────────────────────────────────────
function StatCard({
  icon,
  label,
  value,
  color,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
  sub?: string;
}) {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 20,
        padding: "24px 28px",
        boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
        display: "flex",
        alignItems: "flex-start",
        gap: 18,
        border: `1px solid ${color}22`,
        transition: "transform 0.2s, box-shadow 0.2s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)";
        (e.currentTarget as HTMLDivElement).style.boxShadow =
          "0 8px 32px rgba(0,0,0,0.12)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLDivElement).style.boxShadow =
          "0 4px 24px rgba(0,0,0,0.07)";
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 14,
          background: `${color}18`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div>
        <div
          style={{ fontSize: "0.8rem", color: "#999", fontWeight: 500, marginBottom: 4 }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: "1.7rem",
            fontWeight: 800,
            color: "#1a1a2e",
            lineHeight: 1.1,
          }}
        >
          {value}
        </div>
        {sub && (
          <div style={{ fontSize: "0.78rem", color: color, marginTop: 4, fontWeight: 500 }}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

function Badge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    pending: { bg: "#FFF3CD", color: "#856404" },
    accepted: { bg: "#D1ECF1", color: "#0c5460" },
    active: { bg: "#D4EDDA", color: "#155724" },
    completed: { bg: "#E8F5E9", color: "#2e7d32" },
    rejected: { bg: "#FDECEA", color: "#b71c1c" },
    business: { bg: "#EDE7F6", color: "#4527a0" },
    influencer: { bg: "#FFF3E0", color: "#e65100" },
    admin: { bg: "#F3E5F5", color: "#6a1b9a" },
    active_user: { bg: "#E3F2FD", color: "#1565c0" },
  };
  const s = map[status] || { bg: "#f0f0f0", color: "#333" };
  return (
    <span
      style={{
        display: "inline-block",
        padding: "3px 10px",
        borderRadius: 20,
        fontSize: "0.75rem",
        fontWeight: 600,
        background: s.bg,
        color: s.color,
        textTransform: "capitalize",
      }}
    >
      {status}
    </span>
  );
}

// ── Main Component ────────────────────────────────────────────────────
export function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<
    "overview" | "users" | "influencers" | "businesses" | "campaigns"
  >("overview");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [dashData, setDashData] = useState<any>(null);
  const [earningsData, setEarningsData] = useState<any>(null);
  const [statsData, setStatsData] = useState<any>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);

  const fetchAll = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [dash, earn, stats, users] = await Promise.all([
        getAdminDashboard(),
        getAdminEarnings(),
        getAdminStats(),
        getAllUsers(),
      ]);
      setDashData(dash);
      setEarningsData(earn);
      setStatsData(stats);
      setAllUsers(users.users || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const tabStyle = (t: string): React.CSSProperties => ({
    padding: "10px 20px",
    borderRadius: 10,
    border: "none",
    cursor: "pointer",
    fontFamily: "'Inter', sans-serif",
    fontWeight: 600,
    fontSize: "0.875rem",
    transition: "all 0.2s",
    background: activeTab === t ? "linear-gradient(135deg,#6C63FF,#a78bfa)" : "transparent",
    color: activeTab === t ? "#fff" : "#888",
    boxShadow: activeTab === t ? "0 4px 14px rgba(108,99,255,0.25)" : "none",
  });

  // Separate users by role
  const influencerUsers = allUsers.filter((u) => u.role === "influencer");
  const businessUsers = allUsers.filter((u) => u.role === "business");

  const ps = dashData?.platform_stats || {};
  const cb = dashData?.campaign_breakdown || {};
  const rm = statsData?.reach_metrics || {};
  const es = earningsData?.earnings_summary || {};

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg,#f0f0ff 0%,#fff5f5 50%,#f0fff4 100%)",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Top bar */}
      <div
        style={{
          background: "rgba(255,255,255,0.9)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid #eee",
          padding: "0 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 64,
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              background: "linear-gradient(135deg,#6C63FF,#a78bfa)",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Zap size={18} color="#fff" fill="#fff" />
          </div>
          <span
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontWeight: 700,
              fontSize: "1.1rem",
              background: "linear-gradient(135deg,#6C63FF,#a78bfa)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            InfluenceHub
          </span>
          <span
            style={{
              marginLeft: 8,
              padding: "2px 10px",
              borderRadius: 20,
              background: "linear-gradient(135deg,#6C63FF22,#a78bfa22)",
              color: "#6C63FF",
              fontSize: "0.72rem",
              fontWeight: 700,
              border: "1px solid #6C63FF33",
            }}
          >
            ADMIN
          </span>
        </div>

        {/* Admin info + logout */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "#333" }}>
              {user?.name || "Admin"}
            </div>
            <div style={{ fontSize: "0.75rem", color: "#999" }}>{user?.email}</div>
          </div>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              background: "linear-gradient(135deg,#6C63FF,#a78bfa)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Shield size={18} color="#fff" />
          </div>
          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 16px",
              border: "1.5px solid #eee",
              borderRadius: 10,
              background: "#fff",
              cursor: "pointer",
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
              fontSize: "0.85rem",
              color: "#666",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#FF6B6B";
              e.currentTarget.style.color = "#FF6B6B";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#eee";
              e.currentTarget.style.color = "#666";
            }}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 32,
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: "'Poppins', sans-serif",
                fontWeight: 800,
                fontSize: "1.8rem",
                margin: 0,
                background: "linear-gradient(135deg,#1a1a2e,#6C63FF)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Admin Dashboard
            </h1>
            <p style={{ margin: "4px 0 0", color: "#999", fontSize: "0.9rem" }}>
              Complete platform overview — all users, influencers, businesses &amp; campaigns
            </p>
          </div>
          <button
            onClick={() => fetchAll(true)}
            disabled={refreshing}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 20px",
              background: "linear-gradient(135deg,#6C63FF,#a78bfa)",
              color: "#fff",
              border: "none",
              borderRadius: 12,
              fontFamily: "'Inter', sans-serif",
              fontWeight: 600,
              fontSize: "0.875rem",
              cursor: refreshing ? "not-allowed" : "pointer",
              opacity: refreshing ? 0.7 : 1,
              boxShadow: "0 4px 14px rgba(108,99,255,0.3)",
            }}
          >
            <RefreshCw size={14} style={{ animation: refreshing ? "spin 1s linear infinite" : "none" }} />
            {refreshing ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: "50%",
                border: "4px solid #f0f0f0",
                borderTop: "4px solid #6C63FF",
                margin: "0 auto 16px",
                animation: "spin 0.8s linear infinite",
              }}
            />
            <p style={{ color: "#999", fontSize: "0.95rem" }}>Loading platform data...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div
              style={{
                display: "flex",
                gap: 6,
                background: "rgba(255,255,255,0.7)",
                backdropFilter: "blur(8px)",
                borderRadius: 14,
                padding: 6,
                marginBottom: 28,
                border: "1px solid #eee",
                flexWrap: "wrap",
              }}
            >
              {(
                [
                  { key: "overview", label: "📊 Overview" },
                  { key: "users", label: "👥 All Users" },
                  { key: "influencers", label: "⭐ Influencers" },
                  { key: "businesses", label: "🏢 Businesses" },
                  { key: "campaigns", label: "🚀 Campaigns" },
                ] as const
              ).map((t) => (
                <button key={t.key} style={tabStyle(t.key)} onClick={() => setActiveTab(t.key)}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* ── OVERVIEW TAB ── */}
            {activeTab === "overview" && (
              <div>
                {/* Stats Grid */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: 20,
                    marginBottom: 28,
                  }}
                >
                  <StatCard
                    icon={<Users size={24} color="#6C63FF" />}
                    label="Total Users"
                    value={ps.total_users ?? 0}
                    color="#6C63FF"
                    sub={`${dashData?.user_breakdown?.influencers ?? 0} influencers · ${dashData?.user_breakdown?.businesses ?? 0} businesses`}
                  />
                  <StatCard
                    icon={<Star size={24} color="#f59e0b" />}
                    label="Influencers"
                    value={ps.total_influencers ?? 0}
                    color="#f59e0b"
                    sub={`${rm.total_followers_on_platform?.toLocaleString() ?? 0} total followers`}
                  />
                  <StatCard
                    icon={<Briefcase size={24} color="#10b981" />}
                    label="Businesses"
                    value={ps.total_businesses ?? 0}
                    color="#10b981"
                    sub="Registered companies"
                  />
                  <StatCard
                    icon={<Activity size={24} color="#FF6B6B" />}
                    label="Total Campaigns"
                    value={ps.total_campaigns ?? 0}
                    color="#FF6B6B"
                    sub={`${cb.active ?? 0} active · ${cb.completed ?? 0} completed`}
                  />
                  <StatCard
                    icon={<DollarSign size={24} color="#8b5cf6" />}
                    label="Platform Earnings"
                    value={`₹${(es.total_earnings ?? 0).toLocaleString()}`}
                    color="#8b5cf6"
                    sub={`${es.completed_campaigns ?? 0} campaigns completed`}
                  />
                  <StatCard
                    icon={<TrendingUp size={24} color="#06b6d4" />}
                    label="Avg Engagement"
                    value={`${rm.average_engagement_rate ?? 0}%`}
                    color="#06b6d4"
                    sub="Across all influencers"
                  />
                </div>

                {/* Campaign breakdown */}
                <div
                  style={{
                    background: "#fff",
                    borderRadius: 20,
                    padding: "24px 28px",
                    boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                    marginBottom: 24,
                  }}
                >
                  <h3
                    style={{
                      fontFamily: "'Poppins', sans-serif",
                      fontWeight: 700,
                      margin: "0 0 20px",
                      color: "#1a1a2e",
                    }}
                  >
                    Campaign Status Breakdown
                  </h3>
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    {Object.entries(cb).map(([status, count]) => (
                      <div
                        key={status}
                        style={{
                          flex: "1 1 120px",
                          textAlign: "center",
                          padding: "16px",
                          background: "#f8f8ff",
                          borderRadius: 14,
                          border: "1px solid #eee",
                        }}
                      >
                        <div
                          style={{
                            fontSize: "1.5rem",
                            fontWeight: 800,
                            color: "#6C63FF",
                            marginBottom: 6,
                          }}
                        >
                          {count as number}
                        </div>
                        <Badge status={status} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Command Center Launch Card */}
                <div
                  onClick={() => navigate("/admin/command-center")}
                  style={{
                    background: "linear-gradient(135deg, #0f0c29 0%, #302b63 60%, #24243e 100%)",
                    borderRadius: 20, padding: "28px 32px", marginBottom: 24, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    gap: 20, flexWrap: "wrap",
                    boxShadow: "0 8px 32px rgba(108,99,255,0.3)",
                    transition: "transform 0.2s, box-shadow 0.2s",
                    position: "relative", overflow: "hidden",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "0 16px 48px rgba(108,99,255,0.4)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 32px rgba(108,99,255,0.3)"; }}
                >
                  <div style={{ position: "absolute", top: -40, right: -40, width: 160, height: 160, borderRadius: "50%", background: "rgba(108,99,255,0.15)", pointerEvents: "none" }} />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,#6C63FF,#FF6B6B)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Shield size={22} color="#fff" />
                      </div>
                      <div>
                        <p style={{ margin: 0, color: "rgba(255,255,255,0.55)", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>AI Powered</p>
                        <h3 style={{ margin: 0, color: "#fff", fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: "1.2rem" }}>Command Center</h3>
                      </div>
                    </div>
                    <p style={{ margin: 0, color: "rgba(255,255,255,0.6)", fontSize: "0.85rem", maxWidth: 480, lineHeight: 1.6 }}>
                      Manage all collaboration requests. View business ↔ influencer match details, advance workflow stages with one click, and let AI generate live status updates automatically.
                    </p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 14, padding: "12px 22px", color: "#fff", fontWeight: 700, fontSize: "0.9rem", whiteSpace: "nowrap" }}>
                    Open Center <ChevronRight size={18} />
                  </div>
                </div>

                {/* Growth banner */}
                <div
                  style={{
                    background: "linear-gradient(135deg,#6C63FF 0%,#a78bfa 100%)",
                    borderRadius: 20,
                    padding: "24px 32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.85rem", marginBottom: 4 }}>
                      Platform Status
                    </div>
                    <div style={{ color: "#fff", fontWeight: 700, fontSize: "1.2rem" }}>
                      {statsData?.growth_indicators?.status ?? "Developing"}
                    </div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.85rem", marginBottom: 4 }}>
                      Estimated Monthly Reach
                    </div>
                    <div style={{ color: "#fff", fontWeight: 800, fontSize: "1.4rem" }}>
                      {(rm.estimated_monthly_reach ?? 0).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.85rem", marginBottom: 4 }}>
                      Avg per Campaign
                    </div>
                    <div style={{ color: "#fff", fontWeight: 800, fontSize: "1.4rem" }}>
                      ₹{(es.average_per_campaign ?? 0).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── ALL USERS TAB ── */}
            {activeTab === "users" && (
              <div>
                <div
                  style={{
                    background: "#fff",
                    borderRadius: 20,
                    padding: "24px 28px",
                    boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                  }}
                >
                  <h3
                    style={{
                      fontFamily: "'Poppins', sans-serif",
                      fontWeight: 700,
                      margin: "0 0 20px",
                      color: "#1a1a2e",
                    }}
                  >
                    All Registered Users ({allUsers.length})
                  </h3>
                  {allUsers.length === 0 ? (
                    <p style={{ color: "#999", textAlign: "center", padding: "40px 0" }}>
                      No users registered yet.
                    </p>
                  ) : (
                    <div style={{ overflowX: "auto" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
                        <thead>
                          <tr style={{ borderBottom: "2px solid #f0f0ff" }}>
                            {["Name", "Email", "Role", "Status", "Joined"].map((h) => (
                              <th
                                key={h}
                                style={{
                                  textAlign: "left",
                                  padding: "10px 14px",
                                  color: "#666",
                                  fontWeight: 600,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {allUsers.map((u, i) => (
                            <tr
                              key={u.id || i}
                              style={{
                                borderBottom: "1px solid #f5f5f5",
                                transition: "background 0.15s",
                              }}
                              onMouseEnter={(e) =>
                                ((e.currentTarget as HTMLTableRowElement).style.background = "#f8f8ff")
                              }
                              onMouseLeave={(e) =>
                                ((e.currentTarget as HTMLTableRowElement).style.background = "transparent")
                              }
                            >
                              <td style={{ padding: "12px 14px", fontWeight: 600, color: "#1a1a2e" }}>
                                {u.name || "—"}
                              </td>
                              <td style={{ padding: "12px 14px", color: "#666" }}>{u.email}</td>
                              <td style={{ padding: "12px 14px" }}>
                                <Badge status={u.role} />
                              </td>
                              <td style={{ padding: "12px 14px" }}>
                                <Badge status={u.status === "active" ? "active_user" : u.status} />
                              </td>
                              <td style={{ padding: "12px 14px", color: "#999", fontSize: "0.8rem" }}>
                                {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── INFLUENCERS TAB ── */}
            {activeTab === "influencers" && (
              <div>
                <div
                  style={{
                    background: "#fff",
                    borderRadius: 20,
                    padding: "24px 28px",
                    boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                  }}
                >
                  <h3
                    style={{
                      fontFamily: "'Poppins', sans-serif",
                      fontWeight: 700,
                      margin: "0 0 20px",
                      color: "#1a1a2e",
                    }}
                  >
                    Influencer Accounts ({influencerUsers.length})
                  </h3>
                  {influencerUsers.length === 0 ? (
                    <p style={{ color: "#999", textAlign: "center", padding: "40px 0" }}>
                      No influencer accounts yet.
                    </p>
                  ) : (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                        gap: 16,
                      }}
                    >
                      {influencerUsers.map((u, i) => (
                        <div
                          key={u.id || i}
                          style={{
                            padding: "20px",
                            borderRadius: 16,
                            border: "1.5px solid #FFF3E0",
                            background: "linear-gradient(135deg,#FFFDE7,#FFF3E0)",
                            transition: "transform 0.2s",
                          }}
                          onMouseEnter={(e) =>
                            ((e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)")
                          }
                          onMouseLeave={(e) =>
                            ((e.currentTarget as HTMLDivElement).style.transform = "translateY(0)")
                          }
                        >
                          <div
                            style={{
                              width: 44,
                              height: 44,
                              borderRadius: "50%",
                              background: "linear-gradient(135deg,#f59e0b,#fbbf24)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              marginBottom: 12,
                            }}
                          >
                            <Star size={20} color="#fff" />
                          </div>
                          <div style={{ fontWeight: 700, color: "#1a1a2e", marginBottom: 4 }}>
                            {u.name || "Unnamed Influencer"}
                          </div>
                          <div style={{ fontSize: "0.8rem", color: "#666", marginBottom: 10 }}>
                            {u.email}
                          </div>
                          <Badge status="influencer" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── BUSINESSES TAB ── */}
            {activeTab === "businesses" && (
              <div>
                <div
                  style={{
                    background: "#fff",
                    borderRadius: 20,
                    padding: "24px 28px",
                    boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                  }}
                >
                  <h3
                    style={{
                      fontFamily: "'Poppins', sans-serif",
                      fontWeight: 700,
                      margin: "0 0 20px",
                      color: "#1a1a2e",
                    }}
                  >
                    Business Accounts ({businessUsers.length})
                  </h3>
                  {businessUsers.length === 0 ? (
                    <p style={{ color: "#999", textAlign: "center", padding: "40px 0" }}>
                      No business accounts yet.
                    </p>
                  ) : (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                        gap: 16,
                      }}
                    >
                      {businessUsers.map((u, i) => (
                        <div
                          key={u.id || i}
                          style={{
                            padding: "20px",
                            borderRadius: 16,
                            border: "1.5px solid #EDE7F6",
                            background: "linear-gradient(135deg,#F3E5F5,#EDE7F6)",
                            transition: "transform 0.2s",
                          }}
                          onMouseEnter={(e) =>
                            ((e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)")
                          }
                          onMouseLeave={(e) =>
                            ((e.currentTarget as HTMLDivElement).style.transform = "translateY(0)")
                          }
                        >
                          <div
                            style={{
                              width: 44,
                              height: 44,
                              borderRadius: "50%",
                              background: "linear-gradient(135deg,#8b5cf6,#a78bfa)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              marginBottom: 12,
                            }}
                          >
                            <Briefcase size={20} color="#fff" />
                          </div>
                          <div style={{ fontWeight: 700, color: "#1a1a2e", marginBottom: 4 }}>
                            {u.name || "Unnamed Business"}
                          </div>
                          <div style={{ fontSize: "0.8rem", color: "#666", marginBottom: 10 }}>
                            {u.email}
                          </div>
                          <Badge status="business" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── CAMPAIGNS TAB ── */}
            {activeTab === "campaigns" && (
              <div>
                <div
                  style={{
                    background: "#fff",
                    borderRadius: 20,
                    padding: "24px 28px",
                    boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                  }}
                >
                  <h3
                    style={{
                      fontFamily: "'Poppins', sans-serif",
                      fontWeight: 700,
                      margin: "0 0 20px",
                      color: "#1a1a2e",
                    }}
                  >
                    Campaign Analytics
                  </h3>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                      gap: 16,
                      marginBottom: 24,
                    }}
                  >
                    {Object.entries(cb).map(([status, count]) => (
                      <div
                        key={status}
                        style={{
                          padding: "20px",
                          borderRadius: 16,
                          background: "#f8f8ff",
                          border: "1.5px solid #eee",
                          textAlign: "center",
                        }}
                      >
                        <div
                          style={{ fontSize: "2rem", fontWeight: 800, color: "#6C63FF", marginBottom: 8 }}
                        >
                          {count as number}
                        </div>
                        <Badge status={status} />
                      </div>
                    ))}
                  </div>

                  {/* Top earning campaigns */}
                  {earningsData?.top_campaigns?.length > 0 && (
                    <>
                      <h4 style={{ fontWeight: 700, color: "#1a1a2e", marginBottom: 12 }}>
                        Top Earning Campaigns
                      </h4>
                      <div style={{ overflowX: "auto" }}>
                        <table
                          style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}
                        >
                          <thead>
                            <tr style={{ borderBottom: "2px solid #f0f0ff" }}>
                              {["Campaign ID", "Title", "Amount"].map((h) => (
                                <th
                                  key={h}
                                  style={{
                                    textAlign: "left",
                                    padding: "10px 14px",
                                    color: "#666",
                                    fontWeight: 600,
                                  }}
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {earningsData.top_campaigns.map((c: any, i: number) => (
                              <tr
                                key={i}
                                style={{ borderBottom: "1px solid #f5f5f5" }}
                                onMouseEnter={(e) =>
                                  ((e.currentTarget as HTMLTableRowElement).style.background = "#f8f8ff")
                                }
                                onMouseLeave={(e) =>
                                  ((e.currentTarget as HTMLTableRowElement).style.background = "transparent")
                                }
                              >
                                <td style={{ padding: "12px 14px", color: "#999", fontFamily: "monospace", fontSize: "0.8rem" }}>
                                  {c.campaign_id?.slice(0, 12)}...
                                </td>
                                <td style={{ padding: "12px 14px", fontWeight: 600, color: "#1a1a2e" }}>
                                  {c.title || "—"}
                                </td>
                                <td style={{ padding: "12px 14px", color: "#8b5cf6", fontWeight: 700 }}>
                                  ₹{c.amount?.toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}

                  {(earningsData?.top_campaigns?.length ?? 0) === 0 && (
                    <p style={{ color: "#999", textAlign: "center", padding: "40px 0" }}>
                      No completed campaigns yet.
                    </p>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 600px) {
          table { font-size: 0.78rem; }
        }
      `}</style>
    </div>
  );
}
