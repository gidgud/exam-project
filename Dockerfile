FROM node:24-trixie-slim AS client 
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

FROM node:24-trixie AS server
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev

FROM node:24-trixie-slim
WORKDIR /app/server
COPY server/ ./
COPY --from=server /app/server/node_modules ./node_modules
COPY --from=client /app/client/dist /app/client/dist
USER node
CMD ["node", "app.js"]
