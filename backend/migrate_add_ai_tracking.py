"""
Migration: Add AI Tracking columns to campaigns table
Run this ONCE: python migrate_add_ai_tracking.py
"""
from database import engine
from sqlalchemy import text

def run_migration():
    with engine.connect() as conn:
        # Check if admin_status column exists
        try:
            conn.execute(text("SELECT TOP 1 admin_status FROM campaigns"))
            print("[SKIP] admin_status column already exists.")
        except Exception:
            conn.execute(text("""
                ALTER TABLE campaigns
                ADD admin_status NVARCHAR(100) NOT NULL DEFAULT 'awaiting_admin'
            """))
            conn.commit()
            print("[OK] Added admin_status column to campaigns.")

        # Check if ai_tracker_summary column exists
        try:
            conn.execute(text("SELECT TOP 1 ai_tracker_summary FROM campaigns"))
            print("[SKIP] ai_tracker_summary column already exists.")
        except Exception:
            conn.execute(text("""
                ALTER TABLE campaigns
                ADD ai_tracker_summary NVARCHAR(MAX) NULL
            """))
            conn.commit()
            print("[OK] Added ai_tracker_summary column to campaigns.")

        print("\n✅ Migration complete! Restart your backend server now.")

if __name__ == "__main__":
    run_migration()
