# Étape 1 : Build React
FROM node:18 as build
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
RUN npm run build

# Étape 2 : Servir avec Nginx + wait-for-backend.sh
FROM nginx:alpine
WORKDIR /app

# Installer netcat pour wait-for-backend.sh
RUN apk add --no-cache netcat-openbsd

# Copier la build React
COPY --from=build /app/build /usr/share/nginx/html

# Copier la configuration Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copier le script wait-for-backend.sh
COPY wait-for-backend.sh /wait-for-backend.sh
RUN chmod +x /wait-for-backend.sh

# Exposer le port
EXPOSE 80

# Attendre le backend avant de lancer Nginx
ENTRYPOINT ["/wait-for-backend.sh", "backend", "8000", "nginx", "-g", "daemon off;"]
