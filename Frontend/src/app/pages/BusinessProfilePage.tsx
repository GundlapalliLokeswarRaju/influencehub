import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { 
  getBusinessProfile, 
  createCampaign 
} from "../../services/api";
import { 
  Briefcase, 
  Globe, 
  MapPin, 
  Calendar, 
  ChevronLeft, 
  Loader2, 
  CheckCircle,
  IndianRupee,
  Send,
  MessageSquare
} from "lucide-react";

export function BusinessProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [inquiryLoading, setInquiryLoading] = useState(false);
  const [inquiryData, setInquiryData] = useState({
    title: "",
    description: "",
    budget: "",
  });
  const [notification, setNotification] = useState<string | null>(null);

  const userId = localStorage.getItem("user_id");

  useEffect(() => {
    if (id) fetchProfile();
  }, [id]);

  async function fetchProfile() {
    setLoading(true);
    try {
      const res = await getBusinessProfile(id!);
      setBusiness(res);
    } catch (err: any) {
      setError(err.message || "Failed to load business profile.");
    } finally {
      setLoading(false);
    }
  }

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !business) return;
    setInquiryLoading(true);
    try {
      await createCampaign({
        business_id: business.id,
        influencer_id: userId,
        title: inquiryData.title,
        description: inquiryData.description,
        budget: Number(inquiryData.budget),
      });
      setNotification("✅ Partnership request sent successfully!");
      setShowInquiryModal(false);
      setInquiryData({ title: "", description: "", budget: "" });
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      setNotification(`⚠️ ${err.message || "Failed to send request."}`);
      setTimeout(() => setNotification(null), 4000);
    } finally {
      setInquiryLoading(false);
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <Loader2 size={44} color="#6366f1" style={{ animation: "spin 1s linear infinite" }} />
        <p style={{ color: "#64748b" }}>Opening profile...</p>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error || !business) {
    return (
      <div style={{ maxWidth: 600, margin: "100px auto", textAlign: "center", padding: 40, background: "#fff", borderRadius: 24, boxShadow: "0 10px 40px rgba(0,0,0,0.05)" }}>
        <h2 style={{ color: "#ef4444" }}>Oops!</h2>
        <p style={{ color: "#64748b" }}>{error || "Business profile not found."}</p>
        <button onClick={() => navigate(-1)} style={{ marginTop: 20, padding: "10px 24px", background: "#6366f1", color: "#fff", border: "none", borderRadius: 12, cursor: "pointer" }}>Go Back</button>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "#f8fafc", minHeight: "100vh", paddingBottom: 80 }}>
      {/* Toast */}
      {notification && (
        <div style={{ position: "fixed", top: 80, right: 16, backgroundColor: "#fff", borderRadius: 14, padding: "14px 20px", boxShadow: "0 8px 32px rgba(0,0,0,0.15)", zIndex: 1000, border: "1px solid rgba(99,102,241,0.1)", fontSize: "0.9rem" }}>
          {notification}
        </div>
      )}

      {/* Header / Cover */}
      <div style={{ 
        height: 280, 
        background: "linear-gradient(135deg, #6366f1 0%, #312e81 100%)", 
        position: "relative",
        overflow: "hidden" 
      }}>
         <div style={{ position: "absolute", top: -80, right: -80, width: 300, height: 300, borderRadius: "50%", background: "rgba(255,255,255,0.1)", pointerEvents: "none" }} />
         <div style={{ maxWidth: 1000, margin: "0 auto", padding: "20px", width: "100%" }}>
           <button 
             onClick={() => navigate(-1)} 
             style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 12, padding: "8px 16px", color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontSize: "0.85rem", fontWeight: 600 }}
           >
             <ChevronLeft size={16} /> Back to Dashboard
           </button>
         </div>
      </div>

      <div style={{ maxWidth: 1000, margin: "-100px auto 0", padding: "0 20px", position: "relative", zIndex: 2 }}>
        <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
          {/* Main Info */}
          <div style={{ flex: 1, minWidth: 320 }}>
            <div style={{ background: "#fff", borderRadius: 32, padding: 40, boxShadow: "0 10px 50px rgba(0,0,0,0.06)", border: "1px solid rgba(0,0,0,0.02)" }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24 }}>
                <div style={{ display: "flex", gap: 20 }}>
                  <div style={{ width: 80, height: 80, borderRadius: 24, background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
                    {business.logo_url ? <img src={business.logo_url} style={{ width: "100%", height: "100%", borderRadius: 24, objectFit: "cover" }} /> : "🏢"}
                  </div>
                  <div>
                    <h1 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, color: "#1e293b", margin: "0 0 6px", fontSize: "2rem", letterSpacing: "-0.02em" }}>
                      {business.business_name}
                    </h1>
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                       <span style={{ background: "#eef2ff", color: "#6366f1", padding: "4px 12px", borderRadius: 10, fontSize: "0.85rem", fontWeight: 700 }}>{business.category}</span>
                       {business.is_verified && <span style={{ display: "flex", alignItems: "center", gap: 4, color: "#10b981", fontSize: "0.85rem", fontWeight: 700 }}>
                         <CheckCircle size={14} /> Verified Brand
                       </span>}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 32 }}>
                <div style={{ padding: 16, background: "#f8fafc", borderRadius: 20, border: "1px solid #f1f5f9" }}>
                  <p style={{ margin: "0 0 4px", color: "#94a3b8", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase" }}>Average Budget</p>
                  <p style={{ margin: 0, color: "#1e293b", fontWeight: 800, fontSize: "1.2rem" }}>₹{business.budget.toLocaleString()}</p>
                </div>
                <div style={{ padding: 16, background: "#f8fafc", borderRadius: 20, border: "1px solid #f1f5f9" }}>
                  <p style={{ margin: "0 0 4px", color: "#94a3b8", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase" }}>Registered Since</p>
                  <p style={{ margin: 0, color: "#1e293b", fontWeight: 700, fontSize: "1rem" }}>{new Date(business.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              <div style={{ marginBottom: 32 }}>
                <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#1e293b", fontSize: "1.1rem", marginBottom: 12 }}>About the Brand</h3>
                <p style={{ color: "#64748b", lineHeight: 1.8, fontSize: "1rem", margin: 0 }}>
                  {business.description || "No description provided. This brand is looking for high-quality influencers to collaborate on upcoming professional campaigns."}
                </p>
              </div>

              <div style={{ display: "flex", gap: 24, paddingTop: 24, borderTop: "1px solid #f1f5f9" }}>
                {business.website && (
                  <a href={business.website} target="_blank" style={{ display: "flex", alignItems: "center", gap: 8, color: "#6366f1", textDecoration: "none", fontWeight: 600, fontSize: "0.95rem" }}>
                    <Globe size={18} /> Official Website
                  </a>
                )}
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#64748b", fontWeight: 600, fontSize: "0.95rem" }}>
                  <MapPin size={18} /> India
                </div>
              </div>
            </div>
          </div>

          {/* Action Sidebar */}
          <div style={{ width: "100%", maxWidth: 340 }}>
            <div style={{ background: "#fff", borderRadius: 32, padding: 32, boxShadow: "0 10px 50px rgba(0,0,0,0.06)", position: "sticky", top: 100 }}>
              <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, color: "#1e293b", fontSize: "1.25rem", margin: "0 0 16px" }}>Interested?</h3>
              <p style={{ color: "#64748b", fontSize: "0.9rem", lineHeight: 1.6, marginBottom: 24 }}>
                Send a partnership proposal to **{business.business_name}** to start working together.
              </p>
              
              <button 
                onClick={() => setShowInquiryModal(true)}
                style={{ width: "100%", padding: "16px", background: "linear-gradient(135deg, #6366f1, #4f46e5)", color: "#fff", border: "none", borderRadius: 16, fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: "1rem", cursor: "pointer", boxShadow: "0 10px 25px rgba(99,102,241,0.3)", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transition: "transform 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-4px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
              >
                <Send size={18} /> Send Proposal
              </button>

              <div style={{ marginTop: 24, padding: 20, background: "#f0fdf4", borderRadius: 20, border: "1px solid #dcfce7" }}>
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <CheckCircle size={18} color="#10b981" style={{ marginTop: 2 }} />
                  <div>
                    <p style={{ margin: "0 0 4px", color: "#166534", fontWeight: 700, fontSize: "0.85rem" }}>Direct Response</p>
                    <p style={{ margin: 0, color: "#166534", fontSize: "0.78rem", opacity: 0.8, lineHeight: 1.4 }}>This brand usually responds within **24 hours**.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inquiry Proposal Modal */}
      {showInquiryModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 2000, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 32, padding: 40, width: "100%", maxWidth: 500, boxShadow: "0 20px 80px rgba(0,0,0,0.3)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "#1e293b", margin: 0 }}>Partnership Proposal</h2>
              <button onClick={() => setShowInquiryModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8" }}>✕</button>
            </div>

            <form onSubmit={handleInquirySubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div>
                <label style={{ display: "block", marginBottom: 8, fontSize: "0.85rem", fontWeight: 700, color: "#475569" }}>Proposal Title</label>
                <input 
                  type="text" required placeholder="e.g. Instagram Story Collaboration"
                  value={inquiryData.title}
                  onChange={e => setInquiryData(p => ({ ...p, title: e.target.value }))}
                  style={{ width: "100%", padding: "14px", border: "2px solid #f1f5f9", borderRadius: 14, fontSize: "1rem", outline: "none", boxSizing: "border-box" }}
                />
              </div>

              <div>
                <label style={{ display: "block", marginBottom: 8, fontSize: "0.85rem", fontWeight: 700, color: "#475569" }}>Description / Concept</label>
                <textarea 
                  required placeholder="Describe your creative idea for this brand..."
                  value={inquiryData.description}
                  onChange={e => setInquiryData(p => ({ ...p, description: e.target.value }))}
                  rows={4}
                  style={{ width: "100%", padding: "14px", border: "2px solid #f1f5f9", borderRadius: 14, fontSize: "1rem", outline: "none", boxSizing: "border-box", resize: "none" }}
                />
              </div>

              <div>
                <label style={{ display: "block", marginBottom: 8, fontSize: "0.85rem", fontWeight: 700, color: "#475569" }}>Asking Price (₹)</label>
                <div style={{ position: "relative" }}>
                  <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }}><IndianRupee size={16} /></div>
                  <input 
                    type="number" required placeholder="e.g. 5000"
                    value={inquiryData.budget}
                    onChange={e => setInquiryData(p => ({ ...p, budget: e.target.value }))}
                    style={{ width: "100%", padding: "14px 14px 14px 36px", border: "2px solid #f1f5f9", borderRadius: 14, fontSize: "1rem", outline: "none", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={inquiryLoading}
                style={{ width: "100%", padding: "16px", background: "linear-gradient(135deg, #6366f1, #4f46e5)", color: "#fff", border: "none", borderRadius: 16, fontWeight: 800, fontSize: "1rem", cursor: inquiryLoading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}
              >
                {inquiryLoading ? "Sending..." : <><Send size={18} /> Send Proposal</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
