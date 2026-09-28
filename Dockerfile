# syntax=docker/dockerfile:1
FROM node:20-alpine AS base

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

WORKDIR /usr/src/app

# Set production environment
ENV NODE_ENV=production

# Install dependencies (only production dependencies)
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copy application source code
COPY --chown=node:node . .

# Run as non-root user for security
USER node

# Expose default HTTP application port
EXPOSE 3000

# Docker healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/health || exit 1

# Start server using dumb-init
CMD ["dumb-init", "node", "server.js"]
