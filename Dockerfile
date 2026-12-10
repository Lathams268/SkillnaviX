# SkillnaviX Production Dockerfile (Phase 6 Launch)
# Multi-stage build: compiles React PWA client, installs production server deps, serves both behind HTTPS proxy.

FROM node:20-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
ENV SERVE_CLIENT=true
ENV ENFORCE_HTTPS=true

COPY server/package*.json ./server/
RUN npm --prefix server ci --omit=dev

COPY server/ ./server/
COPY --from=client-build /app/client/dist ./client/dist

EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4000/api/health || exit 1

CMD ["node", "server/src/index.js"]
