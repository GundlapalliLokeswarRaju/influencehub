from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from config import get_settings
from db_models import Base

settings = get_settings()

SQLALCHEMY_DATABASE_URL = settings.sql_database_url

# Create the SQLAlchemy engine
try:
    engine = create_engine(
        SQLALCHEMY_DATABASE_URL,
        # pool_pre_ping checks the connection before getting it from the pool
        pool_pre_ping=True
    )
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    
    # Create tables automatically (in a real app, use Alembic migrations)
    Base.metadata.create_all(bind=engine, checkfirst=True)
    print("[OK] SQL Server Database connected & tables created")
except Exception as e:
    print(f"[WARNING] SQL Server initialization failed: {e}")
    SessionLocal = None

# Dependency to get DB session
def get_db():
    if not SessionLocal:
        raise RuntimeError(
            "Database is not initialized. "
            "Please check SQL Server is running and connection string is correct."
        )
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
