# Build with every dependency, then ship only what runs: the server build,
# public assets and production node_modules.
FROM node:24-bookworm-slim AS build
WORKDIR /usr/src/app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --network-timeout 600000
COPY . .
# Which app/constants.<env>.ts to build with (prod or staging), as the old CI did.
ARG APP_CONSTANTS=prod
RUN cp app/constants.${APP_CONSTANTS}.ts app/constants.ts && yarn build

FROM node:24-bookworm-slim AS prod-deps
WORKDIR /usr/src/app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production --network-timeout 600000 \
    && yarn cache clean

FROM node:24-bookworm-slim
WORKDIR /usr/src/app
COPY package.json ./
COPY --from=prod-deps /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/build ./build
COPY --from=build /usr/src/app/public ./public

ENV NODE_ENV=production \
    PORT=3000
EXPOSE 3000
CMD ["yarn", "start"]
