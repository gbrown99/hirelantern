FROM node:24

WORKDIR /usr/src/app

# Run as a normal user, not root.
RUN chown node:node .
USER node

COPY --chown=node:node package*.json ./

RUN npm ci

COPY --chown=node:node . .

EXPOSE 3000

CMD ["node", "server.js"]
