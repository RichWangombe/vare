FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY prisma ./prisma
COPY apps ./apps
COPY packages ./packages
RUN pnpm install --recursive --unsafe-perm

FROM deps AS build
RUN pnpm --filter web build

FROM base AS runner
ENV NODE_ENV=production
RUN corepack enable && corepack prepare pnpm@9.12.0 --activate
COPY --from=build /app /app
EXPOSE 3000
CMD ["pnpm", "--filter", "web", "start", "--", "-p", "3000"]
