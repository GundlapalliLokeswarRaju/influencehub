import { useState, useEffect } from "react";
import { Search, SlidersHorizontal, ChevronDown, X, Loader2 } from "lucide-react";
import { getInfluencersForBusiness } from "../../services/api";
import { InfluencerCard } from "../components/InfluencerCard";

const categories = ["All", "Food", "Fitness", "Fashion", "Travel", "Beauty", "Technology", "Lifestyle", "Art & Design", "Sports"];
const locations  = ["All", "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune"];
const followerRanges = ["All", "Under 50K", "50K - 100K", "100K - 500K", "500K+"];
const budgetRanges   = ["All", "Under ₹5000", "₹5000 - ₹10000", "₹10000 - ₹20000", "₹20000+"];

// Helper: map range label → API params
function followerFilter(range: string): { min_followers?: number } {
  if (range === "Under 50K")    return { min_followers: 0 };
  if (range === "50K - 100K")   return { min_followers: 50000 };
  if (range === "100K - 500K")  return { min_followers: 100000 };
  if (range === "500K+")        return { min_followers: 500000 };
  return {};
}
function priceFilter(range: string): { max_price?: number } {
  if (range === "Under ₹5000")       return { max_price: 5000 };
  if (range === "₹5000 - ₹10000")    return { max_price: 10000 };
  if (range === "₹10000 - ₹20000")   return { max_price: 20000 };
  if (range === "₹20000+")           return {};
  return {};
}

