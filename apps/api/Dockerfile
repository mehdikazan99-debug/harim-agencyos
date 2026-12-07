# Use official Node.js image
FROM node:20-alpine AS builder

# Install pnpm
RUN npm install -g pnpm

WORKDIR /app

# Copy root workspace files first (for caching)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy API package.json
COPY apps/api/package.json ./apps/api/

# Install dependencies for the whole workspace
RUN pnpm install --frozen-lockfile

# Copy the rest of the API source code
COPY apps/api ./apps/api

# Generate Prisma Client and Build the NestJS app
WORKDIR /app/apps/api
RUN pnpm prisma generate
RUN pnpm build

# Production stage
FROM node:20-alpine

WORKDIR /app
RUN npm install -g pnpm

# Copy built files and dependencies from builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json

WORKDIR /app/apps/api

# Expose the port Railway will assign
EXPOSE 4000

# Start the application
CMD ["node", "dist/main.js"]
