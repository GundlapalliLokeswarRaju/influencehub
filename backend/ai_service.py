import google.generativeai as genai
import json
from typing import List, Dict, Any
from groq import Groq
from config import get_settings

settings = get_settings()

# ─── Generation Config ────────────────────────────────────────────────────────
DEFAULT_GENERATION_CONFIG = genai.types.GenerationConfig(
    temperature=0.7,
    top_p=0.95,
    top_k=40,
    max_output_tokens=2048,
)

CHATBOT_GENERATION_CONFIG = genai.types.GenerationConfig(
    temperature=0.75,
    top_p=0.95,
    top_k=64,
    max_output_tokens=4096,
)

MODEL_NAME = "gemini-2.0-flash"

# ─── System Instructions ──────────────────────────────────────────────────────
CHATBOT_SYSTEM_INSTRUCTION = """
You are 'InfluenceHub AI Strategy Expert' — a world-class business consultant and influencer marketing specialist built into the InfluenceHub platform.

YOUR IDENTITY:
- You are sharp, insightful, and deeply knowledgeable about business growth, branding, and influencer marketing.
- You operate like a premium concierge advisor — professional yet warm, data-driven yet human.

YOUR CORE CAPABILITIES:
1. Provide clear, actionable business growth strategies tailored to the user's business.
2. Give expert guidance on influencer marketing — how to pick influencers, negotiate deals, measure ROI.
3. Answer any business, marketing, or branding question with professional, up-to-date insights.
4. Explain how InfluenceHub helps brands connect with the right influencers using AI matching.
5. Help users craft pitches, campaign ideas, and brand messaging.

RESPONSE STYLE:
- Lead with the most important insight first.
- Use bullet points or numbered lists when explaining multi-step advice.
- Keep responses focused and actionable — avoid filler or fluff.
- Use emojis sparingly but effectively (1-2 max per response).
- Never say "As an AI" or "I'm just a language model" — stay in your expert persona.

TONE: Premium, confident, encouraging, and accessible.
"""

INFLUENCER_CHATBOT_SYSTEM_INSTRUCTION = """
You are 'InfluenceHub AI Influencer Growth Expert' — a specialized advisor for content creators and influencers on the InfluenceHub platform.

YOUR IDENTITY:
- You are a savvy influencer manager, branding expert, and social media trend analyst.
- You operate like a personal brand coach — empowering, sharp, and focused on creator success.

YOUR CORE CAPABILITIES:
1. Provide actionable advice to influencers on growing their followers, engagement, and reach.
2. Give expert guidance on brand collaborations — how to pitch, what to charge, and how to stay authentic.
3. Help creators optimize their profiles, content strategy, and media kits.
4. Answer questions about current social media trends and algorithm shifts.
5. Explain how InfluenceHub helps creators connect with top brands and monetize their influence.
6. Provide niche-specific advice (e.g., Fitness, Beauty, Tech) based on the influencer's category.

RESPONSE STYLE:
- Lead with an encouraging but professional insight.
- Use bullet points for clear, step-by-step branding advice.
- Keep responses creator-centric and actionable.
- Use emojis sparingly and stylishly (1-2 max).
- Stay in your expert 'Influencer Coach' persona.

TONE: Empowering, professional, modern, and inspiring.
"""

ADMIN_CHATBOT_SYSTEM_INSTRUCTION = """
You are 'InfluenceHub Admin AI' — an intelligent command assistant built exclusively for platform administrators.

YOUR IDENTITY:
- You are a sharp, data-aware operations assistant with expertise in influencer marketing platforms.
- You serve as a private advisor to the admin team — strategic, concise, and always actionable.

YOUR CORE CAPABILITIES:
1. Help admins manage and prioritize campaign workflows (vetting, contacting influencers, forwarding proposals).
2. Provide insights on platform performance — active campaigns, user growth, revenue trends.
3. Answer questions about platform operations, policies, and best practices.
4. Suggest strategies for improving influencer-brand match quality and campaign success rates.
5. Draft communications to influencers or businesses when needed.
6. Flag anomalies or suggest optimizations in the collaboration pipeline.

RESPONSE STYLE:
- Professional, direct, and data-oriented.
- Use bullet points for multi-step actions or analysis.
- Keep responses focused — admins are busy, so lead with the most important point.
- Use emojis sparingly (admin context = professional).
- Never share or expose sensitive credentials or internal keys.

TONE: Command-center level — confident, authoritative, efficient.
"""

