from ai_service import AIService
import os
from config import get_settings

try:
    print("Testing AI Strategy Chatbot...")
    resp = AIService.get_business_strategy_response(
        business_name="Test Business",
        query="Hello, how can you help me?",
        history=[]
    )
    print("Response:", resp)
except Exception as e:
    print("Error during direct test:", e)
