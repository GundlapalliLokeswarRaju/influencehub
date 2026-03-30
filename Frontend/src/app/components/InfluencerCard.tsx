import { Link } from "react-router";
import { MapPin, Users, TrendingUp } from "lucide-react";
import { Influencer } from "../data/influencers";

interface Props {
  influencer: Influencer;
}

export function InfluencerCard({ influencer }: Props) {
  // Determine card gradient based on category
  const gradients: { [key: string]: string } = {
    "Fashion": "linear-gradient(135deg, rgba(217, 70, 239, 0.08), rgba(236, 72, 153, 0.08))",
    "Food": "linear-gradient(135deg, rgba(249, 115, 22, 0.08), rgba(255, 107, 107, 0.08))",
    "Travel": "linear-gradient(135deg, rgba(6, 182, 212, 0.08), rgba(20, 184, 166, 0.08))",
    "Fitness": "linear-gradient(135deg, rgba(34, 197, 94, 0.08), rgba(132, 204, 22, 0.08))",
    "Beauty": "linear-gradient(135deg, rgba(236, 72, 153, 0.08), rgba(217, 70, 239, 0.08))",
    "Lifestyle": "linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(139, 92, 246, 0.08))",
    "Technology": "linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(99, 102, 241, 0.08))",
  };

  const categoryGradients: { [key: string]: string } = {
    "Fashion": "linear-gradient(135deg, #ec4899, #d946ef)",
    "Food": "linear-gradient(135deg, #f97316, #ff6b6b)",
    "Travel": "linear-gradient(135deg, #06b6d4, #14b8a6)",
    "Fitness": "linear-gradient(135deg, #22c55e, #84cc16)",
    "Beauty": "linear-gradient(135deg, #ec4899, #d946ef)",
    "Lifestyle": "linear-gradient(135deg, #6366f1, #8b5cf6)",
    "Technology": "linear-gradient(135deg, #3b82f6, #6366f1)",
  };

  const categoryColors: { [key: string]: string } = {
    "Fashion": "#ec4899",
    "Food": "#f97316",
    "Travel": "#06b6d4",
    "Fitness": "#22c55e",
    "Beauty": "#ec4899",
    "Lifestyle": "#6366f1",
    "Technology": "#3b82f6",
  };

  const cardBg = gradients[influencer.category] || "linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(217, 70, 239, 0.08))";
  const categoryGradient = categoryGradients[influencer.category] || "linear-gradient(135deg, #6C63FF, #FF6B6B)";
  const categoryColor = categoryColors[influencer.category] || "#6C63FF";

  return (
    <div
      style={{
        background: cardBg,
        borderRadius: 20,
        padding: "20px 16px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
        boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        cursor: "pointer",
        border: "1px solid rgba(99, 102, 241, 0.08)",
        animation: "fadeInUp 0.6s ease-out",
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(-12px)";
        (e.currentTarget as HTMLDivElement).style.boxShadow = "0 20px 40px rgba(0,0,0,0.12)";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 24px rgba(0,0,0,0.07)";
      }}
    >
      {/* Avatar with animated ring */}
      <div
        style={{
          padding: 4,
          background: categoryGradient,
          borderRadius: "50%",
          position: "relative",
          animation: "pulse 2s ease-in-out infinite",
        }}
      >
        <img
          src={influencer.avatar}
          alt={influencer.name}
          style={{
            width: 80,
            height: 80,
            borderRadius: "50%",
            objectFit: "cover",
            border: "4px solid #fff",
            display: "block",
            transition: "transform 0.3s ease",
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLImageElement).style.transform = "scale(1.08)";
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLImageElement).style.transform = "scale(1)";
          }}
        />
      </div>

      {/* Name & Username */}
      <div style={{ textAlign: "center" }}>
        <p
          style={{
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 700,
            color: "#1a1a2e",
            fontSize: "1.05rem",
            margin: 0,
          }}
        >
          {influencer.username}
        </p>
        <p
          style={{
            color: "#888",
            fontSize: "0.82rem",
            margin: "4px 0 0",
            fontFamily: "'Inter', sans-serif",
            fontWeight: 500,
          }}
        >
          {influencer.name}
        </p>
      </div>

      {/* Followers with vibrant badge */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: `linear-gradient(135deg, ${categoryColor}15, ${categoryColor}08)`,
          padding: "8px 16px",
          borderRadius: 20,
          border: `1px solid ${categoryColor}30`,
          transition: "all 0.3s ease",
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLDivElement).style.transform = "scale(1.05)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.transform = "scale(1)";
        }}
      >
        <Users size={14} color={categoryColor} style={{ animation: "float 3s ease-in-out infinite" }} />
        <span
          style={{
            color: categoryColor,
            fontSize: "0.85rem",
            fontWeight: 700,
            fontFamily: "'Inter', sans-serif",
          }}
        >
          {influencer.followersDisplay} Followers
        </span>
      </div>

      {/* Category & Location */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", width: "100%" }}>
        <span
          style={{
            background: `linear-gradient(135deg, ${categoryColor}, ${categoryColor}dd)`,
            color: "#fff",
            padding: "6px 12px",
            borderRadius: 20,
            fontSize: "0.78rem",
            fontWeight: 700,
            fontFamily: "'Inter', sans-serif",
            boxShadow: `0 4px 12px ${categoryColor}40`,
          }}
        >
          {influencer.category}
        </span>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            color: "#888",
            fontSize: "0.78rem",
            fontFamily: "'Inter', sans-serif",
            fontWeight: 500,
          }}
        >
          <MapPin size={12} style={{ animation: "float 3s ease-in-out infinite" }} />
          {influencer.location}
        </span>
      </div>

      {/* Engagement Rate */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "linear-gradient(135deg, rgba(34, 197, 94, 0.12), rgba(132, 204, 22, 0.08))",
          padding: "8px 14px",
          borderRadius: 20,
          width: "100%",
          justifyContent: "center",
          border: "1px solid rgba(34, 197, 94, 0.2)",
          transition: "all 0.3s ease",
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLDivElement).style.transform = "scale(1.05)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.transform = "scale(1)";
        }}
      >
        <TrendingUp size={14} color="#22c55e" style={{ animation: "bounce 1s ease-in-out infinite" }} />
        <span
          style={{
            color: "#16a34a",
            fontSize: "0.82rem",
            fontWeight: 700,
            fontFamily: "'Inter', sans-serif",
          }}
        >
          Engagement: {influencer.engagementRate}%
        </span>
      </div>

      {/* CTA Button with vibrant gradient */}
      <Link
        to={`/influencers/${influencer.id}`}
        style={{
          display: "block",
          width: "100%",
          textAlign: "center",
          padding: "12px 0",
          borderRadius: 12,
          background: categoryGradient,
          color: "#fff",
          fontFamily: "'Inter', sans-serif",
          fontWeight: 700,
          fontSize: "0.9rem",
          textDecoration: "none",
          boxShadow: `0 8px 20px ${categoryColor}40`,
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          marginTop: 4,
          position: "relative",
          overflow: "hidden",
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLAnchorElement).style.boxShadow = `0 12px 30px ${categoryColor}60`;
          (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-3px) scale(1.02)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLAnchorElement).style.boxShadow = `0 8px 20px ${categoryColor}40`;
          (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0) scale(1)";
        }}
      >
        View Profile
      </Link>
    </div>
  );
}