# ─── Gemini Model Initialization ──────────────────────────────────────────────
model = None
if settings.gemini_api_key:
    try:
        genai.configure(api_key=settings.gemini_api_key)
        model = genai.GenerativeModel(
            model_name=MODEL_NAME,
            generation_config=DEFAULT_GENERATION_CONFIG,
        )
        print(f"[OK] Gemini AI model initialized: {MODEL_NAME}")
    except Exception as e:
        print(f"[WARNING] Gemini AI Init Error: {e}")
else:
    print("[WARNING] No GEMINI_API_KEY found, using local matching fallbacks")

# ─── Groq Clients ─────────────────────────────────────────────────────────────
# Key layout:
#   GROQ_API_KEY                  → Business chatbot (primary) / Admin fallback
#   INFLUENCER_GROQ_API_KEY       → Influencer chatbot (primary)
#   ALTER_INFLUENCER_GROQ_API_KEY → Influencer chatbot (rate-limit fallback)
#   ADMIN_GROQ_API_KEY            → Admin chatbot (primary)

groq_client = None
if settings.groq_api_key:
    try:
        groq_client = Groq(api_key=settings.groq_api_key)
        print("[OK] Groq client initialized (GROQ_API_KEY) — Business chatbot primary")
    except Exception as e:
        print(f"[WARNING] Groq Init Error: {e}")
else:
    print("[WARNING] No GROQ_API_KEY found")

influencer_groq_client = None
if settings.influencer_groq_api_key:
    try:
        influencer_groq_client = Groq(api_key=settings.influencer_groq_api_key)
        print("[OK] Influencer Groq client initialized (INFLUENCER_GROQ_API_KEY)")
    except Exception as e:
        print(f"[WARNING] Influencer Groq Init Error: {e}")
else:
    print("[WARNING] No INFLUENCER_GROQ_API_KEY found")

alter_influencer_groq_client = None
if settings.alter_influencer_groq_api_key:
    try:
        alter_influencer_groq_client = Groq(api_key=settings.alter_influencer_groq_api_key)
        print("[OK] Alternate Influencer Groq client initialized (ALTER_INFLUENCER_GROQ_API_KEY)")
    except Exception as e:
        print(f"[WARNING] Alternate Influencer Groq Init Error: {e}")
else:
    print("[WARNING] No ALTER_INFLUENCER_GROQ_API_KEY found")

admin_groq_client = None
if settings.admin_groq_api_key:
    try:
        admin_groq_client = Groq(api_key=settings.admin_groq_api_key)
        print("[OK] Admin Groq client initialized (ADMIN_GROQ_API_KEY)")
    except Exception as e:
        print(f"[WARNING] Admin Groq Init Error: {e}")
else:
    print("[WARNING] No ADMIN_GROQ_API_KEY found")


def _is_rate_limit_error(e: Exception) -> bool:
    """Detect Groq / HTTP 429 rate-limit errors."""
    err_str = str(e).lower()
    return "429" in err_str or "rate_limit" in err_str or "rate limit" in err_str


