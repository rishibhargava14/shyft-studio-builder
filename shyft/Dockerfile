FROM node:22-alpine
WORKDIR /app
COPY . .
RUN node seed.js
ENV PORT=3000
HEALTHCHECK CMD wget -qO- localhost:3000/healthz || exit 1
USER node
CMD ["node","server.js"]
