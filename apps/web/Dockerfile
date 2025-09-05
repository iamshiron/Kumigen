# Pin the base image version for reproducible builds
FROM oven/bun:1-alpine AS base

# Use ARG to allow overriding NODE_ENV at build time, e.g., for development
ARG NODE_ENV=production
# Ensure bun install is deterministic by using the lockfile
ENV BUN_INSTALL="--frozen-lockfile"

#----------------------------------------------------------------#
# BUILDER: Prunes the monorepo to only what's needed for the web app
#----------------------------------------------------------------#
FROM base AS builder
WORKDIR /app

# Selectively copy files to maximize Docker's layer cache.
# This layer is only invalidated if dependencies or workspace structure changes,
# not on simple source code changes within a file.
COPY turbo.json turbo.json
COPY package.json bun.lock ./
COPY apps/web apps/web
COPY packages/ packages/

RUN bun add turbo
RUN bunx turbo prune @kumigen/web --docker

#----------------------------------------------------------------#
# INSTALLER: Installs dependencies and builds the application
#----------------------------------------------------------------#
FROM base AS installer
WORKDIR /app
ENV NODE_ENV=${NODE_ENV}

# This is required for some native Node.js modules when using Alpine Linux
RUN apk update && apk add --no-cache libc6-compat

# Install dependencies based on the pruned lockfile
COPY --from=builder /app/out/json/ .
RUN bun install

# Copy pruned source code and build the application
COPY --from=builder /app/out/full/ .
RUN bun run turbo build

#----------------------------------------------------------------#
# RUNNER: Creates the final, minimal image for production
#----------------------------------------------------------------#
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=${NODE_ENV}

# Create a non-root user and group for better security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs
USER nextjs

# Copy only the necessary production-ready artifacts from the installer stage
COPY --from=installer --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
COPY --from=installer --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=installer --chown=nextjs:nodejs /app/apps/web/public ./apps/web/public

# Expose the port as documentation for the container operator
EXPOSE 3000

# Run the app using exec form to ensure it receives OS signals correctly
CMD ["bun", "run", "apps/web/server.js"]
