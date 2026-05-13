# Build raster assets (og.jpg, PWA icons) then run static server
FROM node:20-alpine AS assets
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json* ./
RUN npm ci
COPY scripts ./scripts
COPY public ./public
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY server.js ./
COPY --from=assets /app/public ./public
EXPOSE 8765
USER node
CMD ["node", "server.js"]
