# SkillnaviX One-Service Production Dockerfile (Render + Neon PostgreSQL)
# Multi-stage build: compiles React client into client/dist and serves both client + /api from Express.

FROM node:20-alpine AS client-build
WORKDIR /app
COPY package*.json ./
COPY client/package*.json ./client/
RUN npm --prefix client ci
COPY client/ ./client/
RUN npm --prefix client run build

FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
ENV SERVE_CLIENT=true
ENV ENFORCE_HTTPS=true
ENV PORT=4000

COPY package*.json ./
COPY server/package*.json ./server/
RUN npm --prefix server ci --omit=dev

COPY server/ ./server/
COPY --from=client-build /app/client/dist ./client/dist

EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD sh -c 'wget --header="X-Forwarded-Proto: https" -qO- "http://127.0.0.1:${PORT:-4000}/api/health" || exit 1'

CMD ["node", "server/src/index.js"]
