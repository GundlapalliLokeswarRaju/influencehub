# import google.generativeai as genai
# import json
# import httpx
# from typing import List, Dict, Any, Optional
# from config import get_settings

# settings = get_settings()

# if settings.gemini_api_key:
#     try:
#         genai.configure(api_key=settings.gemini_api_key)
#         # gemini-1.5-flash is the modern standard, with gemini-pro fallback
#         model = genai.GenerativeModel('gemini-1.5-flash')
#         print("[OK] AI model initialized: gemini-1.5-flash")
#     except Exception as e:
#         print(f"[WARNING] AI Init Error: {e}")
#         model = None
# else:
#     print("[WARNING] No GEMINI_API_KEY found, using local matching fallbacks")
#     model = None

# # Separate model for specialized ChatBot if a separate API key is provided
# chatbot_model = None
# if settings.chatbot_gemini_api_key:
#     try:
#         # Note: If the keys are different, we might face global config issues with the standard SDK.
#         # For simplicity, if a separate key is present, we'll try to use it for chat specifically.
#         # Since genai.configure is global, we will prioritize the main key, 
#         # but the user requested a separate API for the chatbot functionality.
#         genai.configure(api_key=settings.chatbot_gemini_api_key)
#         chatbot_model = genai.GenerativeModel('gemini-1.5-flash')
#         print("[OK] ChatBot AI model initialized")
#     except Exception as e:
#         print(f"[WARNING] ChatBot AI Init Error: {e}")
#         chatbot_model = model # Fallback to main model
# else:
#     chatbot_model = model

# class AIService:
#     @staticmethod
#     def get_recommendations(business_desc: str, influencers: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
#         """
#         Uses AI to rank influencers based on the business description.
#         """
#         if not model:
#             # Fallback: Simple keyword matching if no API key
#             keywords = business_desc.lower().split()
#             scored_influencers = []
#             for inf in influencers:
#                 score = 0
#                 bio = (inf.get("bio") or "").lower()
#                 cat = (inf.get("category") or "").lower()
#                 for kw in keywords:
#                     if len(kw) > 3:
#                         if kw in bio: score += 1
#                         if kw in cat: score += 2
#                 scored_influencers.append((score, inf))
            
#             # Sort by score and return top influencers
#             scored_influencers.sort(key=lambda x: x[0], reverse=True)
#             return [x[1] for x in scored_influencers]

#         # Prepare context for AI
#         influencer_data = [
#             {
#                 "id": i.get("id"),
#                 "username": i.get("instagram_username") or "unknown",
#                 "category": i.get("category") or "General",
#                 "bio": i.get("bio") or "",
#                 "followers": i.get("followers") or 0
#             } for i in influencers
#         ]

#         prompt = f"""
#         Act as an Influencer Marketing Expert. 
#         Business Description: {business_desc}
        
#         Available Influencers: {json.dumps(influencer_data)}
        
#         Tasks:
#         1. Rank the top 5 influencers who best match the business's goals, category, and target audience.
#         2. Provide a 'match_reason' (1 sentence) for each.
#         3. Return the result as a JSON list of objects with "id" and "match_reason" fields only.
        
#         JSON Output:
#         """
        
#         try:
#             response = model.generate_content(prompt)
#             # Find the JSON part in the response
#             text = response.text
#             start = text.find('[')
#             end = text.rfind(']') + 1
#             if start != -1 and end != -1:
#                 ranked_ids = json.loads(text[start:end])
                
#                 # Merge AI reasons with original influencer data
#                 result = []
#                 for ranked in ranked_ids:
#                     original = next((inf for inf in influencers if inf["id"] == ranked["id"]), None)
#                     if original:
#                         original_copy = original.copy()
#                         original_copy["ai_match_reason"] = ranked.get("match_reason")
#                         result.append(original_copy)
#                 return result
#             return influencers[:5] # Fallback to first 5
#         except Exception as e:
#             print(f"AI Error: {e}")
#             return influencers[:5]

