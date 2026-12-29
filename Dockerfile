FROM node:24-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202 AS build
WORKDIR /home/node
USER node
COPY --chown=node:node .npmrc package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-fund --no-audit
COPY --chown=node:node tsconfig.json vite.config.ts index.html ./
COPY --chown=node:node src/ src/
RUN --network=none npm run build
FROM nginx:alpine@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8
COPY --from=build /home/node/build/ /usr/share/nginx/html/
