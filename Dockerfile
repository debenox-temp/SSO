
# syntax=docker/dockerfile:1.7

# ==================================================
# FRONTEND BUILD STAGE
# ==================================================

FROM node:24-alpine AS frontend-build

WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./

RUN npm ci

COPY frontend/ ./

# Frontend build arguments
ARG VITE_APP_NAME=Mosaic
ARG VITE_APP_URL
ARG VITE_API_URL=/api
ARG VITE_AUTH_MODE=keycloak

ARG VITE_KEYCLOAK_URL
ARG VITE_KEYCLOAK_REALM
ARG VITE_KEYCLOAK_CLIENT_ID=mosaic-launcher

ARG VITE_ROLE_ADMIN=launcher-admin
ARG VITE_ROLE_MANAGER=launcher-manager
ARG VITE_ROLE_USER=launcher-user

# Make variables available to Vite
ENV VITE_APP_NAME=${VITE_APP_NAME} \
    VITE_APP_URL=${VITE_APP_URL} \
    VITE_API_URL=${VITE_API_URL} \
    VITE_AUTH_MODE=${VITE_AUTH_MODE} \
    VITE_KEYCLOAK_URL=${VITE_KEYCLOAK_URL} \
    VITE_KEYCLOAK_REALM=${VITE_KEYCLOAK_REALM} \
    VITE_KEYCLOAK_CLIENT_ID=${VITE_KEYCLOAK_CLIENT_ID} \
    VITE_ROLE_ADMIN=${VITE_ROLE_ADMIN} \
    VITE_ROLE_MANAGER=${VITE_ROLE_MANAGER} \
    VITE_ROLE_USER=${VITE_ROLE_USER}

RUN npm run build


# ==================================================
# BACKEND BUILD STAGE
# ==================================================

FROM node:24-alpine AS backend-build

WORKDIR /app

COPY backend/package.json backend/package-lock.json ./

RUN npm ci --omit=dev

COPY backend/src ./backend/src
COPY backend/migrations ./backend/migrations
COPY shared ./shared

RUN cp -r node_modules /prod_node_modules


# ==================================================
# FRONTEND PRODUCTION IMAGE
# ==================================================

FROM nginx:1.29-alpine AS frontend

RUN rm -f /etc/nginx/conf.d/default.conf

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY security-headers.conf /etc/nginx/security-headers.conf

COPY --from=frontend-build /app/dist /usr/share/nginx/html

COPY docker-entrypoint.d/40-mosaic-headers.sh /docker-entrypoint.d/40-mosaic-headers.sh

RUN chmod +x /docker-entrypoint.d/40-mosaic-headers.sh

EXPOSE 8080

HEALTHCHECK \
    --interval=30s \
    --timeout=3s \
    --start-period=5s \
    --retries=3 \
    CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1


# ==================================================
# API PRODUCTION IMAGE
# ==================================================

FROM node:24-alpine AS api

ENV NODE_ENV=production

WORKDIR /app

COPY --from=backend-build /prod_node_modules ./node_modules

COPY --from=backend-build /app/backend ./backend

COPY --from=backend-build /app/shared ./shared

COPY backend/package.json ./

USER node

EXPOSE 8080

STOPSIGNAL SIGTERM

HEALTHCHECK \
    --interval=30s \
    --timeout=3s \
    --start-period=10s \
    --retries=3 \
    CMD wget -qO- http://127.0.0.1:8080/ready || exit 1

CMD ["node", "backend/src/index.js"]
