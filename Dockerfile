FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node package.json ./
COPY --chown=node:node scripts ./scripts
COPY --chown=node:node worker ./worker
COPY --chown=node:node drizzle ./drizzle
COPY --chown=node:node public ./public
ARG REVISION
LABEL org.opencontainers.image.revision=$REVISION
USER node
ENV NODE_ENV=production
EXPOSE 8080
CMD ["node", "scripts/preview.mjs", "--host", "0.0.0.0", "--port", "8080", "--strictPort"]
