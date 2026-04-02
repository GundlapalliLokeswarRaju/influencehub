import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import {
  Shield, RefreshCw, Users, Zap, CheckCircle, Send,
  TrendingUp, Search, ArrowLeft, ChevronRight, Loader2,
  Building2, Star, IndianRupee, Bot, X, Sparkles, MessageSquare,
} from "lucide-react";
import { getAllCampaignsAdmin, updateAdminCampaignStatus, getAIAdminChatResponse } from "../../services/api";

// ── Workflow Steps ───────────────────────────────────────────────────────────
const STEPS = [
  { id: "awaiting_admin",        label: "Awaiting Review",      shortLabel: "Received",   icon: "📥", color: "#6C63FF" },
  { id: "admin_vetted",          label: "Admin Vetted",         shortLabel: "Vetted",     icon: "🔍", color: "#8b5cf6" },
  { id: "influencer_contacted",  label: "Influencer Contacted", shortLabel: "Contacting", icon: "📞", color: "#f59e0b" },
  { id: "influencer_accepted",   label: "Influencer Accepted",  shortLabel: "Accepted",   icon: "✅", color: "#10b981" },
  { id: "proposal_moved",        label: "Proposal Forwarded",   shortLabel: "Forwarded",  icon: "🚀", color: "#3b82f6" },
  { id: "active",                label: "Campaign Live",        shortLabel: "Live",       icon: "⚡", color: "#22c55e" },
];

function getStepIdx(id: string) {
  return STEPS.findIndex(s => s.id === id);
}

// ── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, type }: { msg: string; type: "success" | "error" }) {
  return (
    <div style={{
      position: "fixed", top: 80, right: 24, zIndex: 9999,
      background: type === "success" ? "linear-gradient(135deg,#22c55e,#16a34a)" : "linear-gradient(135deg,#ef4444,#dc2626)",
      color: "#fff", padding: "14px 22px", borderRadius: 16,
      boxShadow: "0 8px 32px rgba(0,0,0,0.2)", fontFamily: "'Inter',sans-serif",
      fontWeight: 600, fontSize: "0.9rem", animation: "slideIn 0.3s ease",
      display: "flex", alignItems: "center", gap: 10, maxWidth: 380,
    }}>
      {type === "success" ? <CheckCircle size={18} /> : <Shield size={18} />}
      {msg}
    </div>
  );
}

