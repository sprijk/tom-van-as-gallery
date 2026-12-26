# Build
FROM node:24.24.0-bookworm-slim AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

# Run: the built site and the seed script need no packages, and no npm
FROM node:24.24.0-bookworm-slim
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn-*
WORKDIR /app
COPY --from=builder /app/.output ./.output
COPY --from=builder /app/package.json /app/seed.js ./
COPY --from=builder /app/data/images.json ./data/images.json
# node:sqlite still prints a warning at every start
ENV NODE_ENV=production PORT=3000 NODE_OPTIONS=--disable-warning=ExperimentalWarning
USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
