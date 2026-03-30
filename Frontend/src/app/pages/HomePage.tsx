import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Search, Star, Users, Award, ArrowRight, ChevronDown,
  CheckCircle, Megaphone, Rocket, TrendingUp, Zap, Shield, Play, Loader2
} from "lucide-react";
import { getInfluencersForBusiness, getAdminStats } from "../../services/api";
import { InfluencerCard } from "../components/InfluencerCard";
import { DemoModal } from "../components/DemoModal";

const HERO_BG = "/images/hero-bg.jpg";

const steps = [
  {
    icon: <Search size={26} color="#6C63FF" />,
    title: "Search Influencers",
    description:
      "Browse verified influencers in our database. Filter by category, budget, followers, and location to find your perfect match.",
    bg: "#EEF0FD",
    num: "01",
    accent: "#6C63FF",
  },
  {
    icon: <Megaphone size={26} color="#FF6B6B" />,
    title: "Send Campaign Request",
    description:
      "Send personalized collaboration requests directly to influencers. Define your campaign goals, budget, and timeline with ease.",
    bg: "#FFF0F0",
    num: "02",
    accent: "#FF6B6B",
  },
  {
    icon: <Rocket size={26} color="#22c55e" />,
    title: "Promote Your Business",
    description:
      "Watch your brand grow as influencers create authentic content. Track performance metrics and campaign ROI in real time.",
    bg: "#F0FDF4",
    num: "03",
    accent: "#22c55e",
  },
];

const whyUs = [
  { icon: <Shield size={24} color="#6C63FF" />, title: "Verified Creators", desc: "All influencers are identity-verified with authentic follower metrics.", bg: "#EEF0FD" },
  { icon: <TrendingUp size={24} color="#FF6B6B" />, title: "Real-Time Analytics", desc: "Track campaign performance with live ROI dashboards.", bg: "#FFF0F0" },
  { icon: <Zap size={24} color="#f59e0b" />, title: "Instant Matching", desc: "AI-powered matching finds your perfect creator in seconds.", bg: "#FFFBEB" },
  { icon: <CheckCircle size={24} color="#22c55e" />, title: "Guaranteed Results", desc: "Money-back guarantee if campaigns don't meet set milestones.", bg: "#F0FDF4" },
];

const categoryOptions = ["All Categories", "Food", "Fitness", "Fashion", "Travel", "Beauty", "Technology", "Lifestyle"];
const budgetOptions   = ["Any Budget", "Under ₹5000", "₹5000 - ₹10000", "₹10000 - ₹20000", "₹20000+"];
const followerOptions = ["Any Followers", "Under 50K", "50K - 100K", "100K - 500K", "500K+"];

function normalise(data: any) {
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
    bio: data.bio ?? "",
    posts: [],
  };
}

