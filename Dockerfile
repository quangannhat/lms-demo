# ── Stage 1: deps ────────────────────────────────────────────────────────────
FROM node:22-alpine AS deps

# better-sqlite3 is a native addon — needs build tools
RUN apk add --no-cache libc6-compat python3 make g++

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# ── Stage 2: builder ──────────────────────────────────────────────────────────
FROM node:22-alpine AS builder

RUN apk add --no-cache libc6-compat

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# Generate migrations so they are available at runtime
RUN npm run db:generate

# ── Stage 3: runner ───────────────────────────────────────────────────────────
FROM node:22-alpine AS runner

RUN apk add --no-cache libc6-compat

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create a non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy standalone Next.js build
COPY --from=builder --chown=appuser:appgroup /app/.next/standalone ./
COPY --from=builder --chown=appuser:appgroup /app/.next/static ./.next/static
COPY --from=builder --chown=appuser:appgroup /app/public ./public

# Copy migration files and the migration runner script
COPY --from=builder --chown=appuser:appgroup /app/drizzle ./scripts/drizzle
COPY --from=builder --chown=appuser:appgroup /app/scripts/migrate.mjs ./scripts/migrate.mjs

# SQLite data directory — mount a volume here to persist the database
RUN mkdir -p /app/data && chown appuser:appgroup /app/data

USER appuser

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV DATABASE_URL=/app/data/local.db

# Run migrations then start the server
CMD ["sh", "-c", "node scripts/migrate.mjs && node server.js"]