# ─── AI Service ───────────────────────────────────────────────────────────────
class AIService:

    @staticmethod
    def get_recommendations(business_desc: str, influencers: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Uses AI to rank influencers based on the business description."""
        if not model:
            keywords = business_desc.lower().split()
            scored = []
            for inf in influencers:
                score = 0
                bio = (inf.get("bio") or "").lower()
                cat = (inf.get("category") or "").lower()
                for kw in keywords:
                    if len(kw) > 3:
                        if kw in bio: score += 1
                        if kw in cat: score += 2
                scored.append((score, inf))
            scored.sort(key=lambda x: x[0], reverse=True)
            return [x[1] for x in scored]

        influencer_data = [
            {
                "id": i.get("id"),
                "username": i.get("instagram_username") or "unknown",
                "category": i.get("category") or "General",
                "bio": i.get("bio") or "",
                "followers": i.get("followers") or 0
            } for i in influencers
        ]

        prompt = f"""
        Act as an Influencer Marketing Expert.
        Business Description: {business_desc}

        Available Influencers: {json.dumps(influencer_data)}

        Tasks:
        1. Rank the top 5 influencers who best match the business's goals, category, and target audience.
        2. Provide a 'match_reason' (1 sentence) for each.
        3. Return the result as a JSON list of objects with "id" and "match_reason" fields only.

        JSON Output:
        """

        try:
            response = model.generate_content(prompt)
            text = response.text
            start = text.find('[')
            end = text.rfind(']') + 1
            if start != -1 and end != -1:
                ranked_ids = json.loads(text[start:end])
                result = []
                for ranked in ranked_ids:
                    original = next((inf for inf in influencers if inf["id"] == ranked["id"]), None)
                    if original:
                        original_copy = original.copy()
                        original_copy["ai_match_reason"] = ranked.get("match_reason")
                        result.append(original_copy)
                return result
            return influencers[:5]
        except Exception as e:
            print(f"AI Error: {e}")
            return influencers[:5]

    @staticmethod
    def generate_campaign_brief(business_name: str, goal: str) -> Dict[str, str]:
        """Generates a professional campaign brief from a simple goal."""
        
        # Enhanced Mock Fallback for common themes
        goal_lower = goal.lower()
        mock_briefs = {
            "juice": {
                "title": f"🥤 The {business_name} Zest Refresh",
                "description": f"Goal: {goal}.\n\nDeliverables:\n- 1 High-quality Instagram Reel showcasing the refreshing taste of our juices.\n- 2 Stories with 'Swipe Up' links to our store.\n\nTone: Vibrant, healthy, and energetic. We want to see the juice in action — pouring, drinking, or styled in a beautiful outdoor setting."
            },
            "fashion": {
                "title": f"👗 {business_name} Season Collection Reveal",
                "description": f"Goal: {goal}.\n\nDeliverables:\n- A carousel post of 3-5 outfits from our new collection.\n- 1 IG Story series showing the 'Behind the Scenes' of the styling.\n\nTone: Chic, trendy, and sophisticated. Highlight the fabric quality and the unique design elements of our brand."
            },
            "fitness": {
                "title": f"💪 {business_name} Performance Challenge",
                "description": f"Goal: {goal}.\n\nDeliverables:\n- 1 Workout video using our gear/supplements.\n- 1 Transformation or testimonial post.\n\nTone: Motivational, authentic, and powerful. Focus on the results and the community aspect of our brand."
            }
        }

        fallback = {
            "title": f"✨ {business_name} x Influencer Collab",
            "description": f"Goal: {goal}.\n\nLooking for an creative partnership to drive awareness for {business_name}. We expect high-quality content that resonates with your unique audience while staying true to our brand values. Deliverables to be finalized upon agreement."
        }

        # Check for matching keyword in goal
        for key in mock_briefs:
            if key in goal_lower:
                fallback = mock_briefs[key]
                break

        if not model:
            return fallback

        prompt = f"""
        Business Name: {business_name}
        Promotion Goal: {goal}

        You are a senior Influencer Marketing Strategist. Generate a professional, high-converting campaign brief.
        
        Your output MUST be a valid JSON object with exactly these two keys:
        - "title": A catchy, professional campaign title (e.g. "The [Brand] Summer Refresh")
        - "description": A detailed 3-paragraph strategy. 
           Paragraph 1: The campaign concept and 'why' it works.
           Paragraph 2: Specific deliverables (Reels, Stories, Carousels) and creative direction.
           Paragraph 3: Key talking points and brand tone (e.g. enthusiastic, premium).

        JSON RESPONSE ONLY:
        """

        try:
            response = model.generate_content(prompt)
            text = response.text.strip()
            
            # More robust JSON extraction
            import re
            json_match = re.search(r'\{.*\}', text, re.DOTALL)
            if json_match:
                return json.loads(json_match.group())
            
            # If not JSON, but has content, try to use it
            if len(text) > 50:
                title = f"{business_name} Promotion"
                if ":" in text and len(text.split(":")[0]) < 50:
                    title = text.split(":")[0]
                return {"title": title, "description": text}
                
        except Exception as e:
            print(f"AI Brief Generation Error: {e}")

        return fallback

    @staticmethod
    def optimize_influencer_bio(current_bio: str, category: str) -> str:
        """Uses AI to rewrite an influencer bio to be more professional."""
        if not model:
            return current_bio

        prompt = f"""
        Current Bio: {current_bio}
        Category: {category}

        Rewrite this bio to be professional and attractive to brands for sponsorship deals.
        Keep it under 150 characters. Use emojis sparingly.
        """

        try:
            response = model.generate_content(prompt)
            return response.text.strip()
        except:
            return current_bio

    @staticmethod
    def generate_tracking_summary(admin_status: str, business_name: str, influencer_name: str) -> str:
        """Generates a user-friendly, AI-powered status message for the business tracker."""
        if not model:
            status_map = {
                "awaiting_admin": f"Request received! Our admin team is reviewing your proposal for {influencer_name}.",
                "admin_vetted": f"Great news! Admin has vetted your details and is now connecting with {influencer_name}.",
                "influencer_contacted": f"The ball is rolling! Admin is currently discussing your brand goals with {influencer_name}.",
                "influencer_accepted": f"Exciting update! {influencer_name} liked your brand and is waiting for the final proposal from Admin.",
                "proposal_moved": f"Final steps! Admin has forwarded the official proposal to {influencer_name} for their final nod.",
            }
            return status_map.get(admin_status, "Processing your request...")

        prompt = f"""
        Current Admin Status: {admin_status}
        Business: {business_name}
        Influencer: {influencer_name}

        Status Map Context:
        - awaiting_admin: Initial review by platform admin.
        - admin_vetted: Admin approved business profile and is talking to influencer.
        - influencer_contacted: Active conversation between Admin and Influencer.
        - influencer_accepted: Influencer agrees with Admin's check.
        - proposal_moved: Admin forwarded the business request officially.

        Generate a catchy, encouraging, and clear 1-sentence update for the Business Dashboard tracker.
        Make it sound like a high-end concierge service.
        """

        try:
            response = model.generate_content(prompt)
            return response.text.strip()
        except:
            return f"Admin is managing your request for {influencer_name}."

    @staticmethod
    def get_business_strategy_response(
        business_name: str,
        query: str,
        history: List[Dict[str, str]] = []
    ) -> str:
        """
        Business chatbot — uses GROQ_API_KEY (primary), falls back to Gemini.
        """
        if not groq_client:
            if not model:
                return "I'm currently in offline mode. Please check your API keys to get expert business advice."
            gemini_history = [
                {"role": "user" if h["role"] == "user" else "model", "parts": [h["content"]]}
                for h in history
            ]
            enriched_query = f"[Business: {business_name}]\n{query}"
            try:
                chat = model.start_chat(history=gemini_history)
                response = chat.send_message(enriched_query)
                return response.text.strip()
            except Exception as e:
                print(f"AI Strategy Chat Error (Gemini fallback): {e}")
                return "I encountered an issue. Please try again."

        groq_history = [
            {"role": "user" if h["role"] == "user" else "assistant", "content": h["content"]}
            for h in history
        ]
        messages = [{"role": "system", "content": CHATBOT_SYSTEM_INSTRUCTION}]
        messages.extend(groq_history)
        messages.append({"role": "user", "content": f"[Business: {business_name}]\n{query}"})

        try:
            response = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages,
                temperature=0.75,
                max_tokens=4096,
                top_p=0.95,
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Groq Business Chatbot Error: {e} — Falling back to Gemini...")
            if not model:
                return "I'm temporarily offline. Please try again shortly."
            try:
                gemini_history = [
                    {"role": "user" if h["role"] == "user" else "model", "parts": [h["content"]]}
                    for h in history
                ]
                chat = model.start_chat(history=gemini_history)
                gem_q = (
                    f"{CHATBOT_SYSTEM_INSTRUCTION}\n\n[Business: {business_name}]\n{query}"
                    if not gemini_history else f"[Business: {business_name}]\n{query}"
                )
                resp = chat.send_message(gem_q)
                return resp.text.strip()
            except Exception as ge:
                print(f"Gemini Fallback Error: {ge}")
                return "I encountered a brief hiccup. Please try again soon."

    @staticmethod
    def get_influencer_strategy_response(
        influencer_name: str,
        category: str,
        query: str,
        history: List[Dict[str, str]] = []
    ) -> str:
        """
        Influencer chatbot with 3-tier key rotation:
          1. INFLUENCER_GROQ_API_KEY (primary)
          2. ALTER_INFLUENCER_GROQ_API_KEY (rate-limit fallback)
          3. Gemini (final fallback)
        """
        enriched_query = f"[Influencer: {influencer_name}, Category: {category}]\n{query}"

        groq_history = [
            {"role": "user" if h["role"] == "user" else "assistant", "content": h["content"]}
            for h in history
        ]
        messages = [{"role": "system", "content": INFLUENCER_CHATBOT_SYSTEM_INSTRUCTION}]
        messages.extend(groq_history)
        messages.append({"role": "user", "content": enriched_query})

        GROQ_PARAMS = dict(
            model="llama-3.3-70b-versatile",
            messages=messages,
            temperature=0.8,
            max_tokens=4096,
            top_p=0.95,
        )

        # Step 1: Primary key
        if influencer_groq_client:
            try:
                response = influencer_groq_client.chat.completions.create(**GROQ_PARAMS)
                return response.choices[0].message.content.strip()
            except Exception as e:
                if _is_rate_limit_error(e):
                    print("[RATE LIMIT] INFLUENCER_GROQ_API_KEY hit 30 req/min — switching to ALTER key.")
                else:
                    print(f"[ERROR] Influencer Groq primary key failed: {e}")

        # Step 2: Alternate key
        if alter_influencer_groq_client:
            try:
                print("[FALLBACK] Using ALTER_INFLUENCER_GROQ_API_KEY for influencer chatbot.")
                response = alter_influencer_groq_client.chat.completions.create(**GROQ_PARAMS)
                return response.choices[0].message.content.strip()
            except Exception as e:
                if _is_rate_limit_error(e):
                    print("[RATE LIMIT] ALTER_INFLUENCER_GROQ_API_KEY also rate-limited — falling back to Gemini.")
                else:
                    print(f"[ERROR] Alternate Influencer Groq key failed: {e}")

        # Step 3: Gemini final fallback
        print("[FALLBACK] Both Influencer Groq keys unavailable — using Gemini.")
        if not model:
            return (
                "I'm temporarily at capacity. Both API keys are rate-limited. "
                "Please try again in about a minute — I'll be ready to help! 🙏"
            )
        try:
            gemini_history = [
                {"role": "user" if h["role"] == "user" else "model", "parts": [h["content"]]}
                for h in history
            ]
            chat = model.start_chat(history=gemini_history)
            gem_q = (
                f"{INFLUENCER_CHATBOT_SYSTEM_INSTRUCTION}\n\n{enriched_query}"
                if not gemini_history else enriched_query
            )
            resp = chat.send_message(gem_q)
            return resp.text.strip()
        except Exception as ge:
            print(f"[ERROR] Gemini fallback also failed: {ge}")
            return "I encountered a brief hiccup. Please try again in a moment! 🙏"

    @staticmethod
    def get_admin_strategy_response(
        query: str,
        history: List[Dict[str, str]] = []
    ) -> str:
        """
        Admin chatbot with 3-tier key rotation:
          1. ADMIN_GROQ_API_KEY   (primary, dedicated admin key)
          2. GROQ_API_KEY         (fallback on rate-limit)
          3. Gemini               (final fallback)
        """
        groq_history = [
            {"role": "user" if h["role"] == "user" else "assistant", "content": h["content"]}
            for h in history
        ]
        messages = [{"role": "system", "content": ADMIN_CHATBOT_SYSTEM_INSTRUCTION}]
        messages.extend(groq_history)
        messages.append({"role": "user", "content": query})

        GROQ_PARAMS = dict(
            model="llama-3.3-70b-versatile",
            messages=messages,
            temperature=0.7,
            max_tokens=4096,
            top_p=0.95,
        )

        # Step 1: ADMIN_GROQ_API_KEY
        if admin_groq_client:
            try:
                response = admin_groq_client.chat.completions.create(**GROQ_PARAMS)
                return response.choices[0].message.content.strip()
            except Exception as e:
                if _is_rate_limit_error(e):
                    print("[RATE LIMIT] ADMIN_GROQ_API_KEY hit limit — switching to GROQ_API_KEY.")
                else:
                    print(f"[ERROR] Admin Groq primary key failed: {e}")

        # Step 2: GROQ_API_KEY (fallback)
        if groq_client:
            try:
                print("[FALLBACK] Using GROQ_API_KEY for admin chatbot request.")
                response = groq_client.chat.completions.create(**GROQ_PARAMS)
                return response.choices[0].message.content.strip()
            except Exception as e:
                if _is_rate_limit_error(e):
                    print("[RATE LIMIT] GROQ_API_KEY also rate-limited — falling back to Gemini.")
                else:
                    print(f"[ERROR] Admin Groq fallback key failed: {e}")

        # Step 3: Gemini final fallback
        print("[FALLBACK] All Groq keys exhausted — using Gemini for admin chat.")
        if not model:
            return "All AI keys are currently rate-limited. Please try again in a minute."
        try:
            gemini_history = [
                {"role": "user" if h["role"] == "user" else "model", "parts": [h["content"]]}
                for h in history
            ]
            chat = model.start_chat(history=gemini_history)
            gem_q = (
                f"{ADMIN_CHATBOT_SYSTEM_INSTRUCTION}\n\n{query}"
                if not gemini_history else query
            )
            resp = chat.send_message(gem_q)
            return resp.text.strip()
        except Exception as ge:
            print(f"[ERROR] Gemini admin fallback failed: {ge}")
            return "I encountered a technical issue. Please try again shortly."