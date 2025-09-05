# Pin the base image version for reproducible builds
FROM oven/bun:1-alpine AS base

# Use ARG to allow overriding NODE_ENV at build time
ARG NODE_ENV=production
# Ensure bun install is deterministic by using the lockfile
ENV BUN_INSTALL="--frozen-lockfile"

#----------------------------------------------------------------#
# BUILDER: Prunes the monorepo to only the user-service
#----------------------------------------------------------------#
FROM base AS builder
WORKDIR /app

# Selectively copy files to maximize Docker's layer cache.
# This layer is only invalidated if dependencies or workspace structure changes.
COPY turbo.json turbo.json
COPY package.json bun.lock ./
# Adjust these paths if your services/packages are in different directories
COPY services/user-service services/user-service
COPY packages/ packages/

RUN bun add turbo
RUN bunx turbo prune @kumigen/user-service --docker

#----------------------------------------------------------------#
# INSTALLER: Installs dependencies and builds the service
#----------------------------------------------------------------#
FROM base AS installer
WORKDIR /app
ENV NODE_ENV=${NODE_ENV}

# Required for some native Node.js modules on Alpine Linux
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
RUN addgroup --system --gid 1001 elysiajs && \
    adduser --system --uid 1001 elysiajs
USER elysiajs

# Copy only the necessary production artifacts from the installer stage.
# This prevents source code and dev dependencies from leaking into the final image.
COPY --from=installer --chown=elysiajs:elysiajs /app/node_modules ./node_modules
COPY --from=installer --chown=elysiajs:elysiajs /app/package.json ./package.json
COPY --from=installer --chown=elysiajs:elysiajs /app/services/user-service/dist ./services/user-service/dist

# Expose the port the service listens on (default for Elysia is 3000)
EXPOSE 3000

# Run the app using exec form to receive OS signals correctly
CMD ["bun", "run", "services/user-service/dist/index.js"]
