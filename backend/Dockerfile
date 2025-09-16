# backend/Dockerfile
FROM python:3.11-slim-bullseye

# Installer les dépendances système
RUN apt-get update && apt-get install -y --no-install-recommends \
    postgresql-client \
    build-essential \
    libpq-dev \
    curl \
 && rm -rf /var/lib/apt/lists/*

# Créer un répertoire de travail
WORKDIR /app

# Copier requirements.txt
COPY requirements.txt .

# Installer dépendances Python
RUN pip install --no-cache-dir -r requirements.txt

# Copier le code
COPY . .

# Rendre le script exécutable
RUN chmod +x /app/entrypoint.sh

# Lancer avec Gunicorn
CMD ["./entrypoint.sh", "uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