export function HomePage() {
  const navigate = useNavigate();
  const [category, setCategory] = useState(categoryOptions[0]);
  const [budget, setBudget] = useState(budgetOptions[0]);
  const [followers, setFollowers] = useState(followerOptions[0]);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  // Live data
  const [featuredInfluencers, setFeaturedInfluencers] = useState<any[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [platformStats, setPlatformStats] = useState<{
    total_influencers: number;
    total_followers: number;
    avg_engagement: number;
    total_campaigns: number;
  } | null>(null);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Load featured influencers from API
    getInfluencersForBusiness({ limit: 3 })
      .then(res => setFeaturedInfluencers((res.influencers ?? []).map(normalise)))
      .catch(() => {})
      .finally(() => setLoadingFeatured(false));

    // Load platform stats
    getAdminStats()
      .then(res => {
        setPlatformStats({
          total_influencers: res.reach_metrics.total_influencers,
          total_followers: res.reach_metrics.total_followers_on_platform,
          avg_engagement: res.reach_metrics.average_engagement_rate,
          total_campaigns: res.campaign_metrics?.total_campaigns ?? 0,
        });
      })
      .catch(() => {});
  }, []);

  // Build dynamic stats using live data, fallback to display dashes while loading
  const stats = [
    { label: "Influencers",       value: platformStats ? `${platformStats.total_influencers.toLocaleString()}` : "—",        icon: <Users size={22} color="#6C63FF" /> },
    { label: "Campaigns",         value: platformStats ? `${platformStats.total_campaigns.toLocaleString()}` : "—",           icon: <CheckCircle size={22} color="#FF6B6B" /> },
    { label: "Avg. Engagement",   value: platformStats ? `${platformStats.avg_engagement.toFixed(1)}%` : "—",                icon: <Star size={22} color="#f59e0b" /> },
    { label: "Total Reach",       value: platformStats ? `${(platformStats.total_followers / 1_000_000).toFixed(1)}M` : "—", icon: <Award size={22} color="#22c55e" /> },
  ];

  const selectStyle: React.CSSProperties = {
    width: "100%",
    padding: "11px 36px 11px 14px",
    borderRadius: 10,
    border: "1.5px solid #e5e7eb",
    backgroundColor: "#F5F6FA",
    color: "#333",
    fontFamily: "'Inter', sans-serif",
    fontSize: "0.9rem",
    fontWeight: 500,
    appearance: "none",
    cursor: "pointer",
    outline: "none",
    transition: "border-color 0.2s",
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (category !== "All Categories") params.set("category", category);
    if (budget !== "Any Budget") params.set("budget", budget);
    if (followers !== "Any Followers") params.set("followers", followers);
    navigate(`/influencers?${params.toString()}`);
  };

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* ===== HERO ===== */}
      <section className="hero-section">
        <div className="hero-bg" style={{ backgroundImage: `url(${HERO_BG})`, filter: "brightness(0.3)" }} />
        <div className="hero-overlay" />
        <div className="hero-deco-1" />
        <div className="hero-deco-2" />

        <div className="hero-content">
          <div className="hero-inner" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
            <div style={{ maxWidth: 840, marginBottom: 40, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div className="hero-badge animate-fade-in-up">
                <Star size={12} color="#f59e0b" fill="#f59e0b" />
                #1 Influencer Marketing Platform in India
              </div>
              <h1 className="hero-title animate-fade-in-up animate-delay-1" style={{ maxWidth: "none" }}>
                Connect Your Business with{" "}
                <span className="hero-title-accent">Instagram Influencers</span>
              </h1>
              <p className="hero-subtitle animate-fade-in-up animate-delay-2" style={{ maxWidth: 700 }}>
                Find the right influencers to promote your brand. Connect with verified creators
                and launch campaigns that deliver real results.
              </p>

              <div className="animate-fade-in-up animate-delay-3" style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center", marginBottom: 32 }}>
                <button
                  onClick={() => navigate("/influencers")}
                  style={{
                    padding: "16px 36px",
                    background: "linear-gradient(135deg, #ff6b6b, #ff8e53)",
                    color: "#fff",
                    border: "none",
                    borderRadius: 14,
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 700,
                    fontSize: "1rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    boxShadow: "0 12px 32px rgba(255,107,107,0.45)",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    whiteSpace: "nowrap",
                    position: "relative",
                    overflow: "hidden",
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-4px) scale(1.05)";
                    (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 16px 40px rgba(255,107,107,0.55)";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0) scale(1)";
                    (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 12px 32px rgba(255,107,107,0.45)";
                  }}
                >
                  <Search size={18} />
                  Find Influencers
                </button>
                <button
                  onClick={() => setIsDemoOpen(true)}
                  style={{
                    padding: "16px 36px",
                    background: "rgba(255,255,255,0.15)",
                    backdropFilter: "blur(12px)",
                    color: "#fff",
                    border: "2px solid rgba(255,255,255,0.5)",
                    borderRadius: 14,
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 600,
                    fontSize: "1rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    whiteSpace: "nowrap",
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.25)";
                    (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-4px)";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.15)";
                    (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                  }}
                >
                  <Play size={18} fill="#fff" />
                  Watch Demo
                </button>
              </div>
            </div>

            {/* Search Card */}
            <div className="hero-search-card animate-fade-in-up animate-delay-4 animate-float" style={{ width: "100%", margin: "0 auto" }}>
              <p className="hero-search-title">Find Your Perfect Influencer</p>
              <div className="hero-search-grid">
                <div className="form-field">
                  <label className="form-label">Category</label>
                  <div style={{ position: "relative" }}>
                    <select value={category} onChange={e => setCategory(e.target.value)} style={selectStyle}>
                      {categoryOptions.map(c => <option key={c}>{c}</option>)}
                    </select>
                    <ChevronDown size={14} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "#888", pointerEvents: "none" }} />
                  </div>
                </div>
                <div className="form-field">
                  <label className="form-label">Budget</label>
                  <div style={{ position: "relative" }}>
                    <select value={budget} onChange={e => setBudget(e.target.value)} style={selectStyle}>
                      {budgetOptions.map(b => <option key={b}>{b}</option>)}
                    </select>
                    <ChevronDown size={14} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "#888", pointerEvents: "none" }} />
                  </div>
                </div>
                <div className="form-field">
                  <label className="form-label">Followers Range</label>
                  <div style={{ position: "relative" }}>
                    <select value={followers} onChange={e => setFollowers(e.target.value)} style={selectStyle}>
                      {followerOptions.map(f => <option key={f}>{f}</option>)}
                    </select>
                    <ChevronDown size={14} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "#888", pointerEvents: "none" }} />
                  </div>
                </div>
                <button
                  onClick={handleSearch}
                  style={{
                    padding: "11px 24px",
                    background: "linear-gradient(135deg, #6366f1, #a78bfa)",
                    color: "#fff",
                    border: "none",
                    borderRadius: 10,
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    boxShadow: "0 8px 24px rgba(99, 102, 241, 0.35)",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    whiteSpace: "nowrap",
                    alignSelf: "end",
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
                    (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 12px 32px rgba(99, 102, 241, 0.45)";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                    (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 24px rgba(99, 102, 241, 0.35)";
                  }}
                >
                  <Search size={16} />
                  Search
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== LIVE STATS BAR ===== */}
      <section className="stats-bar" style={{ position: "relative", overflow: "hidden", background: "linear-gradient(135deg, #f8f9fc 0%, #faf5ff 100%)", padding: "40px 0", borderBottom: "1px solid rgba(99, 102, 241, 0.1)" }}>
        <div className="container">
          <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24 }}>
            {stats.map((stat, idx) => (
              <div
                key={stat.label}
                className="stat-card stagger-item animate-fade-in-up"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "20px 24px",
                  background: "white",
                  borderRadius: 16,
                  border: "1px solid rgba(99, 102, 241, 0.08)",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = "translateY(-8px) scale(1.02)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "0 12px 32px rgba(99, 102, 241, 0.15)";
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = "translateY(0) scale(1)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 20px rgba(0,0,0,0.05)";
                }}
              >
                <div
                  className="stat-icon-wrapper"
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: ["rgba(99, 102, 241, 0.15)", "rgba(255, 107, 107, 0.15)", "rgba(245, 158, 11, 0.15)", "rgba(34, 197, 94, 0.15)"][idx % 4],
                    transition: "transform 0.3s ease",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = "scale(1.15) rotate(8deg)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = "scale(1) rotate(0)"; }}
                >
                  {stat.icon}
                </div>
                <div>
                  <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#1a1a2e", fontSize: "clamp(1rem, 2.5vw, 1.3rem)", margin: 0, lineHeight: 1.2 }}>
                    {stat.value}
                  </p>
                  <p style={{ color: "#888", fontSize: "0.75rem", margin: "4px 0 0", fontWeight: 600 }}>{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="section-padding" style={{ position: "relative", overflow: "hidden", background: "linear-gradient(135deg, #f5f7ff 0%, #faf5ff 50%, #fff5f7 100%)" }}>
        {/* Animated decorative blobs */}
        <div style={{ position: "absolute", top: "5%", left: "10%", width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)", animation: "float 15s ease-in-out infinite", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "15%", width: 250, height: 250, borderRadius: "50%", background: "radial-gradient(circle, rgba(236, 72, 153, 0.15) 0%, transparent 70%)", animation: "float 12s ease-in-out infinite", animationDelay: "1s", pointerEvents: "none" }} />

        <div className="container" style={{ position: "relative", zIndex: 10 }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <span className="section-label" style={{ backgroundColor: "linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(99, 102, 241, 0.08))", color: "#6366f1", borderRadius: 20, padding: "6px 18px", display: "inline-block", fontWeight: 700, fontSize: "0.8rem", border: "1px solid rgba(99, 102, 241, 0.2)" }}>HOW IT WORKS</span>
            <h2 className="section-title" style={{ background: "linear-gradient(135deg, #d946ef, #f43f5e)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", margin: "16px 0 0 0" }}>Launch Your Campaign in 3 Simple Steps</h2>
            <p className="section-subtitle">From finding the perfect influencer to running a successful campaign — simplified.</p>
          </div>
          <div className="steps-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 28 }}>
            {steps.map((step, i) => (
              <div
                key={i}
                className="stagger-item animate-fade-in-up"
                style={{
                  position: "relative",
                  borderRadius: 24,
                  padding: "32px 24px",
                  background: "white",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
                  border: "1px solid rgba(99, 102, 241, 0.05)",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  overflow: "hidden",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = "translateY(-12px) scale(1.02)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "0 20px 50px rgba(0,0,0,0.12)";
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = "translateY(0) scale(1)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "0 8px 32px rgba(0,0,0,0.08)";
                }}
              >
                {/* Step number background */}
                <div style={{
                  position: "absolute",
                  top: -10,
                  right: -10,
                  width: 120,
                  height: 120,
                  borderRadius: "50%",
                  background: `linear-gradient(135deg, ${step.accent}20, ${step.accent}05)`,
                  pointerEvents: "none",
                }} />

                {/* Step number */}
                <div style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: `${step.accent}15`,
                  color: step.accent,
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  fontFamily: "'Poppins', sans-serif",
                  fontWeight: 800,
                  fontSize: "1.1rem",
                  boxShadow: `0 6px 20px ${step.accent}30`,
                  marginBottom: 16,
                  position: "relative",
                  zIndex: 2,
                  animation: `bounce 2s ease-in-out infinite`,
                  animationDelay: `${i * 0.2}s`,
                }}>
                  {step.num}
                </div>

                {/* Icon container */}
                <div style={{
                  width: 64,
                  height: 64,
                  borderRadius: 16,
                  background: step.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 16,
                  position: "relative",
                  zIndex: 2,
                  transition: "transform 0.3s ease",
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = "scale(1.15) rotate(-10deg)";
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = "scale(1) rotate(0)";
                }}
                >
                  {step.icon}
                </div>

                {/* Content */}
                <div style={{ position: "relative", zIndex: 2 }}>
                  <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#1a1a2e", fontSize: "1.1rem", marginBottom: 10 }}>{step.title}</h3>
                  <p style={{ color: "#777", lineHeight: 1.8, fontSize: "0.9rem", margin: 0 }}>{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED INFLUENCERS (Live from DB) ===== */}
      <section className="section-padding" style={{ backgroundColor: "#fff" }}>
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40, flexWrap: "wrap", gap: 16 }}>
            <div>
              <span className="section-label" style={{ backgroundColor: "#FFF0F0", color: "#FF6B6B" }}>LIVE FROM DATABASE</span>
              <h2 className="section-title" style={{ margin: 0 }}>Top Influencers on Platform</h2>
            </div>
            <button
              onClick={() => navigate("/influencers")}
              style={{ display: "flex", alignItems: "center", gap: 6, color: "#6C63FF", background: "none", border: "none", cursor: "pointer", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.95rem", whiteSpace: "nowrap", padding: "8px 0" }}
            >
              View All <ArrowRight size={18} />
            </button>
          </div>

          {loadingFeatured ? (
            <div style={{ textAlign: "center", padding: "48px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              <Loader2 size={36} color="#6C63FF" style={{ animation: "spin 1s linear infinite" }} />
              <p style={{ color: "#888", fontFamily: "'Inter', sans-serif" }}>Loading influencers…</p>
              <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : featuredInfluencers.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 24px", backgroundColor: "#F5F6FA", borderRadius: 24 }}>
              <div style={{ fontSize: "3rem", marginBottom: 14 }}>👥</div>
              <h3 style={{ fontFamily: "'Poppins', sans-serif", color: "#555", marginBottom: 10 }}>No influencers in database yet</h3>
              <p style={{ color: "#888", fontSize: "0.9rem", marginBottom: 24 }}>
                Sign up as an influencer and complete your profile to appear here.
              </p>
              <button onClick={() => navigate("/signup")} style={{ padding: "12px 28px", backgroundColor: "#6C63FF", color: "#fff", border: "none", borderRadius: 12, fontFamily: "'Inter', sans-serif", fontWeight: 600, cursor: "pointer", boxShadow: "0 4px 14px rgba(108,99,255,0.3)" }}>
                Join as Influencer
              </button>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 24 }}>
              {featuredInfluencers.map(inf => (
                <InfluencerCard key={inf.id} influencer={inf} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===== WHY US ===== */}
      <section className="section-padding" style={{ position: "relative", overflow: "hidden", backgroundColor: "#ffffff" }}>
        {/* Animated background gradients */}
        <div style={{ position: "absolute", top: 0, right: "10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(99, 102, 241, 0.1) 0%, transparent 70%)", animation: "float 10s ease-in-out infinite", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: 0, left: "5%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(217, 70, 239, 0.1) 0%, transparent 70%)", animation: "float 12s ease-in-out infinite", animationDelay: "2s", pointerEvents: "none" }} />

        <div className="container" style={{ position: "relative", zIndex: 2 }}>
          <div style={{ textAlign: "center", marginBottom: 48, animation: "fadeInUp 0.6s ease-out" }}>
            <span className="section-label" style={{ backgroundColor: "linear-gradient(135deg, rgba(249, 158, 11, 0.15), rgba(245, 158, 11, 0.1))", color: "#f59e0b", borderRadius: 20, padding: "6px 18px", display: "inline-block", fontWeight: 700, fontSize: "0.8rem" }}>WHY INFLUENCEHUB</span>
            <h2 className="section-title" style={{ background: "linear-gradient(135deg, #6366f1, #d946ef)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", margin: "16px 0 0 0" }}>Everything You Need to Succeed</h2>
            <p className="section-subtitle">Built for brands and creators who demand real performance and transparency.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 24 }}>
            {whyUs.map((item, i) => {
              const cardColors = [
                { bg: "linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(217, 70, 239, 0.08))", iconColor: "#6366f1" },
                { bg: "linear-gradient(135deg, rgba(99, 115, 250, 0.08), rgba(59, 130, 246, 0.08))", iconColor: "#3b82f6" },
                { bg: "linear-gradient(135deg, rgba(249, 115, 22, 0.08), rgba(255, 107, 107, 0.08))", iconColor: "#f97316" },
                { bg: "linear-gradient(135deg, rgba(34, 197, 94, 0.08), rgba(132, 204, 22, 0.08))", iconColor: "#22c55e" },
              ];

              const cardStyle = cardColors[i % cardColors.length];

              return (
                <div
                  key={i}
                  className="stagger-item animate-fade-in-up"
                  style={{
                    background: cardStyle.bg,
                    borderRadius: 20,
                    padding: "28px 24px",
                    boxShadow: "0 4px 24px rgba(0,0,0,0.05)",
                    border: "1px solid rgba(99, 102, 241, 0.1)",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    position: "relative",
                    overflow: "hidden",
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLDivElement).style.transform = "translateY(-8px) scale(1.02)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "0 20px 40px rgba(0,0,0,0.1)";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLDivElement).style.transform = "translateY(0) scale(1)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 24px rgba(0,0,0,0.05)";
                  }}
                >
                  {/* Icon container */}
                  <div style={{
                    width: 56,
                    height: 56,
                    borderRadius: 14,
                    backgroundColor: item.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 16,
                    transition: "transform 0.3s ease",
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLDivElement).style.transform = "rotate(12deg) scale(1.1)";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLDivElement).style.transform = "rotate(0) scale(1)";
                  }}
                  >
                    {item.icon}
                  </div>
                  <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#1a1a2e", fontSize: "1rem", marginBottom: 8 }}>{item.title}</h3>
                  <p style={{ color: "#777", lineHeight: 1.7, fontSize: "0.88rem", margin: 0 }}>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== CTA BANNER ===== */}
      <section className="cta-section" style={{ position: "relative", overflow: "hidden", background: "linear-gradient(135deg, #6366f1 0%, #d946ef 50%, #ec4899 100%)", borderRadius: "24px 24px 0 0", padding: "80px 24px" }}>
        {/* Animated background elements */}
        <div style={{ position: "absolute", top: -50, left: "5%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)", animation: "float 8s ease-in-out infinite", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -50, right: "10%", width: 350, height: 350, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)", animation: "float 10s ease-in-out infinite", animationDelay: "1s", pointerEvents: "none" }} />

        <div style={{ maxWidth: 640, margin: "0 auto", position: "relative", zIndex: 1, textAlign: "center", animation: "fadeInUp 0.8s ease-out" }}>
          <h2 style={{
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 800,
            color: "#fff",
            fontSize: "clamp(1.6rem, 4vw, 2.8rem)",
            marginBottom: 16,
            lineHeight: 1.2,
            animation: "fadeInDown 0.8s ease-out",
          }}>
            Ready to Grow Your Brand?
          </h2>
          <p style={{
            color: "rgba(255,255,255,0.9)",
            fontSize: "1.05rem",
            marginBottom: 36,
            lineHeight: 1.8,
            animation: "fadeInUp 0.8s ease-out",
            animationDelay: "0.2s",
          }}>
            Join businesses already using InfluenceHub to reach millions of customers through authentic creator partnerships.
          </p>
          <div className="cta-actions" style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
            <button
              onClick={() => navigate("/influencers")}
              style={{
                padding: "16px 40px",
                background: "linear-gradient(135deg, #ffffff, rgba(255,255,255,0.95))",
                color: "#6366f1",
                border: "none",
                borderRadius: 14,
                fontFamily: "'Inter', sans-serif",
                fontWeight: 700,
                fontSize: "1rem",
                cursor: "pointer",
                boxShadow: "0 12px 30px rgba(0,0,0,0.2)",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                animation: "slideUp 0.8s ease-out",
                animationDelay: "0.3s",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-4px)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 16px 40px rgba(0,0,0,0.3)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 12px 30px rgba(0,0,0,0.2)";
              }}
            >
              Start Finding Influencers
            </button>
            <button
              onClick={() => navigate("/signup")}
              style={{
                padding: "16px 40px",
                backgroundColor: "rgba(255,255,255,0.2)",
                backdropFilter: "blur(12px)",
                color: "#fff",
                border: "2px solid rgba(255,255,255,0.5)",
                borderRadius: 14,
                fontFamily: "'Inter', sans-serif",
                fontWeight: 700,
                fontSize: "1rem",
                cursor: "pointer",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                animation: "slideUp 0.8s ease-out",
                animationDelay: "0.4s",
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(255,255,255,0.35)";
                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-4px)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(255,255,255,0.2)";
                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
              }}
            >
              Create Free Account
            </button>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-main">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                <div style={{ width: 36, height: 36, background: "linear-gradient(135deg, #6C63FF, #a78bfa)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Zap size={18} color="#fff" fill="#fff" />
                </div>
                <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#fff", fontSize: "1.15rem" }}>InfluenceHub</span>
              </div>
              <p style={{ fontSize: "0.88rem", lineHeight: 1.7, maxWidth: 280 }}>
                India's #1 platform connecting brands with verified Instagram influencers for authentic, high-ROI campaigns.
              </p>
            </div>
            {[
              { heading: "Platform", links: ["Find Influencers", "Business Dashboard", "Influencer Dashboard", "Pricing"] },
              { heading: "Company",  links: ["About Us", "Blog", "Careers", "Contact"] },
              { heading: "Legal",    links: ["Privacy Policy", "Terms of Service", "Cookie Policy"] },
            ].map(col => (
              <div key={col.heading}>
                <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#fff", marginBottom: 14, fontSize: "0.9rem" }}>{col.heading}</p>
                {col.links.map(link => (
                  <p key={link} style={{ marginBottom: 8 }}>
                    <a href="#" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "none", fontSize: "0.88rem", transition: "color 0.2s" }} onMouseEnter={e => (e.currentTarget.style.color = "#fff")} onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.6)")}>{link}</a>
                  </p>
                ))}
              </div>
            ))}
          </div>
          <div className="footer-bottom">
            <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#fff", fontSize: "0.9rem" }}>InfluenceHub</span>
            <p style={{ fontSize: "0.82rem", margin: 0 }}>© 2026 InfluenceHub. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {showScrollTop && (
        <button className="scroll-top-btn" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Scroll to top">↑</button>
      )}
      
      <DemoModal isOpen={isDemoOpen} onClose={() => setIsDemoOpen(false)} />
    </div>
  );
}