// ── Campaign Card ────────────────────────────────────────────────────────────
function CampaignCard({
  campaign, onAdvance, advancing,
}: {
  campaign: any;
  onAdvance: (id: string, nextStatus: string) => void;
  advancing: string | null;
}) {
  const currentIdx = getStepIdx(campaign.admin_status || "awaiting_admin");
  const isLive = campaign.status === "active" || campaign.admin_status === "active";
  const finalIdx = isLive ? 5 : currentIdx;
  const currentStep = STEPS[finalIdx] || STEPS[0];
  const nextStep = STEPS[finalIdx + 1];
  const isAdvancing = advancing === campaign.id;

  return (
    <div style={{
      background: "#fff", borderRadius: 24, overflow: "hidden",
      boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
      border: "1px solid rgba(108,99,255,0.08)",
      transition: "transform 0.2s, box-shadow 0.2s",
    }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "0 12px 40px rgba(108,99,255,0.12)"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 24px rgba(0,0,0,0.07)"; }}
    >
      {/* Top accent bar */}
      <div style={{ height: 4, background: `linear-gradient(90deg, ${currentStep.color}, ${currentStep.color}66)` }} />

      <div style={{ padding: "20px 24px" }}>
        {/* Header row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: "0 0 6px", fontFamily: "'Poppins',sans-serif", fontWeight: 700, color: "#1a1a2e", fontSize: "1rem" }}>
              {campaign.title}
            </h3>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.8rem", color: "#888" }}>
                <Building2 size={12} /> {campaign.business?.name || "Unknown Brand"}
              </span>
              <span style={{ color: "#ccc" }}>→</span>
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.8rem", color: "#888" }}>
                <Star size={12} /> @{campaign.influencer?.username || "unknown"}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.8rem", color: "#22c55e", fontWeight: 700 }}>
                <IndianRupee size={12} /> ₹{(campaign.budget || 0).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Current Status Badge */}
          <div style={{
            padding: "6px 14px", borderRadius: 20,
            background: `${currentStep.color}18`,
            border: `1.5px solid ${currentStep.color}40`,
            display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap",
          }}>
            <span style={{ fontSize: "1rem" }}>{currentStep.icon}</span>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, color: currentStep.color }}>
              {currentStep.shortLabel}
            </span>
          </div>
        </div>

        {/* AI Status Message */}
        {campaign.ai_tracker_summary && (
          <div style={{
            background: "linear-gradient(135deg, rgba(108,99,255,0.06), rgba(108,99,255,0.02))",
            border: "1px dashed rgba(108,99,255,0.25)",
            borderRadius: 12, padding: "10px 14px", marginBottom: 18,
            display: "flex", alignItems: "flex-start", gap: 8,
          }}>
            <Zap size={14} color="#6C63FF" style={{ flexShrink: 0, marginTop: 2 }} />
            <p style={{ margin: 0, fontSize: "0.8rem", color: "#555", fontStyle: "italic", lineHeight: 1.5 }}>
              {campaign.ai_tracker_summary}
            </p>
          </div>
        )}

        {/* Progress stepper */}
        <div style={{ position: "relative", marginBottom: 20 }}>
          {/* Track */}
          <div style={{ position: "absolute", top: 14, left: 14, right: 14, height: 3, background: "#f0f0f0", borderRadius: 2 }}>
            <div style={{
              height: "100%", borderRadius: 2,
              width: `${(finalIdx / (STEPS.length - 1)) * 100}%`,
              background: `linear-gradient(90deg, ${STEPS[0].color}, ${currentStep.color})`,
              transition: "width 0.8s ease",
            }} />
          </div>
          {/* Dots */}
          <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
            {STEPS.map((s, idx) => {
              const done = idx <= finalIdx;
              const current = idx === finalIdx;
              return (
                <div key={s.id} title={s.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%",
                    background: done ? s.color : "#f0f0f0",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: current ? `0 0 0 5px ${s.color}25` : "none",
                    transition: "all 0.4s ease",
                    fontSize: "0.7rem",
                  }}>
                    {done && idx < finalIdx
                      ? <CheckCircle size={13} color="#fff" />
                      : <span style={{ color: done ? "#fff" : "#ccc", fontSize: "0.65rem" }}>{s.icon}</span>
                    }
                  </div>
                  <span style={{
                    fontSize: "0.55rem", fontWeight: done ? 700 : 400,
                    color: done ? "#333" : "#ccc", textAlign: "center",
                    textTransform: "uppercase", letterSpacing: "0.04em", width: 52,
                  }}>
                    {s.shortLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Business / Influencer info */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
          <div style={{ background: "#fafaff", borderRadius: 12, padding: "10px 14px" }}>
            <p style={{ margin: "0 0 2px", fontSize: "0.65rem", color: "#aaa", textTransform: "uppercase", letterSpacing: "0.06em" }}>Business</p>
            <p style={{ margin: 0, fontWeight: 700, color: "#333", fontSize: "0.82rem" }}>{campaign.business?.name}</p>
            <p style={{ margin: 0, fontSize: "0.72rem", color: "#999" }}>{campaign.business?.email}</p>
          </div>
          <div style={{ background: "#fafaff", borderRadius: 12, padding: "10px 14px" }}>
            <p style={{ margin: "0 0 2px", fontSize: "0.65rem", color: "#aaa", textTransform: "uppercase", letterSpacing: "0.06em" }}>Influencer</p>
            <p style={{ margin: 0, fontWeight: 700, color: "#333", fontSize: "0.82rem" }}>@{campaign.influencer?.username}</p>
            <p style={{ margin: 0, fontSize: "0.72rem", color: "#999" }}>{(campaign.influencer?.followers || 0).toLocaleString()} followers</p>
          </div>
        </div>

        {/* Action Button */}
        {!isLive && nextStep ? (
          <button
            onClick={() => onAdvance(campaign.id, nextStep.id)}
            disabled={isAdvancing}
            style={{
              width: "100%", padding: "12px 16px",
              background: isAdvancing ? "#e0e0e0" : `linear-gradient(135deg, ${currentStep.color}, ${nextStep.color})`,
              color: "#fff", border: "none", borderRadius: 14,
              fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: "0.88rem",
              cursor: isAdvancing ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              boxShadow: isAdvancing ? "none" : `0 4px 16px ${currentStep.color}40`,
              transition: "all 0.3s",
            }}
          >
            {isAdvancing ? (
              <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Updating & Generating AI Summary…</>
            ) : (
              <><ChevronRight size={16} /> Move to: {nextStep.icon} {nextStep.label}</>
            )}
          </button>
        ) : isLive ? (
          <div style={{
            width: "100%", padding: "12px 16px", borderRadius: 14,
            background: "linear-gradient(135deg,#22c55e,#16a34a)",
            color: "#fff", fontWeight: 700, fontSize: "0.88rem",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}>
            <CheckCircle size={16} /> Campaign is Live!
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ── Admin AI Chatbot ───────────────────────────────────────────────────
function AdminChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(() => { scrollToBottom(); }, [messages]);

  const handleOpen = () => {
    setOpen(true);
    if (!hasGreeted) {
      setMessages([{
        role: "assistant",
        content: "Welcome to the Admin Command Center AI! 🛡️\n\nI can help you:\n\u2022 Prioritize and manage campaign workflows\n\u2022 Analyze platform performance trends\n\u2022 Draft communications to influencers/brands\n\u2022 Suggest optimization strategies\n\nWhat would you like to work on?",
      }]);
      setHasGreeted(true);
    }
  };

  const sendMessage = async () => {
    const q = input.trim();
    if (!q || loading) return;
    const newHistory = [...messages, { role: "user", content: q }];
    setMessages(newHistory);
    setInput("");
    setLoading(true);
    try {
      const res = await getAIAdminChatResponse(q, messages);
      setMessages([...newHistory, { role: "assistant", content: res.reply }]);
    } catch {
      setMessages([...newHistory, { role: "assistant", content: "I encountered an issue. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const QUICK = [
    "Summarize pending campaigns",
    "How to improve match quality?",
    "Draft influencer outreach message",
    "Platform workflow tips",
  ];

  return (
    <>
      {/* Floating Trigger Button */}
      {!open && (
        <button
          onClick={handleOpen}
          style={{
            position: "fixed", bottom: 28, right: 28, zIndex: 1000,
            width: 60, height: 60, borderRadius: "50%", border: "none",
            background: "linear-gradient(135deg, #6C63FF, #a855f7)",
            boxShadow: "0 8px 32px rgba(108,99,255,0.5)",
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            animation: "pulseGlow 2.5s ease-in-out infinite",
            transition: "transform 0.2s",
          }}
          onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.1)"}
          onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)"}
        >
          <Bot size={26} color="#fff" />
        </button>
      )}

      {/* Chat Panel */}
      {open && (
        <div style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 1000,
          width: 380, height: 560, borderRadius: 24,
          background: "linear-gradient(160deg, #0f0c29, #1a1550)",
          border: "1px solid rgba(108,99,255,0.3)",
          boxShadow: "0 24px 80px rgba(108,99,255,0.35), 0 0 0 1px rgba(255,255,255,0.05)",
          display: "flex", flexDirection: "column", overflow: "hidden",
          animation: "slideUpChat 0.35s cubic-bezier(0.34,1.56,0.64,1)",
          fontFamily: "'Inter',sans-serif",
        }}>

          {/* Header */}
          <div style={{
            background: "linear-gradient(135deg, rgba(108,99,255,0.4), rgba(168,85,247,0.3))",
            backdropFilter: "blur(20px)",
            borderBottom: "1px solid rgba(108,99,255,0.2)",
            padding: "16px 18px", display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 38, height: 38, borderRadius: 12,
                background: "linear-gradient(135deg,#6C63FF,#a855f7)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 4px 12px rgba(108,99,255,0.4)",
              }}>
                <Sparkles size={18} color="#fff" />
              </div>
              <div>
                <p style={{ margin: 0, color: "#fff", fontWeight: 700, fontSize: "0.9rem", fontFamily: "'Poppins',sans-serif" }}>Admin AI</p>
                <p style={{ margin: 0, color: "rgba(255,255,255,0.5)", fontSize: "0.68rem" }}>
                  {loading ? "Thinking..." : "Command Center Assistant"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{ background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 8, cursor: "pointer", padding: 6, display: "flex", alignItems: "center", color: "rgba(255,255,255,0.6)" }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "14px 14px 4px", display: "flex", flexDirection: "column", gap: 10 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                {m.role === "assistant" && (
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%", flexShrink: 0, marginRight: 8, marginTop: 2,
                    background: "linear-gradient(135deg,#6C63FF,#a855f7)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Shield size={13} color="#fff" />
                  </div>
                )}
                <div style={{
                  maxWidth: "78%", padding: "10px 13px", borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                  background: m.role === "user"
                    ? "linear-gradient(135deg,#6C63FF,#a855f7)"
                    : "rgba(255,255,255,0.07)",
                  border: m.role === "user" ? "none" : "1px solid rgba(255,255,255,0.08)",
                  color: "#fff", fontSize: "0.82rem", lineHeight: 1.55, whiteSpace: "pre-wrap",
                }}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#6C63FF,#a855f7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Shield size={13} color="#fff" />
                </div>
                <div style={{ background: "rgba(255,255,255,0.07)", borderRadius: "16px 16px 16px 4px", padding: "10px 14px", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    {[0,1,2].map(d => (
                      <div key={d} style={{ width: 6, height: 6, borderRadius: "50%", background: "#a855f7", animation: `bounce 1.2s ease-in-out ${d * 0.2}s infinite` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Prompts */}
          {messages.length <= 1 && !loading && (
            <div style={{ padding: "6px 12px", display: "flex", flexWrap: "wrap", gap: 6 }}>
              {QUICK.map((q, i) => (
                <button key={i} onClick={() => { setInput(q); }}
                  style={{
                    padding: "5px 11px", borderRadius: 20, border: "1px solid rgba(108,99,255,0.35)",
                    background: "rgba(108,99,255,0.12)", color: "rgba(255,255,255,0.75)",
                    fontSize: "0.7rem", cursor: "pointer", transition: "all 0.2s", fontWeight: 500,
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(108,99,255,0.28)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(108,99,255,0.12)"; }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{ padding: "10px 12px 14px", display: "flex", gap: 8 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
              placeholder="Ask Admin AI anything..."
              style={{
                flex: 1, padding: "10px 14px",
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(108,99,255,0.25)",
                borderRadius: 14, color: "#fff", fontSize: "0.82rem", outline: "none",
              }}
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              style={{
                width: 42, height: 42, borderRadius: 12, border: "none",
                background: loading || !input.trim() ? "rgba(255,255,255,0.08)" : "linear-gradient(135deg,#6C63FF,#a855f7)",
                cursor: loading || !input.trim() ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0, transition: "all 0.2s",
                boxShadow: loading || !input.trim() ? "none" : "0 4px 14px rgba(108,99,255,0.4)",
              }}
            >
              {loading ? <Loader2 size={17} color="rgba(255,255,255,0.4)" style={{ animation: "spin 1s linear infinite" }} /> : <Send size={17} color="#fff" />}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ── Admin Command Center ─────────────────────────────────────────────────────
export function AdminCommandCenter() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [advancing, setAdvancing] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const userRole = localStorage.getItem("role");
  if (userRole !== "admin") {
    navigate("/");
    return null;
  }

  const showToast = (msg: string, type: "success" | "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllCampaignsAdmin();
      setCampaigns(res.campaigns || []);
    } catch {
      showToast("Failed to load campaigns.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCampaigns(); }, [fetchCampaigns]);

  const handleAdvance = async (campaign_id: string, nextStatus: string) => {
    setAdvancing(campaign_id);
    try {
      const res = await updateAdminCampaignStatus(campaign_id, nextStatus);
      showToast(`✅ Moved! AI Summary: "${res.ai_summary.slice(0, 60)}…"`, "success");
      // Update local state immediately for snappy UX
      setCampaigns(prev => prev.map(c =>
        c.id === campaign_id
          ? { ...c, admin_status: nextStatus, ai_tracker_summary: res.ai_summary }
          : c
      ));
    } catch {
      showToast("Failed to update status.", "error");
    } finally {
      setAdvancing(null);
    }
  };

  // Filter and search
  const filtered = campaigns.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = !q || c.title?.toLowerCase().includes(q)
      || c.business?.name?.toLowerCase().includes(q)
      || c.influencer?.username?.toLowerCase().includes(q);
    const matchStatus = filterStatus === "all" || c.admin_status === filterStatus;
    return matchSearch && matchStatus;
  });

  // Stats
  const stats = {
    total: campaigns.length,
    pending: campaigns.filter(c => c.admin_status === "awaiting_admin").length,
    inProgress: campaigns.filter(c => ["admin_vetted", "influencer_contacted", "influencer_accepted", "proposal_moved"].includes(c.admin_status)).length,
    live: campaigns.filter(c => c.admin_status === "active" || c.status === "active").length,
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)", fontFamily: "'Inter',sans-serif" }}>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes slideIn { from { transform: translateX(100px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes fadeInUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes pulseGlow { 0%,100% { box-shadow: 0 8px 32px rgba(108,99,255,0.5); } 50% { box-shadow: 0 8px 48px rgba(168,85,247,0.8); } }
        @keyframes slideUpChat { from { transform: translateY(30px) scale(0.95); opacity: 0; } to { transform: translateY(0) scale(1); opacity: 1; } }
        @keyframes bounce { 0%,80%,100% { transform: translateY(0); } 40% { transform: translateY(-6px); } }
      `}</style>

      {toast && <Toast msg={toast.msg} type={toast.type} />}

      {/* Header */}
      <div style={{ background: "rgba(255,255,255,0.04)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "0 24px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 70 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button
              onClick={() => navigate("/dashboard/admin")}
              style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", padding: "8px 14px", borderRadius: 10, cursor: "pointer", fontSize: "0.82rem", fontWeight: 500 }}
            >
              <ArrowLeft size={14} /> Admin Dashboard
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#6C63FF,#FF6B6B)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Shield size={18} color="#fff" />
              </div>
              <div>
                <h1 style={{ margin: 0, color: "#fff", fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: "1.1rem", letterSpacing: "-0.02em" }}>
                  Command Center
                </h1>
                <p style={{ margin: 0, color: "rgba(255,255,255,0.5)", fontSize: "0.72rem" }}>AI-Powered Collaboration Workflow</p>
              </div>
            </div>
          </div>
          <button
            onClick={fetchCampaigns}
            disabled={loading}
            style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", padding: "9px 18px", borderRadius: 10, cursor: loading ? "not-allowed" : "pointer", fontSize: "0.82rem", fontWeight: 600, transition: "all 0.2s" }}
          >
            <RefreshCw size={14} style={{ animation: loading ? "spin 1s linear infinite" : "none" }} />
            Refresh
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 24px" }}>

        {/* Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32, animation: "fadeInUp 0.4s ease" }}>
          {[
            { label: "Total Requests", value: stats.total, icon: <Users size={20} />, color: "#6C63FF" },
            { label: "Awaiting Action", value: stats.pending, icon: <Shield size={20} />, color: "#f59e0b" },
            { label: "In Progress", value: stats.inProgress, icon: <Send size={20} />, color: "#3b82f6" },
            { label: "Live Campaigns", value: stats.live, icon: <TrendingUp size={20} />, color: "#22c55e" },
          ].map((s, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.06)", backdropFilter: "blur(10px)",
              borderRadius: 20, padding: "20px 22px", border: "1px solid rgba(255,255,255,0.08)",
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: `${s.color}20`, display: "flex", alignItems: "center", justifyContent: "center", color: s.color }}>
                  {s.icon}
                </div>
                <span style={{ fontSize: "2rem", fontFamily: "'Poppins',sans-serif", fontWeight: 800, color: "#fff" }}>{s.value}</span>
              </div>
              <p style={{ margin: 0, color: "rgba(255,255,255,0.5)", fontSize: "0.78rem", fontWeight: 500 }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Search + Filters */}
        <div style={{ display: "flex", gap: 12, marginBottom: 28, flexWrap: "wrap", animation: "fadeInUp 0.5s ease" }}>
          <div style={{ flex: 1, minWidth: 240, position: "relative" }}>
            <Search size={16} color="rgba(255,255,255,0.4)" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
            <input
              type="text"
              placeholder="Search by campaign, brand, or influencer…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: "100%", padding: "12px 14px 12px 42px",
                background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 14, color: "#fff", fontSize: "0.88rem", outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {[["all", "All"], ["awaiting_admin", "📥 New"], ["admin_vetted", "🔍 Vetted"], ["influencer_contacted", "📞 Contacting"], ["influencer_accepted", "✅ Accepted"], ["proposal_moved", "🚀 Forwarded"], ["active", "⚡ Live"]].map(([val, lbl]) => (
              <button
                key={val}
                onClick={() => setFilterStatus(val)}
                style={{
                  padding: "8px 14px", borderRadius: 20, border: "1.5px solid",
                  borderColor: filterStatus === val ? "#6C63FF" : "rgba(255,255,255,0.12)",
                  background: filterStatus === val ? "rgba(108,99,255,0.25)" : "rgba(255,255,255,0.05)",
                  color: filterStatus === val ? "#a78bfa" : "rgba(255,255,255,0.5)",
                  fontSize: "0.75rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s", whiteSpace: "nowrap",
                }}
              >{lbl}</button>
            ))}
          </div>
        </div>

        {/* Campaign Grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <Loader2 size={48} color="#6C63FF" style={{ animation: "spin 1s linear infinite", marginBottom: 16 }} />
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.9rem" }}>Loading campaigns…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", animation: "fadeInUp 0.4s ease" }}>
            <div style={{ fontSize: "3rem", marginBottom: 16 }}>🎯</div>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "1rem", fontWeight: 500 }}>
              {campaigns.length === 0 ? "No collaboration requests yet." : "No campaigns match your filters."}
            </p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(420px, 1fr))", gap: 24, animation: "fadeInUp 0.5s ease" }}>
            {filtered.map(c => (
              <CampaignCard
                key={c.id}
                campaign={c}
                onAdvance={handleAdvance}
                advancing={advancing}
              />
            ))}
          </div>
        )}
      </div>
      <AdminChatbot />
    </div>
  );
}

