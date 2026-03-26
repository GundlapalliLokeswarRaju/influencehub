/**
 * Example: How to Use API Service in Your Components
 */

import { useState } from "react";
import { login, signup, getInfluencersForBusiness, createCampaign } from "@/services/api";

// ════════════════════════════════════════════════════════════════════════════
// ── EXAMPLE 1: Login Page ────────────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════════

export function ExampleLoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (email: string, password: string) => {
    try {
      setLoading(true);
      const response = await login(email, password);
      
      console.log("Login successful:", response);
      // Store user_id, role, profile_status in localStorage or state
      localStorage.setItem("user_id", response.user_id);
      localStorage.setItem("user_role", response.role);
      localStorage.setItem("profile_status", response.profile_status);
      
      // Redirect based on profile_status
      if (response.profile_status === "incomplete") {
        // Redirect to profile completion page
        window.location.href = `/profile/complete`;
      } else {
        // Redirect to dashboard
        window.location.href = `/dashboard/${response.role}`;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Login</h2>
      <button onClick={() => handleLogin("user@example.com", "password")}>
        {loading ? "Logging in..." : "Login"}
      </button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ── EXAMPLE 2: Business Browse Influencers ────────────────────────────────
// ════════════════════════════════════════════════════════════════════════════

export function ExampleInfluencerListPage() {
  const [influencers, setInfluencers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleBrowseInfluencers = async () => {
    try {
      setLoading(true);
      const response = await getInfluencersForBusiness({
        category: "food",
        location: "Hyderabad",
        limit: 20,
      });
      
      setInfluencers(response.influencers);
      console.log(`Found ${response.total} influencers`);
    } catch (err) {
      console.error("Error fetching influencers:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Available Influencers</h2>
      <button onClick={handleBrowseInfluencers}>
        {loading ? "Loading..." : "Load Influencers"}
      </button>
      
      <div>
        {influencers.map((inf) => (
          <div key={inf.id} style={{ border: "1px solid #ccc", padding: "10px", margin: "10px 0" }}>
            <h3>{inf.instagram_username}</h3>
            <p>Followers: {inf.followers}</p>
            <p>Price per post: ${inf.price_per_post}</p>
            <p>Category: {inf.category}</p>
            <p>Location: {inf.location}</p>
            <p>Engagement Rate: {inf.engagement_rate}%</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ── EXAMPLE 3: Create Campaign ────────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════════

export function ExampleCreateCampaignForm() {
  const [loading, setLoading] = useState(false);

  const handleCreateCampaign = async () => {
    try {
      setLoading(true);
      const response = await createCampaign({
        business_id: "business_123", // From logged-in user
        influencer_id: "influencer_456", // Selected from list
        title: "Promote my cafe",
        description: "Help promote our new cafe opening",
        budget: 5000,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });
      
      console.log("Campaign created:", response.campaign_id);
      alert("Campaign created! Influencer will review your request.");
    } catch (err) {
      console.error("Error creating campaign:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Create Campaign</h2>
      <button onClick={handleCreateCampaign}>
        {loading ? "Creating..." : "Create Campaign"}
      </button>
    </div>
  );
}
