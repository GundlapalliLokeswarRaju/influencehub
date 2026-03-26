import { Link } from "react-router";
import { MapPin, Users, TrendingUp } from "lucide-react";
import { Influencer } from "../data/influencers";

interface Props {
  influencer: Influencer;
}

export function InfluencerCard({ influencer }: Props) {
  return (
    <div
      style={{
        backgroundColor: "#fff",
        borderRadius: 20,
        padding: "20px 16px md:28px md:20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
        boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
        transition: "transform 0.25s, box-shadow 0.25s",
        cursor: "pointer",
        border: "1px solid rgba(108,99,255,0.06)",
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(-4px)";
        (e.currentTarget as HTMLDivElement).style.boxShadow = "0 12px 36px rgba(108,99,255,0.15)";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 24px rgba(0,0,0,0.07)";
      }}
    >
      {/* Avatar with ring */}
      <div
        style={{
          padding: 3,
          background: "linear-gradient(135deg, #6C63FF, #FF6B6B)",
          borderRadius: "50%",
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
            border: "3px solid #fff",
            display: "block",
          }}
        />
      </div>

      {/* Name & Username */}
      <div style={{ textAlign: "center" }}>
        <p
          style={{
            fontFamily: "'Poppins', sans-serif",
            fontWeight: 600,
            color: "#333",
            fontSize: "1rem",
            margin: 0,
          }}
        >
          {influencer.username}
        </p>
        <p
          style={{
            color: "#888",
            fontSize: "0.82rem",
            margin: "2px 0 0",
            fontFamily: "'Inter', sans-serif",
          }}
        >
          {influencer.name}
        </p>
      </div>

      {/* Followers */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          backgroundColor: "#EEF0FD",
          padding: "6px 14px",
          borderRadius: 20,
        }}
      >
        <Users size={14} color="#6C63FF" />
        <span
          style={{
            color: "#6C63FF",
            fontSize: "0.82rem",
            fontWeight: 600,
            fontFamily: "'Inter', sans-serif",
          }}
        >
          {influencer.followersDisplay} Followers
        </span>
      </div>

      {/* Category & Location */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        <span
          style={{
            backgroundColor: "#FFF0F0",
            color: "#FF6B6B",
            padding: "4px 12px",
            borderRadius: 20,
            fontSize: "0.78rem",
            fontWeight: 600,
            fontFamily: "'Inter', sans-serif",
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
          }}
        >
          <MapPin size={12} />
          {influencer.location}
        </span>
      </div>

      {/* Engagement Rate */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          backgroundColor: "#F0FDF4",
          padding: "6px 14px",
          borderRadius: 20,
          width: "100%",
          justifyContent: "center",
        }}
      >
        <TrendingUp size={14} color="#22c55e" />
        <span
          style={{
            color: "#16a34a",
            fontSize: "0.82rem",
            fontWeight: 600,
            fontFamily: "'Inter', sans-serif",
          }}
        >
          Engagement: {influencer.engagementRate}%
        </span>
      </div>

      {/* CTA Button */}
      <Link
        to={`/influencers/${influencer.id}`}
        style={{
          display: "block",
          width: "100%",
          textAlign: "center",
          padding: "12px 0",
          borderRadius: 12,
          background: "linear-gradient(135deg, #FF6B6B, #ff8e53)",
          color: "#fff",
          fontFamily: "'Inter', sans-serif",
          fontWeight: 600,
          fontSize: "0.9rem",
          textDecoration: "none",
          boxShadow: "0 4px 12px rgba(255,107,107,0.25)",
          transition: "box-shadow 0.2s, transform 0.2s",
          marginTop: 4,
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 6px 18px rgba(255,107,107,0.4)";
          (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-1px)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 4px 12px rgba(255,107,107,0.25)";
          (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)";
        }}
      >
        View Profile
      </Link>
    </div>
  );
}
