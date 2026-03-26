import { useState } from "react";
import { useNavigate } from "react-router";
import { Mail, Lock, ArrowRight, Zap, Star, Users, TrendingUp, Shield } from "lucide-react";
import { login } from "../../services/api";
import { useAuth } from "../context/AuthContext";

const highlights = [
  { icon: <Users size={18} color="#6C63FF" />, text: "10,000+ verified influencers" },
  { icon: <TrendingUp size={18} color="#22c55e" />, text: "4.8% average engagement rate" },
  { icon: <Star size={18} color="#f59e0b" />, text: "50,000+ campaigns completed" },
];

export function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const response = await login(email, password);

      // Persist to AuthContext (also writes localStorage internally)
      setUser({
        user_id: response.user_id,
        email: response.email,
        name: response.name || "",
        role: response.role as any,
        profile_status: response.profile_status,
      });

      // Role-based redirect:
      // Business users → browse influencers (Influencer Dashboard)
      // Influencer users → browse businesses (Business Dashboard)
      // Admin → Admin Dashboard
      if (response.role === "business") {
        navigate("/dashboard/influencer");
      } else if (response.role === "influencer") {
        navigate("/dashboard/business");
      } else if (response.role === "admin") {
        navigate("/dashboard/admin");
      } else {
        navigate("/");
      }
    } catch (err: any) {
      setError(err.message || "Login failed. Please check your credentials.");
      setIsLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "13px 14px 13px 44px",
    border: "2px solid #eee",
    borderRadius: 12,
    fontSize: "0.95rem",
    fontFamily: "'Inter', sans-serif",
    transition: "border-color 0.2s, box-shadow 0.2s",
    outline: "none",
    boxSizing: "border-box",
    color: "#333",
    background: "#fafafa",
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Inter', sans-serif" }}>
      {/* Left panel — branding (desktop only) */}
      <div
        style={{
          display: "none",
          flex: "0 0 44%",
          background: "linear-gradient(135deg, #6C63FF 0%, #4338ca 100%)",
          padding: "40px 48px",
          flexDirection: "column",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
        }}
        className="auth-left-panel"
      >
        <style>{`
          @media (min-width: 900px) {
            .auth-left-panel { display: flex !important; }
            .auth-right-panel { min-height: unset !important; }
          }
        `}</style>

        {/* Decorative circles */}
        <div style={{ position: "absolute", top: -80, right: -80, width: 280, height: 280, borderRadius: "50%", background: "rgba(255,107,107,0.15)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -60, left: -60, width: 220, height: 220, borderRadius: "50%", background: "rgba(255,255,255,0.08)", pointerEvents: "none" }} />

        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 48, position: "relative", zIndex: 1 }}>
          <div
            style={{
              width: 42,
              height: 42,
              background: "rgba(255,255,255,0.2)",
              backdropFilter: "blur(8px)",
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Zap size={22} color="#fff" fill="#fff" />
          </div>
          <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, color: "#fff", fontSize: "1.25rem" }}>
            InfluenceHub
          </span>
        </div>

        <div style={{ position: "relative", zIndex: 1 }}>
          <h2
            style={{
              fontFamily: "'Poppins', sans-serif",
              fontWeight: 800,
              color: "#fff",
              fontSize: "2rem",
              lineHeight: 1.2,
              margin: "0 0 16px",
            }}
          >
            India's #1 Influencer Marketing Platform
          </h2>
          <p style={{ color: "rgba(255,255,255,0.78)", lineHeight: 1.75, fontSize: "0.95rem", marginBottom: 36 }}>
            Connect with thousands of verified creators and launch campaigns that deliver real results for your business.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {highlights.map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  background: "rgba(255,255,255,0.12)",
                  backdropFilter: "blur(8px)",
                  borderRadius: 12,
                  padding: "12px 16px",
                  border: "1px solid rgba(255,255,255,0.18)",
                }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.9)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {item.icon}
                </div>
                <span style={{ color: "#fff", fontWeight: 500, fontSize: "0.9rem" }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div
        className="auth-right-panel"
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 24px",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #f8f8ff 0%, #fff5f5 100%)",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 420,
            backgroundColor: "#fff",
            borderRadius: 24,
            boxShadow: "0 16px 56px rgba(0,0,0,0.1)",
            padding: "40px 32px",
          }}
        >
          {/* Mobile logo */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 28,
              justifyContent: "center",
            }}
            className="auth-mobile-logo"
          >
            <style>{`
              @media (min-width: 900px) { .auth-mobile-logo { display: none !important; } }
            `}</style>
            <div style={{ width: 34, height: 34, background: "linear-gradient(135deg, #6C63FF, #a78bfa)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Zap size={17} color="#fff" fill="#fff" />
            </div>
            <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "1.1rem", background: "linear-gradient(135deg, #6C63FF, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              InfluenceHub
            </span>
          </div>

          <h1
            style={{
              fontSize: "1.75rem",
              fontWeight: 700,
              fontFamily: "'Poppins', sans-serif",
              background: "linear-gradient(135deg, #6C63FF, #a78bfa)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              margin: "0 0 6px",
            }}
          >
            Welcome Back
          </h1>
          <p style={{ color: "#999", fontSize: "0.92rem", marginBottom: 28 }}>
            Sign in to your account to continue
          </p>

          {/* Error */}
          {error && (
            <div
              style={{
                backgroundColor: "#FFF0F0",
                color: "#d32f2f",
                padding: "12px 16px",
                borderRadius: 10,
                marginBottom: 16,
                fontSize: "0.85rem",
                border: "1px solid rgba(211, 47, 47, 0.2)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Email */}
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: "0.88rem", fontWeight: 600, color: "#444" }}>
                Email Address
              </label>
              <div style={{ position: "relative" }}>
                <Mail size={17} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#aaa", pointerEvents: "none" }} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = "#6C63FF"; e.target.style.boxShadow = "0 0 0 3px rgba(108,99,255,0.1)"; e.target.style.background = "#fff"; }}
                  onBlur={e => { e.target.style.borderColor = "#eee"; e.target.style.boxShadow = "none"; e.target.style.background = "#fafafa"; }}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: "0.88rem", fontWeight: 600, color: "#444" }}>
                Password
              </label>
              <div style={{ position: "relative" }}>
                <Lock size={17} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#aaa", pointerEvents: "none" }} />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = "#6C63FF"; e.target.style.boxShadow = "0 0 0 3px rgba(108,99,255,0.1)"; e.target.style.background = "#fff"; }}
                  onBlur={e => { e.target.style.borderColor = "#eee"; e.target.style.boxShadow = "none"; e.target.style.background = "#fafafa"; }}
                />
              </div>
            </div>

            {/* Remember & Forgot */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.85rem" }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", color: "#666", minHeight: "auto" }}>
                <input type="checkbox" style={{ cursor: "pointer" }} />
                Remember me
              </label>
              <a href="#" style={{ color: "#6C63FF", textDecoration: "none", fontWeight: 500 }}>
                Forgot password?
              </a>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: "100%",
                padding: "13px",
                marginTop: 6,
                background: "linear-gradient(135deg, #6C63FF, #a78bfa)",
                color: "#fff",
                border: "none",
                borderRadius: 12,
                fontFamily: "'Inter', sans-serif",
                fontWeight: 700,
                fontSize: "0.95rem",
                cursor: isLoading ? "not-allowed" : "pointer",
                opacity: isLoading ? 0.7 : 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "all 0.2s",
                boxShadow: "0 4px 14px rgba(108,99,255,0.3)",
              }}
              onMouseEnter={e => {
                if (!isLoading) e.currentTarget.style.boxShadow = "0 8px 24px rgba(108,99,255,0.4)";
              }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 4px 14px rgba(108,99,255,0.3)"; }}
            >
              {isLoading ? "Signing in..." : "Sign In"}
              {!isLoading && <ArrowRight size={16} />}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "20px 0 16px" }}>
            <div style={{ flex: 1, height: 1, backgroundColor: "#eee" }} />
            <span style={{ fontSize: "0.82rem", color: "#bbb" }}>or</span>
            <div style={{ flex: 1, height: 1, backgroundColor: "#eee" }} />
          </div>

          {/* ── Admin Quick Access Panel ── */}
          <div
            style={{
              border: "2px solid #6C63FF22",
              borderRadius: 14,
              padding: "16px 18px",
              background: "linear-gradient(135deg, #f8f8ff, #f0f0ff)",
              marginBottom: 4,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <div
                style={{
                  width: 28, height: 28, borderRadius: 8,
                  background: "linear-gradient(135deg,#6C63FF,#a78bfa)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                <Shield size={14} color="#fff" />
              </div>
              <span style={{ fontWeight: 700, fontSize: "0.88rem", color: "#6C63FF" }}>Admin Access</span>
              <span
                style={{
                  marginLeft: "auto", fontSize: "0.68rem", fontWeight: 700,
                  background: "#6C63FF", color: "#fff",
                  padding: "2px 8px", borderRadius: 20,
                }}
              >
                RESTRICTED
              </span>
            </div>
            <p style={{ fontSize: "0.78rem", color: "#888", margin: "0 0 12px", lineHeight: 1.5 }}>
              Admin login uses the same form above. Click below to auto-fill admin credentials.
            </p>
            <button
              type="button"
              onClick={() => {
                setEmail("lokesh8374@gmail.com");
                setPassword("Loke@8374");
              }}
              style={{
                width: "100%", padding: "10px",
                background: "linear-gradient(135deg,#6C63FF,#a78bfa)",
                color: "#fff", border: "none", borderRadius: 10,
                fontFamily: "'Inter', sans-serif", fontWeight: 700,
                fontSize: "0.85rem", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                boxShadow: "0 4px 12px rgba(108,99,255,0.25)",
                transition: "all 0.2s",
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 6px 18px rgba(108,99,255,0.4)"; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 4px 12px rgba(108,99,255,0.25)"; }}
            >
              <Shield size={15} /> Fill Admin Credentials
            </button>
          </div>

          {/* Sign up link */}
          <p style={{ textAlign: "center", marginTop: 18, fontSize: "0.88rem", color: "#888" }}>
            Don't have an account?{" "}
            <a
              onClick={() => navigate("/signup")}
              style={{ color: "#6C63FF", textDecoration: "none", fontWeight: 600, cursor: "pointer" }}
            >
              Sign up free
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
