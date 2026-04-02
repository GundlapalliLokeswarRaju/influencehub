import { useParams, useNavigate } from "react-router";
import {
  MapPin, Users, TrendingUp, Heart, MessageCircle,
  ArrowLeft, Star, IndianRupee, Send, CheckCircle, Loader2,
} from "lucide-react";
import { useState, useEffect } from "react";
import {
  getInfluencerDetail,
  getInfluencersForBusiness,
  createCampaign,
  generateAICampaignBrief,
} from "../../services/api";

// Normalise raw API influencer
function normalise(data: any, id?: string) {
  const followers: number = data.followers ?? 0;
  let followersDisplay = `${followers}`;
  if (followers >= 1_000_000) followersDisplay = `${(followers / 1_000_000).toFixed(1)}M`;
  else if (followers >= 1_000) followersDisplay = `${(followers / 1_000).toFixed(0)}K`;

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

  const uname = (data.instagram_username || "inf").toLowerCase();
  const avatarFallback = nameImgMap[uname] || `https://i.pravatar.cc/300?u=${encodeURIComponent(uname)}`;

  return {
    id: id ?? data.id,
    username: data.instagram_username?.startsWith("@") ? data.instagram_username : `@${data.instagram_username ?? "unknown"}`,
    name: data.name ?? data.instagram_username ?? "Influencer",
    avatar: data.avatar_url ?? avatarFallback,
    followers,
    followersDisplay,
    category: data.category ?? "General",
    location: data.location ?? "India",
    engagementRate: data.engagement_rate ?? 0,
    pricePerPost: data.price_per_post ?? 0,
    bio: data.bio ?? "No bio available.",
    platform: data.platform ?? "Instagram",
  };
}

