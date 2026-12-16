FROM node:22-alpine
WORKDIR /app
COPY --chown=node:node . .
RUN node seed.js && chown -R node:node data
ENV PORT=3000
HEALTHCHECK CMD wget -qO- localhost:3000/healthz || exit 1
USER node
CMD ["node","server.js"]
