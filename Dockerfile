FROM node:24-bookworm-slim

WORKDIR /usr/src/app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --network-timeout 600000

COPY . .
# Which app/constants.<env>.ts to build with (prod or staging), as the old CI did.
ARG APP_CONSTANTS=prod
RUN cp app/constants.${APP_CONSTANTS}.ts app/constants.ts && yarn build

ENV NODE_ENV=production \
    PORT=3000
EXPOSE 3000
CMD ["yarn", "start"]
