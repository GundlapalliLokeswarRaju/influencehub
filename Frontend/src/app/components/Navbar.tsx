import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Zap, Menu, X, LogOut, Shield, Star, Briefcase } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ── role-based helpers ───────────────────────────────────────────
  const role = user?.role;

  // Business → browse Influencer Dashboard
  // Influencer → browse Business Dashboard
  // Admin → Admin Dashboard
  const getDashboardLink = () => {
    if (role === "admin") return "/dashboard/admin";
    if (role === "business") return "/dashboard/business";
    if (role === "influencer") return "/dashboard/influencer";
    return null;
  };

  const getDashboardLabel = () => {
    if (role === "admin") return "Admin Dashboard";
    if (role === "business") return "Find Influencers";
    if (role === "influencer") return "Find Businesses";
    return null;
  };

  const dashLink = getDashboardLink();
  const dashLabel = getDashboardLabel();

  // "Influencers" page is only for business users (and admin)
  const showInfluencersBrowse = role === "business" || role === "admin";

  return (
    <nav className="nav-root" ref={navRef}>
      {/* Main bar */}
      <div className="nav-inner">
        {/* Logo */}
        <Link to="/" className="nav-logo">
          <div className="nav-logo-icon">
            <Zap size={20} color="#fff" fill="#fff" />
          </div>
          <span className="nav-logo-text">InfluenceHub</span>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="nav-links">
          <li>
            <Link
              to="/"
              className={`nav-link ${isActive("/") && location.pathname === "/" ? "active" : ""}`}
            >
              Home
            </Link>
          </li>

          {/* Influencers page → only for business users */}
          {showInfluencersBrowse && (
            <li>
              <Link
                to="/influencers"
                className={`nav-link ${isActive("/influencers") ? "active" : ""}`}
              >
                Influencers
              </Link>
            </li>
          )}

          {/* Role-specific dashboard link */}
          {user && dashLink && (
            <li>
              <Link
                to={dashLink}
                className={`nav-link ${isActive(dashLink) ? "active" : ""}`}
                style={{ display: "flex", alignItems: "center", gap: 5 }}
              >
                {role === "admin" && <Shield size={14} />}
                {role === "business" && <Star size={14} />}
                {role === "influencer" && <Briefcase size={14} />}
                {dashLabel}
              </Link>
            </li>
          )}
        </ul>

        {/* Desktop Auth Buttons */}
        <div className="nav-actions">
          {user ? (
            <>
              {/* User chip */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 14px",
                  borderRadius: 20,
                  background:
                    role === "admin"
                      ? "linear-gradient(135deg,#6C63FF22,#a78bfa22)"
                      : role === "business"
                      ? "linear-gradient(135deg,#10b98122,#34d39922)"
                      : "linear-gradient(135deg,#f59e0b22,#fbbf2422)",
                  border:
                    role === "admin"
                      ? "1px solid #6C63FF44"
                      : role === "business"
                      ? "1px solid #10b98144"
                      : "1px solid #f59e0b44",
                }}
              >
                <span
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    color:
                      role === "admin"
                        ? "#6C63FF"
                        : role === "business"
                        ? "#10b981"
                        : "#f59e0b",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  {role}
                </span>
                <span style={{ fontSize: "0.85rem", fontWeight: 500, color: "#444" }}>
                  {user.name || user.email.split("@")[0]}
                </span>
              </div>

              {/* Logout */}
              <button
                className="btn-ghost"
                onClick={handleLogout}
                style={{ display: "flex", alignItems: "center", gap: 5 }}
              >
                <LogOut size={14} /> Logout
              </button>
            </>
          ) : (
            <>
              <button className="btn-ghost" onClick={() => navigate("/login")}>
                Login
              </button>
              <button className="btn-primary" onClick={() => navigate("/signup")}>
                Sign Up Free
              </button>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          className="nav-hamburger"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div className={`nav-mobile-menu ${mobileOpen ? "open" : ""}`}>
        <Link
          to="/"
          className={`nav-mobile-link ${location.pathname === "/" ? "active" : ""}`}
          onClick={() => setMobileOpen(false)}
        >
          🏠 Home
        </Link>

        {showInfluencersBrowse && (
          <Link
            to="/influencers"
            className={`nav-mobile-link ${isActive("/influencers") ? "active" : ""}`}
            onClick={() => setMobileOpen(false)}
          >
            🌟 Influencers
          </Link>
        )}

        {user && dashLink && (
          <Link
            to={dashLink}
            className={`nav-mobile-link ${isActive(dashLink) ? "active" : ""}`}
            onClick={() => setMobileOpen(false)}
          >
            {role === "admin" && "🛡️ "}
            {role === "business" && "⭐ "}
            {role === "influencer" && "🏢 "}
            {dashLabel}
          </Link>
        )}

        <div className="nav-mobile-actions">
          {user ? (
            <>
              <div
                style={{
                  padding: "10px 16px",
                  borderRadius: 10,
                  background: "#f8f8ff",
                  border: "1px solid #eee",
                  fontSize: "0.85rem",
                  color: "#666",
                  textAlign: "center",
                }}
              >
                Signed in as <strong>{user.name || user.email}</strong>
                <br />
                <span
                  style={{
                    fontSize: "0.75rem",
                    color:
                      role === "admin"
                        ? "#6C63FF"
                        : role === "business"
                        ? "#10b981"
                        : "#f59e0b",
                    fontWeight: 700,
                    textTransform: "uppercase",
                  }}
                >
                  {role}
                </span>
              </div>
              <button
                className="nav-mobile-btn outline"
                onClick={() => { handleLogout(); setMobileOpen(false); }}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
              >
                <LogOut size={14} /> Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="nav-mobile-btn outline"
                onClick={() => { navigate("/login"); setMobileOpen(false); }}
              >
                Login
              </button>
              <button
                className="nav-mobile-btn solid"
                onClick={() => { navigate("/signup"); setMobileOpen(false); }}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
