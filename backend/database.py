# backend/database.py

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# ============================
# Configuration de la base
# ============================
# Utilisation des variables d'environnement pour Docker
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://user:password@db:5432/iotdb"  # correspond à docker-compose
)

# Engine SQLAlchemy
engine = create_engine(
    DATABASE_URL,
    connect_args={}  # PostgreSQL n'a pas besoin de check_same_thread
)

# Session locale
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base pour tous les modèles
Base = declarative_base()

# ============================
# Dépendance FastAPI
# ============================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ============================
# Création automatique des tables
# ============================
def init_db():
    from models import Base  # Import ici pour éviter les dépendances circulaires
    Base.metadata.create_all(bind=engine)

# Initialise la DB si exécuté directement
if __name__ == "__main__":
    init_db()
    print("✅ Base de données initialisée et tables créées !")