#     @staticmethod
#     def generate_campaign_brief(business_name: str, goal: str) -> Dict[str, str]:
#         """
#         Generates a professional campaign brief from a simple goal.
#         """
#         if not model:
#             return {
#                 "title": f"{business_name} Promotion",
#                 "description": f"Target Goal: {goal}. Looking for high-quality content that drives engagement."
#             }

#         prompt = f"""
#         Business Name: {business_name}
#         Promotion Goal: {goal}
        
#         Generate a professional influencer campaign brief in JSON format with:
#         - "title": A catchy campaign title
#         - "description": A detailed 3-paragraph brief including deliverables (posts/stories), brand tone, and target audience.
#         """
        
#         try:
#             response = model.generate_content(prompt)
#             text = response.text
#             start = text.find('{')
#             end = text.rfind('}') + 1
#             if start != -1 and end != -1:
#                 return json.loads(text[start:end])
#         except Exception as e:
#             print(f"AI Brief Error: {e}")
        
#         return {"title": "Campaign", "description": goal}

#     @staticmethod
#     def optimize_influencer_bio(current_bio: str, category: str) -> str:
#         """
#         Uses AI to rewrite an influencer bio to be more professional.
#         """
#         if not model:
#             return current_bio

#         prompt = f"""
#         Current Bio: {current_bio}
#         Category: {category}
        
#         Rewrite this bio to be professional and attractive to brands for sponsorship deals. 
#         Keep it under 150 characters. Use emojis sparingly.
#         """
        
#         try:
#             response = model.generate_content(prompt)
#             return response.text.strip()
#         except:
#             return current_bio

#     @staticmethod
#     def generate_tracking_summary(admin_status: str, business_name: str, influencer_name: str) -> str:
#         """
#         Generates a user-friendly, AI-powered status message for the business tracker.
#         """
#         if not model:
#             status_map = {
#                 "awaiting_admin": f"Request received! Our admin team is reviewing your proposal for {influencer_name}.",
#                 "admin_vetted": f"Great news! Admin has vetted your details and is now connecting with {influencer_name}.",
#                 "influencer_contacted": f"The ball is rolling! Admin is currently discussing your brand goals with {influencer_name}.",
#                 "influencer_accepted": f"Exciting update! {influencer_name} liked your brand and is waiting for the final proposal from Admin.",
#                 "proposal_moved": f"Final steps! Admin has forwarded the official proposal to {influencer_name} for their final nod.",
#             }
#             return status_map.get(admin_status, "Processing your request...")

#         prompt = f"""
#         Current Admin Status: {admin_status}
#         Business: {business_name}
#         Influencer: {influencer_name}
        
#         Status Map Context:
#         - awaiting_admin: Initial review by platform admin.
#         - admin_vetted: Admin approved business profile and is talking to influencer.
#         - influencer_contacted: Active conversation between Admin and Influencer.
#         - influencer_accepted: Influencer agrees with Admin's check.
#         - proposal_moved: Admin forwarded the business request officially.
        
#         Generate a catchy, encouraging, and clear 1-sentence update for the Business Dashboard tracker. 
#         Make it sound like a high-end concierge service.
#         """
        
#         try:
#             response = model.generate_content(prompt)
#             return response.text.strip()
#         except:
#             return f"Admin is managing your request for {influencer_name}."

#     @staticmethod
#     def get_business_strategy_response(business_name: str, query: str, history: List[Dict[str, str]] = []) -> str:
#         """
#         Uses AI to provide business growth strategy, guidance, and answers to business queries.
#         """
#         target_model = chatbot_model or model
#         if not target_model:
#             return "I'm currently in offline mode. Please check your internet connection or API key to get expert business advice."

#         # Note: Chat history needs to be mapped to Gemini roles 'user' and 'model'
#         gemini_history = []
#         for h in history:
#             role = "user" if h["role"] == "user" else "model"
#             gemini_history.append({"role": role, "parts": [h["content"]]})