export function InfluencerProfilePage() {
  const { id }    = useParams();
  const navigate  = useNavigate();

  const [influencer, setInfluencer] = useState<any>(null);
  const [related,    setRelated]    = useState<any[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState("");
  const [requestSent, setRequestSent]   = useState(false);
  const [sending,     setSending]       = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // AI Brief Generator States
  const [showBriefForm, setShowBriefForm] = useState(false);
  const [campaignGoal, setCampaignGoal] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [briefData, setBriefData] = useState({ title: "", description: "" });

  const userId   = localStorage.getItem("user_id") ?? "";
  const userRole = localStorage.getItem("role") ?? "";

  useEffect(() => {
    if (!id) return;
    loadInfluencer(id);
  }, [id]);

  async function loadInfluencer(influencerId: string) {
    setLoading(true);
    setError("");
    try {
      // Try direct detail endpoint first, fall back to list
      let data: any = null;
      try {
        data = await getInfluencerDetail(influencerId);
      } catch {
        // Fallback: get from list
        const res = await getInfluencersForBusiness({ limit: 100 });
        const found = (res.influencers ?? []).find((i: any) => i.id === influencerId);
        if (found) data = found;
      }
      if (!data) throw new Error("Influencer not found");
      setInfluencer(normalise(data, influencerId));

      // Load related
      const res = await getInfluencersForBusiness({ limit: 10 });
      const others = (res.influencers ?? [])
        .filter((i: any) => i.id !== influencerId)
        .slice(0, 3)
        .map((i: any) => normalise(i));
      setRelated(others);
    } catch (e: any) {
      setError(e.message ?? "Failed to load influencer.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateBrief() {
    if (!campaignGoal.trim()) {
      setNotification("⚠️ Please enter a goal for the campaign.");
      return;
    }
    setIsGenerating(true);
    try {
      const res = await generateAICampaignBrief(userId, campaignGoal);
      setBriefData(res);
      setNotification("✨ AI Brief Generated!");
    } catch (e: any) {
      setNotification(`⚠️ AI Failed: ${e.message}`);
    } finally {
      setIsGenerating(false);
      setTimeout(() => setNotification(null), 3000);
    }
  }

  async function handleSendRequest() {
    if (!userId || userRole !== "business") {
      setNotification("⚠️ Please log in as a Business to send a campaign request.");
      setTimeout(() => setNotification(null), 3500);
      return;
    }

    // Check if business profile is complete
    const profileStatus = localStorage.getItem("profile_status");
    if (profileStatus !== "complete") {
      setNotification("⚠️ Please complete your business profile first. Go to the dashboard and fill in your business details.");
      setTimeout(() => setNotification(null), 5000);
      return;
    }

    setSending(true);
    try {
      await createCampaign({
        business_id:   userId,
        influencer_id: influencer.id,
        title:         briefData.title || `Collaboration with ${influencer.username}`,
        description:   briefData.description || "Campaign request from business via InfluenceHub",
        budget:        influencer.pricePerPost,
      });
      setRequestSent(true);
      setShowBriefForm(false);
      setNotification("✅ Collaboration request sent successfully!");
    } catch (e: any) {
      setNotification(`⚠️ ${e.message ?? "Failed to send request."}`);
    } finally {
      setSending(false);
      setTimeout(() => setNotification(null), 4000);
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, backgroundColor: "#F5F6FA" }}>
        <Loader2 size={44} color="#6C63FF" style={{ animation: "spin 1s linear infinite" }} />
        <p style={{ color: "#888", fontFamily: "'Inter', sans-serif" }}>Loading influencer profile…</p>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error || !influencer) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: "24px", textAlign: "center" }}>
        <div style={{ fontSize: "3.5rem" }}>😕</div>
        <h2 style={{ fontFamily: "'Poppins', sans-serif", color: "#333", fontSize: "1.4rem" }}>Influencer not found</h2>
        <p style={{ color: "#888", maxWidth: 360 }}>{error || "The influencer you're looking for doesn't exist or has been removed."}</p>
        <button onClick={() => navigate("/influencers")} style={{ padding: "12px 28px", backgroundColor: "#6C63FF", color: "#fff", border: "none", borderRadius: 12, cursor: "pointer", fontFamily: "'Inter', sans-serif", fontWeight: 600, boxShadow: "0 4px 14px rgba(108,99,255,0.3)" }}>
          Back to Influencers
        </button>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "#F5F6FA", minHeight: "100vh", fontFamily: "'Inter', sans-serif" }}>
      {/* Toast */}
      {notification && (
        <div style={{ position: "fixed", top: 80, right: 16, backgroundColor: "#fff", borderRadius: 14, padding: "14px 20px", boxShadow: "0 8px 32px rgba(0,0,0,0.15)", fontFamily: "'Inter', sans-serif", fontWeight: 500, color: "#333", zIndex: 1000, border: "1px solid rgba(108,99,255,0.1)", fontSize: "0.9rem", maxWidth: "min(340px, calc(100vw - 32px))" }}>
          {notification}
        </div>
      )}

      {/* Header banner */}
      <div style={{ background: "linear-gradient(135deg, #6C63FF 0%, #4f46e5 100%)", padding: "20px 16px 80px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -60, right: -60, width: 240, height: 240, borderRadius: "50%", background: "rgba(255,107,107,0.12)", pointerEvents: "none" }} />
        <div className="container" style={{ padding: 0 }}>
          <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 16px" }}>
            <button onClick={() => navigate("/influencers")} style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.18)", border: "none", color: "#fff", padding: "9px 16px", borderRadius: 10, cursor: "pointer", fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: "0.88rem", backdropFilter: "blur(8px)", transition: "background 0.2s" }} onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.28)")} onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.18)")}>
              <ArrowLeft size={16} /> Back to Influencers
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="container" style={{ marginTop: -56 }}>
        <div className="profile-layout">
          {/* LEFT — Profile card */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ backgroundColor: "#fff", borderRadius: 24, padding: "28px 20px", boxShadow: "0 8px 32px rgba(0,0,0,0.1)", textAlign: "center", border: "1px solid rgba(108,99,255,0.06)" }}>
              {/* Avatar */}
              <div style={{ display: "inline-block", padding: 4, background: "linear-gradient(135deg, #6C63FF, #FF6B6B)", borderRadius: "50%", marginBottom: 16 }}>
                <img src={influencer.avatar} alt={influencer.name} style={{ width: 110, height: 110, borderRadius: "50%", objectFit: "cover", border: "4px solid #fff", display: "block" }} />
              </div>

              <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#1a1a2e", fontSize: "1.3rem", margin: "0 0 4px" }}>{influencer.username}</h2>
              <p style={{ color: "#888", margin: "0 0 20px", fontSize: "0.88rem" }}>{influencer.name}</p>

              {/* Quick stats */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
                <div style={{ backgroundColor: "#EEF0FD", padding: "12px", borderRadius: 14 }}>
                  <p style={{ margin: 0, fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#6C63FF", fontSize: "1.05rem" }}>{influencer.followersDisplay}</p>
                  <p style={{ margin: 0, fontSize: "0.72rem", color: "#888" }}>Followers</p>
                </div>
                <div style={{ backgroundColor: "#F0FDF4", padding: "12px", borderRadius: 14 }}>
                  <p style={{ margin: 0, fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#16a34a", fontSize: "1.05rem" }}>{influencer.engagementRate}%</p>
                  <p style={{ margin: 0, fontSize: "0.72rem", color: "#888" }}>Engagement</p>
                </div>
              </div>

              {/* Info tags */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", backgroundColor: "#FFF0F0", borderRadius: 12 }}>
                  <Star size={15} color="#FF6B6B" fill="#FF6B6B" />
                  <span style={{ fontSize: "0.85rem", color: "#333" }}>Category: <strong>{influencer.category}</strong></span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", backgroundColor: "#F5F6FA", borderRadius: 12 }}>
                  <MapPin size={15} color="#6C63FF" />
                  <span style={{ fontSize: "0.85rem", color: "#333" }}>Location: <strong>{influencer.location}</strong></span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", backgroundColor: "#FFFBEB", borderRadius: 12 }}>
                  <IndianRupee size={15} color="#f59e0b" />
                  <span style={{ fontSize: "0.85rem", color: "#333" }}>Per Post: <strong>₹{influencer.pricePerPost.toLocaleString()}</strong></span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", backgroundColor: "#EEF0FD", borderRadius: 12 }}>
                  <Users size={15} color="#6C63FF" />
                  <span style={{ fontSize: "0.85rem", color: "#333" }}>Platform: <strong>{influencer.platform}</strong></span>
                </div>
              </div>

              {/* CTA */}
              {!showBriefForm ? (
                <button
                  onClick={() => {
                    if (!userId || userRole !== "business") {
                      setNotification("⚠️ Please log in as a Business first.");
                      return;
                    }
                    setShowBriefForm(true);
                  }}
                  disabled={requestSent}
                  style={{ width: "100%", padding: "14px", background: requestSent ? "linear-gradient(135deg, #22c55e, #16a34a)" : "linear-gradient(135deg, #FF6B6B, #ff8e53)", color: "#fff", border: "none", borderRadius: 14, fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: "0.95rem", cursor: requestSent ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: requestSent ? "0 4px 14px rgba(34,197,94,0.35)" : "0 4px 14px rgba(255,107,107,0.35)", transition: "all 0.3s" }}
                >
                  {requestSent ? <><CheckCircle size={18} /> Request Sent!</> : <><Send size={18} /> Start Collaboration</>}
                </button>
              ) : (
                <div style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: 12, animation: "fadeInUp 0.3s ease" }}>
                  <div>
                    <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#888", marginBottom: 6, display: "block" }}>What is your goal for this promotion?</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Promote our new juice bar..." 
                      value={campaignGoal}
                      onChange={e => setCampaignGoal(e.target.value)}
                      style={{ width: "100%", padding: "10px", borderRadius: 10, border: "2px solid #eee", fontSize: "0.85rem", outline: "none" }}
                    />
                  </div>
                  <button 
                    onClick={handleGenerateBrief} 
                    disabled={isGenerating}
                    style={{ padding: "8px", background: "rgba(108,99,255,0.1)", color: "#6C63FF", border: "1.5px dashed #6C63FF", borderRadius: 10, fontSize: "0.82rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}
                  >
                    {isGenerating ? "Generating..." : "✨ Generate AI Campaign Brief"}
                  </button>

                  {briefData.title && (
                    <div style={{ background: "#F5F6FA", padding: 12, borderRadius: 12, border: "1px solid #e0e0e0" }}>
                      <p style={{ fontWeight: 700, fontSize: "0.85rem", margin: "0 0 4px" }}>{briefData.title}</p>
                      <p style={{ fontSize: "0.78rem", color: "#666", margin: 0, maxHeight: 100, overflowY: "auto" }}>{briefData.description}</p>
                    </div>
                  )}

                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setShowBriefForm(false)} style={{ flex: 1, padding: "10px", background: "#f0f0f0", color: "#666", border: "none", borderRadius: 10, fontSize: "0.85rem", fontWeight: 600, cursor: "pointer" }}>Cancel</button>
                    <button onClick={handleSendRequest} disabled={sending} style={{ flex: 2, padding: "10px", background: "linear-gradient(135deg, #FF6B6B, #ff8e53)", color: "#fff", border: "none", borderRadius: 12, fontSize: "0.85rem", fontWeight: 700, cursor: "pointer" }}>
                      {sending ? "Sending..." : "Send Now →"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT — About + Stats */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {/* About card */}
            <div style={{ backgroundColor: "#fff", borderRadius: 24, padding: "28px 24px", boxShadow: "0 8px 32px rgba(0,0,0,0.08)", border: "1px solid rgba(108,99,255,0.06)" }}>
              <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#1a1a2e", marginBottom: 14, display: "flex", alignItems: "center", gap: 8, fontSize: "1.05rem" }}>
                <span style={{ width: 4, height: 18, backgroundColor: "#6C63FF", borderRadius: 2, display: "inline-block", flexShrink: 0 }} />
                About Influencer
              </h3>
              <p style={{ color: "#666", lineHeight: 1.8, fontSize: "0.93rem", margin: 0 }}>{influencer.bio}</p>

              {/* Stats row */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 22, paddingTop: 22, borderTop: "1px solid #f0f0f0" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                    <Users size={15} color="#6C63FF" />
                    <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#333", fontSize: "1rem" }}>{influencer.followersDisplay}</span>
                  </div>
                  <p style={{ color: "#888", fontSize: "0.72rem", margin: "4px 0 0" }}>Total Followers</p>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                    <TrendingUp size={15} color="#22c55e" />
                    <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#333", fontSize: "1rem" }}>{influencer.engagementRate}%</span>
                  </div>
                  <p style={{ color: "#888", fontSize: "0.72rem", margin: "4px 0 0" }}>Avg. Engagement</p>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
                    <IndianRupee size={15} color="#f59e0b" />
                    <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#333", fontSize: "1rem" }}>₹{(influencer.pricePerPost / 1000).toFixed(0)}K</span>
                  </div>
                  <p style={{ color: "#888", fontSize: "0.72rem", margin: "4px 0 0" }}>Per Post</p>
                </div>
              </div>
            </div>

            {/* Platform note */}
            <div style={{ backgroundColor: "#fff", borderRadius: 24, padding: "28px 24px", boxShadow: "0 8px 32px rgba(0,0,0,0.08)", border: "1px solid rgba(108,99,255,0.06)" }}>
              <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#1a1a2e", marginBottom: 14, display: "flex", alignItems: "center", gap: 8, fontSize: "1.05rem" }}>
                <span style={{ width: 4, height: 18, backgroundColor: "#FF6B6B", borderRadius: 2, display: "inline-block", flexShrink: 0 }} />
                Platform Presence
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px", backgroundColor: "#EEF0FD", borderRadius: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg, #6C63FF, #FF6B6B)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Heart size={22} color="#fff" fill="#fff" />
                </div>
                <div>
                  <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#333", margin: 0 }}>{influencer.platform}</p>
                  <p style={{ color: "#888", fontSize: "0.82rem", margin: "2px 0 0" }}>{influencer.followersDisplay} followers · {influencer.engagementRate}% engagement</p>
                </div>
              </div>
              <p style={{ color: "#888", fontSize: "0.85rem", lineHeight: 1.7, margin: "16px 0 0" }}>
                Connect with this influencer to start a campaign. After sending a request, the influencer will review and respond to your collaboration proposal.
              </p>
            </div>
          </div>
        </div>

        {/* Similar influencers */}
        {related.length > 0 && (
          <div style={{ marginTop: 40, marginBottom: 60 }}>
            <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#1a1a2e", marginBottom: 20, fontSize: "1.1rem" }}>
              Other Influencers
            </h3>
            <div className="similar-grid">
              {related.map(inf => (
                <div
                  key={inf.id}
                  style={{ backgroundColor: "#fff", borderRadius: 16, padding: "16px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", display: "flex", alignItems: "center", gap: 14, transition: "transform 0.2s, box-shadow 0.2s", cursor: "pointer" }}
                  onClick={() => navigate(`/influencers/${inf.id}`)}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "0 12px 32px rgba(108,99,255,0.1)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.06)"; }}
                >
                  <img src={inf.avatar} alt={inf.name} style={{ width: 50, height: 50, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
                  <div style={{ flex: 1, overflow: "hidden" }}>
                    <p style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 600, color: "#333", margin: 0, fontSize: "0.88rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{inf.username}</p>
                    <p style={{ color: "#888", fontSize: "0.78rem", margin: "2px 0 0" }}>{inf.followersDisplay} · {inf.category}</p>
                  </div>
                  <span style={{ backgroundColor: "#EEF0FD", color: "#6C63FF", padding: "4px 10px", borderRadius: 8, fontSize: "0.75rem", fontWeight: 600, whiteSpace: "nowrap" }}>View</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
