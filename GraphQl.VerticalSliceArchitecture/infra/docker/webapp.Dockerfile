# syntax=docker/dockerfile:1
#
# Front-end Angular: build com Node e entrega estática com Nginx.
# O Nginx também faz o papel do proxy do `ng serve`: /graphql (HTTP + WebSocket) -> webapi.
#
# Contexto de build: WebApp/

ARG NODE_VERSION=24

# ---------- build ----------
FROM node:${NODE_VERSION}-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npx ng build --configuration production

# ---------- runtime ----------
FROM nginx:1.29-alpine AS webapp
COPY --from=build /app/dist/heroes-app/browser /usr/share/nginx/html
# O caminho é relativo ao contexto adicional "infra" (ver docker-compose.yml).
COPY --from=infra nginx/default.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
