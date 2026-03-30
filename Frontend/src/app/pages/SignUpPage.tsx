import { useState } from "react";
import { useNavigate } from "react-router";
import { Mail, Lock, User, ArrowRight, Zap, CheckCircle, Briefcase, Users, Phone, Instagram } from "lucide-react";
import { signup, getInstagramAuthUrl } from "../../services/api";
import { useAuth } from "../context/AuthContext";

const perks = [
  "Free to join — no credit card needed",
  "Access 10,000+ verified influencers",
  "Real-time campaign analytics",
  "Money-back guarantee on campaigns",
];

export function SignUpPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "influencer" as "influencer" | "business",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);
    try {
      const response = await signup(
        formData.fullName,
        formData.email,
        formData.password,
        formData.role,
        formData.phone
      );

      // Persist user into AuthContext (also writes localStorage)
      setUser({
        user_id: response.user_id,
        email: response.email,
        name: formData.fullName,
        role: response.role as any,
        profile_status: "incomplete",
      });

      // Role-based redirect:
      if (formData.role === "business") {
        navigate("/dashboard/business");
      } else {
        navigate("/dashboard/influencer");
      }
    } catch (err: any) {
      setError(err.message || "Sign up failed. Please try again.");
    }
  };

  const handleInstagramSignUp = async () => {
    try {
      setIsLoading(true);
      setError("");
      console.log("Fetching Instagram Auth URL...");
      const res = await getInstagramAuthUrl(); // No user_id = signup flow
      console.log("Redirecting to Instagram:", res.auth_url);
      if (res.auth_url) {
        window.location.href = res.auth_url;
      } else {
        throw new Error("No Auth URL returned from backend.");
      }
    } catch (err: any) {
      console.error("Instagram signup error:", err);
      setError(err.message || "Failed to start Instagram signup.");
    } finally {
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
          background: "linear-gradient(135deg, #FF6B6B 0%, #ff8e53 100%)",
          padding: "40px 48px",
          flexDirection: "column",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
        }}
        className="signup-left-panel"
      >
        <style>{`
          @media (min-width: 900px) {
            .signup-left-panel { display: flex !important; }
          }
        `}</style>

        <div style={{ position: "absolute", top: -80, right: -80, width: 280, height: 280, borderRadius: "50%", background: "rgba(255,255,255,0.12)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -60, left: -60, width: 220, height: 220, borderRadius: "50%", background: "rgba(255,255,255,0.08)", pointerEvents: "none" }} />

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 48, position: "relative", zIndex: 1 }}>
          <div style={{ width: 42, height: 42, background: "rgba(255,255,255,0.22)", backdropFilter: "blur(8px)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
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
            Start Growing Your Brand Today
          </h2>
          <p style={{ color: "rgba(255,255,255,0.8)", lineHeight: 1.75, fontSize: "0.95rem", marginBottom: 36 }}>
            Join thousands of businesses and creators already using InfluenceHub to build authentic partnerships.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {perks.map((perk, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <CheckCircle size={15} color="#fff" fill="rgba(255,255,255,0.4)" />
                </div>
                <span style={{ color: "rgba(255,255,255,0.92)", fontSize: "0.9rem", fontWeight: 500 }}>{perk}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 24px",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #fff5f5 0%, #f8f8ff 100%)",
          overflowY: "auto",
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
            className="signup-mobile-logo"
            style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 28, justifyContent: "center" }}
          >
            <style>{`@media(min-width:900px){.signup-mobile-logo{display:none!important}}`}</style>
            <div style={{ width: 34, height: 34, background: "linear-gradient(135deg, #FF6B6B, #ff8e53)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Zap size={17} color="#fff" fill="#fff" />
            </div>
            <span style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 700, fontSize: "1.1rem", background: "linear-gradient(135deg, #FF6B6B, #ff8e53)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              InfluenceHub
            </span>
          </div>

          <h1
            style={{
              fontSize: "1.75rem",
              fontWeight: 700,
              fontFamily: "'Poppins', sans-serif",
              background: "linear-gradient(135deg, #FF6B6B, #ff8e53)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              margin: "0 0 6px",
            }}
          >
            Get Started
          </h1>
          <p style={{ color: "#999", fontSize: "0.92rem", marginBottom: 24 }}>
            Create your account to join our community
          </p>

          {/* Error */}
          {error && (
            <div
              style={{
                backgroundColor: "#FFF0F0",
                color: "#FF6B6B",
                padding: "12px 16px",
                borderRadius: 10,
                marginBottom: 16,
                fontSize: "0.85rem",
                border: "1px solid rgba(255,107,107,0.2)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSignUp} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Role Selection */}
            <div>
              <label style={{ display: "block", marginBottom: 8, fontSize: "0.88rem", fontWeight: 600, color: "#444" }}>Join as</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "12px 14px",
                    borderRadius: 10,
                    border: formData.role === "influencer" ? "2px solid #FF6B6B" : "2px solid #eee",
                    background: formData.role === "influencer" ? "rgba(255,107,107,0.05)" : "#fff",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={e => {
                    if (formData.role !== "influencer") {
                      (e.currentTarget as HTMLLabelElement).style.borderColor = "#ddd";
                    }
                  }}
                  onMouseLeave={e => {
                    if (formData.role !== "influencer") {
                      (e.currentTarget as HTMLLabelElement).style.borderColor = "#eee";
                    }
                  }}
                >
                  <input
                    type="radio"
                    name="role"
                    value="influencer"
                    checked={formData.role === "influencer"}
                    onChange={handleChange}
                    style={{ cursor: "pointer" }}
                  />
                  <div>
                    <Users size={16} style={{ color: "#FF6B6B" }} />
                  </div>
                  <span style={{ fontSize: "0.9rem", fontWeight: 500, color: "#333" }}>Influencer</span>
                </label>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "12px 14px",
                    borderRadius: 10,
                    border: formData.role === "business" ? "2px solid #FF6B6B" : "2px solid #eee",
                    background: formData.role === "business" ? "rgba(255,107,107,0.05)" : "#fff",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={e => {
                    if (formData.role !== "business") {
                      (e.currentTarget as HTMLLabelElement).style.borderColor = "#ddd";
                    }
                  }}
                  onMouseLeave={e => {
                    if (formData.role !== "business") {
                      (e.currentTarget as HTMLLabelElement).style.borderColor = "#eee";
                    }
                  }}
                >
                  <input
                    type="radio"
                    name="role"
                    value="business"
                    checked={formData.role === "business"}
                    onChange={handleChange}
                    style={{ cursor: "pointer" }}
                  />
                  <div>
                    <Briefcase size={16} style={{ color: "#FF6B6B" }} />
                  </div>
                  <span style={{ fontSize: "0.9rem", fontWeight: 500, color: "#333" }}>Business</span>
                </label>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label style={{ display: "block", marginBottom: 5, fontSize: "0.88rem", fontWeight: 600, color: "#444" }}>Full Name</label>
              <div style={{ position: "relative" }}>
                <User size={17} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#aaa", pointerEvents: "none" }} />
                <input
                  type="text" name="fullName" value={formData.fullName} onChange={handleChange}
                  placeholder="John Doe" required style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = "#FF6B6B"; e.target.style.boxShadow = "0 0 0 3px rgba(255,107,107,0.1)"; e.target.style.background = "#fff"; }}
                  onBlur={e => { e.target.style.borderColor = "#eee"; e.target.style.boxShadow = "none"; e.target.style.background = "#fafafa"; }}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label style={{ display: "block", marginBottom: 5, fontSize: "0.88rem", fontWeight: 600, color: "#444" }}>Email Address</label>
              <div style={{ position: "relative" }}>
                <Mail size={17} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#aaa", pointerEvents: "none" }} />
                <input
                  type="email" name="email" value={formData.email} onChange={handleChange}
                  placeholder="you@example.com" required style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = "#FF6B6B"; e.target.style.boxShadow = "0 0 0 3px rgba(255,107,107,0.1)"; e.target.style.background = "#fff"; }}
                  onBlur={e => { e.target.style.borderColor = "#eee"; e.target.style.boxShadow = "none"; e.target.style.background = "#fafafa"; }}
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label style={{ display: "block", marginBottom: 5, fontSize: "0.88rem", fontWeight: 600, color: "#444" }}>Phone Number</label>
              <div style={{ position: "relative" }}>
                <Phone size={17} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#aaa", pointerEvents: "none" }} />
                <input
                  type="tel" name="phone" value={formData.phone} onChange={handleChange}
                  placeholder="+91 9876543210" required style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = "#FF6B6B"; e.target.style.boxShadow = "0 0 0 3px rgba(255,107,107,0.1)"; e.target.style.background = "#fff"; }}
                  onBlur={e => { e.target.style.borderColor = "#eee"; e.target.style.boxShadow = "none"; e.target.style.background = "#fafafa"; }}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{ display: "block", marginBottom: 5, fontSize: "0.88rem", fontWeight: 600, color: "#444" }}>Password</label>
              <div style={{ position: "relative" }}>
                <Lock size={17} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#aaa", pointerEvents: "none" }} />
                <input
                  type="password" name="password" value={formData.password} onChange={handleChange}
                  placeholder="Min. 8 characters" required style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = "#FF6B6B"; e.target.style.boxShadow = "0 0 0 3px rgba(255,107,107,0.1)"; e.target.style.background = "#fff"; }}
                  onBlur={e => { e.target.style.borderColor = "#eee"; e.target.style.boxShadow = "none"; e.target.style.background = "#fafafa"; }}
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label style={{ display: "block", marginBottom: 5, fontSize: "0.88rem", fontWeight: 600, color: "#444" }}>Confirm Password</label>
              <div style={{ position: "relative" }}>
                <Lock size={17} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#aaa", pointerEvents: "none" }} />
                <input
                  type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                  placeholder="••••••••" required style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = "#FF6B6B"; e.target.style.boxShadow = "0 0 0 3px rgba(255,107,107,0.1)"; e.target.style.background = "#fff"; }}
                  onBlur={e => { e.target.style.borderColor = "#eee"; e.target.style.boxShadow = "none"; e.target.style.background = "#fafafa"; }}
                />
              </div>
            </div>

            {/* Terms */}
            <label style={{ display: "flex", alignItems: "flex-start", gap: 8, cursor: "pointer", fontSize: "0.83rem", color: "#666", lineHeight: 1.5, minHeight: "auto" }}>
              <input type="checkbox" required style={{ marginTop: 2, cursor: "pointer", flexShrink: 0 }} />
              <span>
                I agree to the{" "}
                <a href="#" style={{ color: "#FF6B6B", textDecoration: "none" }}>Terms of Service</a>{" "}
                and{" "}
                <a href="#" style={{ color: "#FF6B6B", textDecoration: "none" }}>Privacy Policy</a>
              </span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: "100%",
                padding: "13px",
                marginTop: 4,
                background: "linear-gradient(135deg, #FF6B6B, #ff8e53)",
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
                boxShadow: "0 4px 14px rgba(255,107,107,0.3)",
              }}
              onMouseEnter={e => {
                if (!isLoading) e.currentTarget.style.boxShadow = "0 8px 24px rgba(255,107,107,0.45)";
              }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 4px 14px rgba(255,107,107,0.3)"; }}
            >
              {isLoading ? "Creating account..." : "Create Account"}
              {!isLoading && <ArrowRight size={16} />}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "20px 0" }}>
            <div style={{ flex: 1, height: 1, backgroundColor: "#eee" }} />
            <span style={{ fontSize: "0.82rem", color: "#bbb" }}>or</span>
            <div style={{ flex: 1, height: 1, backgroundColor: "#eee" }} />
          </div>

          {/* Instagram */}
          <button
            type="button"
            onClick={handleInstagramSignUp}
            disabled={isLoading}
            style={{
              width: "100%",
              padding: "12px",
              border: "2px solid #eee",
              background: "#fff",
              borderRadius: 12,
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
              fontSize: "0.9rem",
              cursor: "pointer",
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              color: "#333",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#E1306C"; e.currentTarget.style.background = "#FFF5F8"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "#eee"; e.currentTarget.style.background = "#fff"; }}
          >
            <Instagram size={18} color="#E1306C" />
            Sign up with Instagram
          </button>

          <p style={{ textAlign: "center", marginTop: 18, fontSize: "0.88rem", color: "#888" }}>
            Already have an account?{" "}
            <a
              onClick={() => navigate("/login")}
              style={{ color: "#FF6B6B", textDecoration: "none", fontWeight: 600, cursor: "pointer" }}
            >
              Sign in here
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
