# ============================================================
# Dockerfile
# XSS Training Platform — Docker Container Build
#
# Base image: node:20-alpine
#   - Node.js 20 LTS (as specified in ARCHITECTURE.md)
#   - Alpine Linux for minimal image size (~170MB vs ~900MB for full node image)
#   - Fast build and pull times in Docker Desktop
#
# INTENTIONALLY VULNERABLE: This platform is designed for isolated
# educational use. Do NOT expose this container to the public internet.
# ============================================================

# ── Stage 1: Use official Node.js 20 LTS on Alpine ───────────────────────────
FROM node:20-alpine

# ── Metadata labels ───────────────────────────────────────────────────────────
LABEL maintainer="HackoSquad"
LABEL description="XSS Training Platform — Intentionally Vulnerable — Educational Use Only"
LABEL version="1.0.0"

# ── Set working directory inside the container ───────────────────────────────
# All application files will live at /app
WORKDIR /app

# ── Copy package files first ─────────────────────────────────────────────────
# Copying package.json before the rest of the source code lets Docker
# cache the npm install layer. If only source code changes (not dependencies),
# Docker will reuse the cached node_modules layer — faster rebuilds.
COPY package.json ./
COPY package-lock.json* ./

# ── Install production dependencies ──────────────────────────────────────────
# --omit=dev: skips devDependencies (nodemon not needed in Docker)
# --prefer-offline: use cache when available
RUN npm install --omit=dev --prefer-offline

# ── Copy application source code ─────────────────────────────────────────────
# The .dockerignore file excludes node_modules, .git, and other unnecessary files
COPY . .

# ── Create a non-root user for running the application ───────────────────────
# Running as root inside Docker is a security risk even in dev environments.
# This creates a minimal user 'labuser' that owns /app.
RUN addgroup -S labgroup && adduser -S labuser -G labgroup
RUN chown -R labuser:labgroup /app
USER labuser

# ── Expose the application port ──────────────────────────────────────────────
# The Express server listens on 3000 inside the container.
# docker-compose maps host 3000 → container 3000.
EXPOSE 3000

# ── Set NODE_ENV to development ──────────────────────────────────────────────
# Keeps error stack traces visible (helps students debug payloads)
ENV NODE_ENV=development

# ── Health check ─────────────────────────────────────────────────────────────
# Docker periodically calls this to verify the container is healthy.
# Checks that the /api/status endpoint responds within 5 seconds.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/status || exit 1

# ── Start command ─────────────────────────────────────────────────────────────
# Runs server.js using Node.js directly (not npm start) for clean signal handling
CMD ["node", "server.js"]