#         system_instruction = f"""
#         You are 'InfluenceHub AI Strategy Expert', a world-class business consultant and influencer marketing specialist.
#         You are chatting with a business owner named from '{business_name}'.
        
#         Your goals:
#         1. Provide actionable advice on how to improve their business.
#         2. Give guidance on influencer marketing strategies.
#         3. Answer any business-related queries with professional, data-driven insights.
#         4. Be encouraging, professional, and concise.
#         5. If asked about the platform, explain how InfluenceHub helps connect brands with the right influencers using AI.
        
#         Style: Premium, sophisticated, yet accessible. Use bullet points for readability. Use emojis sparingly but effectively.
#         """
        
#         try:
#             # We use a chat session for multi-turn conversations
#             chat = target_model.start_chat(history=gemini_history)
            
#             # If it's the first message, prepend the system instructions
#             if not gemini_history:
#                 full_query = f"{system_instruction}\n\nUser Question: {query}"
#             else:
#                 full_query = query
                
#             response = chat.send_message(full_query)
#             return response.text.strip()
#         except Exception as e:
#             print(f"AI Strategy Chat Error: {e}")
#             return "I apologize, but I encountered an issue while processing your request. How else can I assist your business today?"

import google.generativeai as genai
import json
from typing import List, Dict, Any
from groq import Groq
from config import get_settings

settings = get_settings()

# ─── Generation Config ────────────────────────────────────────────────────────
# Controls response quality. Higher temp = more creative, lower = more precise.
DEFAULT_GENERATION_CONFIG = genai.types.GenerationConfig(
    temperature=0.7,
    top_p=0.95,
    top_k=40,
    max_output_tokens=2048,
)

CHATBOT_GENERATION_CONFIG = genai.types.GenerationConfig(
    temperature=0.75,    # Slightly creative but still grounded
    top_p=0.95,
    top_k=64,
    max_output_tokens=4096,  # Longer answers for rich chatbot replies
)

# ─── Model Name ───────────────────────────────────────────────────────────────
# Upgraded from gemini-1.5-flash → gemini-2.0-flash for better quality + speed
MODEL_NAME = "gemini-2.0-flash"

# ─── ChatBot System Instruction ───────────────────────────────────────────────
# KEY FIX: This is now passed as system_instruction to the model constructor,
# so it applies to EVERY turn automatically — not just the first message.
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
- If a question is outside your scope, pivot gracefully to something you CAN help with.

