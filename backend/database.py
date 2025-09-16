from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import time

DATABASE_URL = "postgresql://user:password@db:5432/iotdb"

for i in range(10):
    try:
        engine = create_engine(DATABASE_URL)
        break
    except Exception as e:
        print(f"Postgres not ready yet, retrying... ({i+1}/10)")
        time.sleep(5)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
