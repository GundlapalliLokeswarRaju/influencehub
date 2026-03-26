import firebase_admin
from firebase_admin import credentials, firestore
from config import get_settings
import os

settings = get_settings()

# Initialize Firebase
def init_firebase():
    """Initialize Firebase Admin SDK."""
    if not firebase_admin._apps:
        cred_path = settings.firebase_credentials_path
        
        # Check if firebase credentials file exists
        if not os.path.exists(cred_path):
            print(f"⚠️  Warning: Firebase credentials file not found at {cred_path}")
            print(f"Set up Firebase and download credentials from Firebase Console")
            return False
        
        try:
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)
            print("✓ Firebase initialized successfully")
            return True
        except Exception as e:
            print(f"⚠️  Firebase initialization failed: {e}")
            return False
    
    return True

# Try to initialize on module load
firebase_ready = init_firebase()

# Firestore client
def get_db():
    """Get Firestore database client."""
    if not firebase_ready:
        raise RuntimeError(
            "Firebase is not initialized. "
            "Please configure Firebase credentials in serviceAccountKey.json"
        )
    return firestore.client()

# Firestore collections (constants for easy access)
class Collections:
    USERS = "users"
    INFLUENCERS = "influencers"
    BUSINESSES = "businesses"
    CAMPAIGNS = "campaigns"
    MESSAGES = "messages"
    NOTIFICATIONS = "notifications"
