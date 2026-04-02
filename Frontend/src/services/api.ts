/**
 * API Service - Centralized connection to FastAPI backend
 * Base URL: http://localhost:8000
 */

const API_BASE_URL = `http://${window.location.hostname}:8000`;

async function apiRequest<T>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  endpoint: string,
  data?: any
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const options: RequestInit = {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  };
  if (data) options.body = JSON.stringify(data);
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || `API Error: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`API Request Failed: ${method} ${endpoint}`, error);
    throw error;
  }
}

// ── AUTH ──────────────────────────────────────────────────────────────────────

export async function signup(name: string, email: string, password: string, role: "business" | "influencer" | "admin", phone?: string) {
  return apiRequest<{ message: string; user_id: string; email: string; role: string; next_step: string }>(
    "POST", "/api/auth/signup", { name, email, password, role, phone }
  );
}

export async function login(email: string, password: string) {
  return apiRequest<{ message: string; user_id: string; email: string; name: string; role: string; status: string; profile_status: "complete" | "incomplete"; next_step: string }>(
    "POST", "/api/auth/login", { email, password }
  );
}

// ── INFLUENCER ────────────────────────────────────────────────────────────────

export interface InfluencerProfile {
  user_id: string; instagram_username: string; followers: number;
  category: string; location: string; price_per_post: number;
  bio: string; platform: string; engagement_rate?: number;
}

export async function registerInfluencer(influencer: InfluencerProfile) {
  return apiRequest<{ message: string; influencer_id: string; user_id: string; next_step: string }>(
    "POST", "/api/influencers/register", influencer
  );
}

export async function getInfluencersForBusiness(filters?: { category?: string; location?: string; min_followers?: number; max_price?: number; limit?: number }) {
  const params = new URLSearchParams();
  if (filters?.category) params.append("category", filters.category);
  if (filters?.location) params.append("location", filters.location);
  if (filters?.min_followers) params.append("min_followers", String(filters.min_followers));
  if (filters?.max_price) params.append("max_price", String(filters.max_price));
  if (filters?.limit) params.append("limit", String(filters.limit));
  return apiRequest<{ total: number; influencers: any[] }>("GET", `/api/influencers/for-business?${params.toString()}`);
}

export async function getInfluencerDetail(influencer_id: string) {
  return apiRequest<any>("GET", `/api/influencers/${influencer_id}`);
}

export async function getMyInfluencerProfile(user_id: string) {
  return apiRequest<{ status: string; influencer: any }>("GET", `/api/influencers/me/${user_id}`);
}

export async function getInstagramAuthUrl(user_id?: string) {
  const url = user_id ? `/api/influencers/instagram/auth-url?user_id=${user_id}` : `/api/influencers/instagram/auth-url`;
  return apiRequest<{ auth_url: string }>("GET", url);
}

export async function connectInstagram(code: string, user_id: string) {
  return apiRequest<{ message: string; is_ig_connected: boolean }>(
    "POST", "/api/influencers/instagram/connect", { code, user_id }
  );
}

// ── BUSINESS ──────────────────────────────────────────────────────────────────

export interface BusinessProfile {
  user_id: string; business_name: string; category: string;
  budget: number; description?: string; website?: string;
}

export async function registerBusiness(business: BusinessProfile) {
  return apiRequest<{ message: string; business_id: string; user_id: string; next_step: string }>(
    "POST", "/api/businesses/register", business
  );
}

export async function getBusinessesForInfluencer(filters?: { category?: string; min_budget?: number; limit?: number }) {
  const params = new URLSearchParams();
  if (filters?.category) params.append("category", filters.category);
  if (filters?.min_budget) params.append("min_budget", String(filters.min_budget));
  if (filters?.limit) params.append("limit", String(filters.limit));
  return apiRequest<{ total: number; businesses: any[] }>("GET", `/api/businesses/for-influencer?${params.toString()}`);
}

export async function getBusinessProfile(user_id: string) {
  return apiRequest<{ id: string; user_id: string; business_name: string; category: string; budget: number; description: string; website?: string; logo_url?: string; created_at: string }>(
    "GET", `/api/businesses/${user_id}`
  );
}

// ── CAMPAIGNS ─────────────────────────────────────────────────────────────────

export interface CampaignRequest {
  business_id: string; influencer_id: string; title: string;
  description: string; budget: number; deadline?: string;
}

export async function createCampaign(campaign: CampaignRequest) {
  return apiRequest<{ message: string; campaign_id: string; status: string; next_step: string }>(
    "POST", "/api/campaigns/create", campaign
  );
}

export async function getMyCampaigns(user_id: string, role: "business" | "influencer") {
  return apiRequest<{ total: number; campaigns: any[] }>(
    "GET", `/api/campaigns/my-campaigns/${user_id}?role=${role}`
  );
}

export async function updateCampaignStatus(campaign_id: string, new_status: "pending" | "accepted" | "rejected" | "active" | "completed") {
  return apiRequest<{ message: string; campaign_id: string; status: string }>(
    "PUT", `/api/campaigns/${campaign_id}/status?new_status=${new_status}`
  );
}

// ── MESSAGES ──────────────────────────────────────────────────────────────────

export async function sendMessage(campaign_id: string, sender_id: string, content: string) {
  return apiRequest<{ message: string; message_id: string; campaign_id: string }>(
    "POST", `/api/campaigns/${campaign_id}/messages`, { campaign_id, sender_id, content }
  );
}

export async function getCampaignMessages(campaign_id: string, limit = 50) {
  return apiRequest<{ total: number; campaign_id: string; messages: any[] }>(
    "GET", `/api/campaigns/${campaign_id}/messages?limit=${limit}`
  );
}

// ── ADMIN ─────────────────────────────────────────────────────────────────────

export async function getAdminDashboard() {
  return apiRequest<{ admin_id: string; timestamp: string; platform_stats: { total_users: number; total_influencers: number; total_businesses: number; total_campaigns: number }; user_breakdown: Record<string, number>; campaign_breakdown: Record<string, number> }>(
    "GET", "/api/admin/dashboard"
  );
}

export async function getAdminEarnings() {
  return apiRequest<{ admin_id: string; timestamp: string; earnings_summary: { total_earnings: number; completed_campaigns: number; average_per_campaign: number }; top_campaigns: any[] }>(
    "GET", "/api/admin/earnings"
  );
}

export async function getAdminStats() {
  return apiRequest<{ admin_id: string; timestamp: string; reach_metrics: { total_followers_on_platform: number; total_influencers: number; average_engagement_rate: number; estimated_monthly_reach: number }; campaign_metrics: Record<string, number>; growth_indicators: any }>(
    "GET", "/api/admin/stats"
  );
}

export async function getAllUsers() {
  return apiRequest<{ total: number; users: any[] }>("GET", "/api/admin/all-users");
}

export async function getAllCampaignsAdmin() {
  return apiRequest<{ total: number; campaigns: any[] }>("GET", "/api/admin/all-campaigns");
}

export async function updateAdminCampaignStatus(campaign_id: string, new_admin_status: string) {
  return apiRequest<{ message: string; ai_summary: string }>(
    "PUT", `/api/admin/campaigns/${campaign_id}/admin-status`, { new_admin_status }
  );
}

// ── AI SERVICES ───────────────────────────────────────────────────────────────

export async function getAIRecommendations(business_id: string) {
  return apiRequest<{ total: number; recommendations: any[] }>(
    "POST", "/api/ai/recommend-influencers", { business_id }
  );
}

export async function generateAICampaignBrief(business_id: string, goal: string) {
  return apiRequest<{ title: string; description: string }>(
    "POST", "/api/ai/generate-brief", { business_id, goal }
  );
}

export async function optimizeAIBio(current_bio: string, category: string) {
  return apiRequest<{ optimized_bio: string }>(
    "POST", "/api/ai/optimize-bio", { current_bio, category }
  );
}

export async function getAIChatResponse(business_id: string, query: string, history: { role: string; content: string }[] = []) {
  return apiRequest<{ reply: string }>(
    "POST", "/api/ai/chat", { business_id, query, history }
  );
}

export async function getAIInfluencerChatResponse(user_id: string, query: string, history: { role: string; content: string }[] = []) {
  return apiRequest<{ reply: string }>(
    "POST", "/api/ai/influencer-chat", { user_id, query, history }
  );
}

export async function getAIAdminChatResponse(query: string, history: { role: string; content: string }[] = []) {
  return apiRequest<{ reply: string }>(
    "POST", "/api/ai/admin-chat", { query, history }
  );
}
