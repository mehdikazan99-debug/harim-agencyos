FROM node:20-slim AS builder

# Install OpenSSL (Required for Prisma)
RUN apt-get update -y && apt-get install -y openssl

# Install pnpm
RUN npm install -g pnpm@9

WORKDIR /app

# Copy workspace config files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy API package.json
COPY apps/api/package.json ./apps/api/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy the rest of the API source
COPY apps/api ./apps/api

# Generate Prisma Client and Build the NestJS app
WORKDIR /app/apps/api
RUN pnpm prisma generate
RUN pnpm build

# --- Production Stage ---
FROM node:20-slim

RUN apt-get update -y && apt-get install -y openssl
RUN npm install -g pnpm@9

WORKDIR /app

# Copy built files and production dependencies
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json

WORKDIR /app/apps/api

EXPOSE 4000
CMD ["node", "dist/main.js"]
