"""
Temp helper: inspect then drop & recreate all tables to fix schema mismatch.
Run once, then delete.
"""
from config import get_settings
from sqlalchemy import create_engine, text, inspect
from db_models import Base

settings = get_settings()
engine = create_engine(settings.sql_database_url)

with engine.connect() as conn:
    result = conn.execute(text(
        "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE='BASE TABLE'"
    ))
    tables = [row[0] for row in result.fetchall()]
    print("Existing tables:", tables)

    for t in tables:
        cols = conn.execute(text(
            f"SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH "
            f"FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='{t}'"
        )).fetchall()
        print(f"  {t}: {[(c[0], c[1]) for c in cols]}")

print("\nDropping all existing tables and recreating with correct schema...")

# Drop in reverse FK order
drop_order = ["notifications", "messages", "campaigns", "influencers", "businesses", "users"]
with engine.begin() as conn:
    # Disable FK checks temporarily by dropping in correct order
    for tbl in drop_order:
        try:
            conn.execute(text(f"DROP TABLE IF EXISTS [{tbl}]"))
            print(f"  Dropped: {tbl}")
        except Exception as e:
            print(f"  Could not drop {tbl}: {e}")

# Recreate all tables fresh
Base.metadata.create_all(bind=engine, checkfirst=True)
print("\nAll tables recreated successfully!")

# Verify
insp = inspect(engine)
print("New tables:", insp.get_table_names())