// Normalise API influencer
function normalise(data: any) {
  const followers: number = data.followers ?? 0;
  let followersDisplay = `${followers}`;
  if (followers >= 1_000_000)      followersDisplay = `${(followers / 1_000_000).toFixed(1)}M`;
  else if (followers >= 1_000)     followersDisplay = `${(followers / 1_000).toFixed(0)}K`;

  // High quality avatar mapping for major influencers/brands
  const nameImgMap: Record<string, string> = {
    "nike": "https://upload.wikimedia.org/wikipedia/commons/9/94/Nike_logo.jpg",
    "@nike": "https://upload.wikimedia.org/wikipedia/commons/9/94/Nike_logo.jpg",
    "kendalljenner": "https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=300&auto=format&fit=crop",
    "@kendalljenner": "https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=300&auto=format&fit=crop",
    "teddysphotos": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&auto=format&fit=crop",
    "@teddysphotos": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&auto=format&fit=crop",
  };

  const uname = (data.instagram_username || "inf").toLowerCase();
  const avatarFallback = nameImgMap[uname] || `https://i.pravatar.cc/300?u=${encodeURIComponent(uname)}`;

  return {
    ...data,
    username: data.instagram_username?.startsWith("@") ? data.instagram_username : `@${data.instagram_username ?? "unknown"}`,
    name: data.name ?? data.instagram_username ?? "Influencer",
    avatar: data.avatar_url ?? avatarFallback,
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

export function InfluencersPage() {
  const [allInfluencers, setAllInfluencers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedFollowers, setSelectedFollowers] = useState("All");
  const [selectedBudget, setSelectedBudget] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [searchText, setSearchText]   = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // Fetch from API
  useEffect(() => {
    fetchInfluencers();
  }, []);

  async function fetchInfluencers() {
    setLoading(true);
    setError("");
    try {
      const filters: any = { limit: 100 };
      const res = await getInfluencersForBusiness(filters);
      setAllInfluencers((res.influencers ?? []).map(normalise));
    } catch (e: any) {
      setError(e.message ?? "Failed to load influencers.");
    } finally {
      setLoading(false);
    }
  }

  // Client-side filtering
  const filtered = allInfluencers.filter(inf => {
    const matchCat = selectedCategory === "All" || inf.category === selectedCategory;
    const matchLoc = selectedLocation === "All" || inf.location === selectedLocation;
    const matchSearch =
      !searchText ||
      inf.name.toLowerCase().includes(searchText.toLowerCase()) ||
      inf.username.toLowerCase().includes(searchText.toLowerCase()) ||
      inf.category.toLowerCase().includes(searchText.toLowerCase());

    let matchFollowers = true;
    const { min_followers } = followerFilter(selectedFollowers);
    if (selectedFollowers === "Under 50K")   matchFollowers = inf.followers < 50000;
    else if (min_followers !== undefined)     matchFollowers = inf.followers >= min_followers;

    let matchBudget = true;
    if (selectedBudget === "Under ₹5000")         matchBudget = inf.pricePerPost < 5000;
    else if (selectedBudget === "₹5000 - ₹10000") matchBudget = inf.pricePerPost >= 5000 && inf.pricePerPost < 10000;
    else if (selectedBudget === "₹10000 - ₹20000") matchBudget = inf.pricePerPost >= 10000 && inf.pricePerPost < 20000;
    else if (selectedBudget === "₹20000+")         matchBudget = inf.pricePerPost >= 20000;

    return matchCat && matchLoc && matchSearch && matchFollowers && matchBudget;
  });

  const hasFilters =
    selectedCategory !== "All" || selectedFollowers !== "All" ||
    selectedBudget !== "All" || selectedLocation !== "All" || searchText !== "";

  const activeFilterCount = [
    selectedCategory !== "All", selectedFollowers !== "All",
    selectedBudget !== "All", selectedLocation !== "All", searchText !== "",
  ].filter(Boolean).length;

  const resetFilters = () => {
    setSelectedCategory("All"); setSelectedFollowers("All");
    setSelectedBudget("All"); setSelectedLocation("All"); setSearchText("");
  };

  const selectStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 36px 10px 14px",
    borderRadius: 10,
    border: "1.5px solid #e5e7eb",
    backgroundColor: "#fff",
    color: "#333",
    fontFamily: "'Inter', sans-serif",
    fontSize: "0.88rem",
    fontWeight: 500,
    appearance: "none",
    cursor: "pointer",
    outline: "none",
    transition: "border-color 0.2s",
  };

  return (
    <div style={{ backgroundColor: "#F5F6FA", minHeight: "100vh" }}>
      {/* Page Header */}
      <div style={{ background: "linear-gradient(135deg, #6C63FF 0%, #4f46e5 100%)", padding: "40px 16px 60px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -80, right: -80, width: 300, height: 300, borderRadius: "50%", background: "rgba(255,107,107,0.12)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -60, left: -60, width: 240, height: 240, borderRadius: "50%", background: "rgba(255,255,255,0.06)", pointerEvents: "none" }} />
        <div style={{ position: "relative", zIndex: 1, maxWidth: 640, margin: "0 auto" }}>
          <span style={{ display: "inline-block", backgroundColor: "rgba(255,255,255,0.2)", color: "#fff", padding: "5px 16px", borderRadius: 50, fontSize: "0.75rem", fontWeight: 600, marginBottom: 14, letterSpacing: "0.07em", textTransform: "uppercase" }}>
            DISCOVER CREATORS
          </span>
          <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, color: "#fff", fontSize: "clamp(1.5rem, 5vw, 2.8rem)", margin: "0 0 12px", lineHeight: 1.15 }}>
            Find Your Perfect Influencer
          </h1>
          <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "clamp(0.85rem, 2vw, 1rem)", maxWidth: 480, margin: "0 auto", lineHeight: 1.7 }}>
            Explore verified creators from our database, filtered by your exact needs.
          </p>
        </div>
      </div>

      {/* Search & Filter Card */}
      <div className="container" style={{ marginTop: -32 }}>
        <div className="filters-card">
          <div style={{ display: "flex", gap: 10, marginBottom: showFilters ? 16 : 0, flexWrap: "wrap" }}>
            {/* Search */}
            <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
              <Search size={17} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", color: "#aaa", pointerEvents: "none" }} />
              <input
                type="text"
                placeholder="Search by name, username or category..."
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                style={{ width: "100%", padding: "11px 14px 11px 40px", borderRadius: 10, border: "1.5px solid #e5e7eb", fontFamily: "'Inter', sans-serif", fontSize: "0.9rem", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s, box-shadow 0.2s", background: "#fff", color: "#333" }}
                onFocus={e => { e.target.style.borderColor = "#6C63FF"; e.target.style.boxShadow = "0 0 0 3px rgba(108,99,255,0.1)"; }}
                onBlur={e => { e.target.style.borderColor = "#e5e7eb"; e.target.style.boxShadow = "none"; }}
              />
              {searchText && (
                <button onClick={() => setSearchText("")} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#aaa", display: "flex", padding: 0, minHeight: "auto" }}>
                  <X size={15} />
                </button>
              )}
            </div>
            {/* Filters toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 18px", borderRadius: 10, border: "1.5px solid", borderColor: showFilters ? "#6C63FF" : "#e5e7eb", background: showFilters ? "#EEF0FD" : "#fff", color: showFilters ? "#6C63FF" : "#555", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.88rem", cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.2s", position: "relative" }}
            >
              <SlidersHorizontal size={16} />
              Filters
              {activeFilterCount > 0 && (
                <span style={{ position: "absolute", top: -6, right: -6, backgroundColor: "#FF6B6B", color: "#fff", width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.65rem", fontWeight: 700 }}>
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {showFilters && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, paddingTop: 4 }}>
              {[
                { label: "Category", value: selectedCategory, setter: setSelectedCategory, options: categories },
                { label: "Followers", value: selectedFollowers, setter: setSelectedFollowers, options: followerRanges },
                { label: "Budget",    value: selectedBudget,    setter: setSelectedBudget,    options: budgetRanges },
                { label: "Location",  value: selectedLocation,  setter: setSelectedLocation,  options: locations },
              ].map(({ label, value, setter, options }) => (
                <div key={label} style={{ position: "relative" }}>
                  <label style={{ display: "block", fontSize: "0.68rem", fontWeight: 700, color: "#aaa", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>{label}</label>
                  <select value={value} onChange={e => setter(e.target.value)} style={selectStyle} onFocus={e => (e.target.style.borderColor = "#6C63FF")} onBlur={e => (e.target.style.borderColor = "#e5e7eb")}>
                    {options.map(o => <option key={o}>{o}</option>)}
                  </select>
                  <ChevronDown size={13} style={{ position: "absolute", right: 10, bottom: 12, color: "#888", pointerEvents: "none" }} />
                </div>
              ))}
              {hasFilters && (
                <div style={{ display: "flex", alignItems: "flex-end" }}>
                  <button onClick={resetFilters} style={{ width: "100%", padding: "10px 16px", borderRadius: 10, border: "1.5px solid #FF6B6B", background: "none", color: "#FF6B6B", fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: "0.88rem", cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }} onMouseEnter={e => (e.currentTarget.style.background = "#FFF0F0")} onMouseLeave={e => (e.currentTarget.style.background = "none")}>
                    <X size={14} /> Clear All
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="container" style={{ paddingTop: 8, paddingBottom: 60 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
          <p style={{ color: "#555", fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: "0.9rem", margin: 0 }}>
            {loading ? "Loading influencers…" : (
              <>
                Showing <span style={{ color: "#6C63FF", fontWeight: 700 }}>{filtered.length}</span>{" "}
                influencer{filtered.length !== 1 ? "s" : ""}
                {hasFilters && " matching your filters"}
              </>
            )}
          </p>
          <button onClick={fetchInfluencers} style={{ fontSize: "0.8rem", color: "#6C63FF", background: "none", border: "1px solid #6C63FF", borderRadius: 8, padding: "5px 14px", cursor: "pointer", fontFamily: "'Inter', sans-serif", fontWeight: 600 }}>
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "80px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <Loader2 size={40} color="#6C63FF" style={{ animation: "spin 1s linear infinite" }} />
            <p style={{ color: "#888", fontFamily: "'Inter', sans-serif", fontSize: "0.95rem" }}>Fetching influencers from database…</p>
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: "60px 24px", backgroundColor: "#fff", borderRadius: 24, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            <div style={{ fontSize: "3rem", marginBottom: 14 }}>⚠️</div>
            <h3 style={{ fontFamily: "'Poppins', sans-serif", color: "#333", marginBottom: 8 }}>Could not load influencers</h3>
            <p style={{ color: "#888", marginBottom: 24, fontSize: "0.9rem" }}>{error}</p>
            <button onClick={fetchInfluencers} style={{ padding: "12px 28px", backgroundColor: "#6C63FF", color: "#fff", border: "none", borderRadius: 12, fontFamily: "'Inter', sans-serif", fontWeight: 600, cursor: "pointer", fontSize: "0.9rem", boxShadow: "0 4px 14px rgba(108,99,255,0.3)" }}>
              Try Again
            </button>
          </div>
        ) : allInfluencers.length === 0 ? (
          <div style={{ textAlign: "center", padding: "72px 24px", backgroundColor: "#fff", borderRadius: 24, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            <div style={{ fontSize: "3.5rem", marginBottom: 16 }}>👥</div>
            <h3 style={{ fontFamily: "'Poppins', sans-serif", color: "#333", marginBottom: 8, fontSize: "1.2rem" }}>No influencers yet</h3>
            <p style={{ color: "#888", marginBottom: 24, fontSize: "0.9rem" }}>
              The database has no registered influencers yet. Sign up as an influencer to appear here!
            </p>
          </div>
        ) : filtered.length > 0 ? (
          <div className="influencer-cards-grid">
            {filtered.map(inf => (
              <InfluencerCard key={inf.id} influencer={inf} />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "72px 24px", backgroundColor: "#fff", borderRadius: 24, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
            <div style={{ fontSize: "3.5rem", marginBottom: 16 }}>🔍</div>
            <h3 style={{ fontFamily: "'Poppins', sans-serif", color: "#333", marginBottom: 8, fontSize: "1.2rem" }}>No influencers found</h3>
            <p style={{ color: "#888", marginBottom: 24, fontSize: "0.9rem" }}>Try adjusting your filters or search terms.</p>
            <button onClick={resetFilters} style={{ padding: "12px 28px", backgroundColor: "#6C63FF", color: "#fff", border: "none", borderRadius: 12, fontFamily: "'Inter', sans-serif", fontWeight: 600, cursor: "pointer", fontSize: "0.9rem", boxShadow: "0 4px 14px rgba(108,99,255,0.3)", transition: "transform 0.2s" }} onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-2px)")} onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
