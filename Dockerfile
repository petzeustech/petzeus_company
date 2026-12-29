# ========================================================
# PETZEUSTECH Full-Stack Production Dockerfile
# Builds React 19 + Vite frontend AND Express server.ts
# Serves both /api/* routes and built frontend on port 3000
# ========================================================

# --- Stage 1: Build Frontend & Backend Bundles ---
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci || npm install

COPY . .

# Produces /app/dist (frontend + public/assets/*) and /app/dist/server.cjs
RUN npm run build

# --- Stage 2: Production Runtime ---
FROM node:22-alpine AS runner

ENV NODE_ENV=production
WORKDIR /app

COPY package*.json ./
RUN (npm ci --omit=dev || npm install --omit=dev) && npm cache clean --force

# Copy built frontend (including public/assets/aistudio/*) and bundled server
COPY --from=builder /app/dist ./dist

# Ensure persistent data directory exists
RUN mkdir -p /app/data

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/server.cjs"]