TONE: Premium, confident, encouraging, and accessible.
"""

# ─── Model Initialization ─────────────────────────────────────────────────────
model = None
if settings.gemini_api_key:
    try:
        genai.configure(api_key=settings.gemini_api_key)
        model = genai.GenerativeModel(
            model_name=MODEL_NAME,
            generation_config=DEFAULT_GENERATION_CONFIG,
        )
        print(f"[OK] AI model initialized: {MODEL_NAME}")
    except Exception as e:
        print(f"[WARNING] AI Init Error: {e}")
else:
    print("[WARNING] No GEMINI_API_KEY found, using local matching fallbacks")

# ─── ChatBot Model with Groq ─────────────────────────────────────────────────
# Uses Groq API for faster, efficient chatbot responses.
groq_client = None
if settings.groq_api_key:
    try:
        groq_client = Groq(api_key=settings.groq_api_key)
        print("[OK] Groq ChatBot client initialized successfully")
    except Exception as e:
        print(f"[WARNING] Groq ChatBot Init Error: {e}")
else:
    print("[WARNING] No GROQ_API_KEY found, chatbot will use Gemini fallback")


class AIService:

    @staticmethod
    def get_recommendations(business_desc: str, influencers: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Uses AI to rank influencers based on the business description.
        """
        if not model:
            # Fallback: simple keyword matching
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
        """
        Generates a professional campaign brief from a simple goal.
        """
        if not model:
            return {
                "title": f"{business_name} Promotion",
                "description": f"Target Goal: {goal}. Looking for high-quality content that drives engagement."
            }

        prompt = f"""
        Business Name: {business_name}
        Promotion Goal: {goal}
        
        Generate a professional influencer campaign brief in JSON format with:
        - "title": A catchy campaign title
        - "description": A detailed 3-paragraph brief including deliverables (posts/stories), brand tone, and target audience.
        """

        try:
            response = model.generate_content(prompt)
            text = response.text
            start = text.find('{')
            end = text.rfind('}') + 1
            if start != -1 and end != -1:
                return json.loads(text[start:end])
        except Exception as e:
            print(f"AI Brief Error: {e}")

        return {"title": "Campaign", "description": goal}

    @staticmethod
    def optimize_influencer_bio(current_bio: str, category: str) -> str:
        """
        Uses AI to rewrite an influencer bio to be more professional.
        """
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
        """
        Generates a user-friendly, AI-powered status message for the business tracker.
        """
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
        Uses Groq AI to provide business growth strategy, guidance, and answers to business queries.
        
        This method specifically uses the Groq API (not Gemini) for faster chatbot responses.
        Falls back to Gemini model if Groq is not available.
        """
        # ── Use Groq for chatbot, fallback to Gemini ────────────────────────────
        if not groq_client:
            # Fallback to Gemini if Groq not available
            if not model:
                return (
                    "I'm currently in offline mode. Please check your API keys to get expert business advice."
                )
            # Use Gemini model instead
            gemini_history = []
            for h in history:
                role = "user" if h["role"] == "user" else "model"
                gemini_history.append({
                    "role": role,
                    "parts": [h["content"]]
                })
            enriched_query = f"[Business: {business_name}]\n{query}"
            try:
                chat = model.start_chat(history=gemini_history)
                response = chat.send_message(enriched_query)
                return response.text.strip()
            except Exception as e:
                print(f"AI Strategy Chat Error (Gemini fallback): {e}")
                return "I encountered an issue. Please try again."

        # ── Format conversation history for Groq ──────────────────────────────
        # Groq uses OpenAI-compatible format: {"role": "user"/"assistant", "content": "..."}
        groq_history = []
        for h in history:
            role = "user" if h["role"] == "user" else "assistant"
            groq_history.append({
                "role": role,
                "content": h["content"]
            })

        # ── Add system instruction at the beginning ──────────────────────────
        messages = [
            {
                "role": "system",
                "content": CHATBOT_SYSTEM_INSTRUCTION
            }
        ]
        messages.extend(groq_history)

        # ── Always inject business context into the current query ─────────────
        enriched_query = f"[Business: {business_name}]\n{query}"
        messages.append({
            "role": "user",
            "content": enriched_query
        })

        try:
            # Try Groq first for super fast performance
            response = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",  # Updated to modern model
                messages=messages,
                temperature=0.75,
                max_tokens=4096,
                top_p=0.95,
            )
            return response.choices[0].message.content.strip()

        except Exception as e:
            print(f"Groq Chatbot Error: {e} - Falling back to Gemini...")
            
            # ── Fallback to Gemini if Groq fails ───────────────────────────────
            if not model:
                return (
                    "I'm temporarily in offline mode due to technical issues. "
                    "Please try again shortly — I'm ready to help grow your business!"
                )
            
            try:
                gemini_history = []
                # Re-map history for Gemini
                for h in history:
                    role = "user" if h["role"] == "user" else "model"
                    gemini_history.append({"role": role, "parts": [h["content"]]})
                
                chat = model.start_chat(history=gemini_history)
                # Ensure system instruction is included if it's a new chat or inject it
                gemini_query = f"{CHATBOT_SYSTEM_INSTRUCTION}\n\n[Business: {business_name}]\n{query}" if not gemini_history else f"[Business: {business_name}]\n{query}"
                
                resp = chat.send_message(gemini_query)
                return resp.text.strip()
            except Exception as ge:
                print(f"Gemini Fallback Error: {ge}")
                return "I encountered a brief hiccup. Please try again soon."