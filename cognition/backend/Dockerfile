FROM node:20-slim
WORKDIR /app

COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
RUN npm ci || yarn || pnpm i

COPY tsconfig.json ./
COPY src ./src

RUN npm run build || yarn build || pnpm build

ENV PORT=8080
EXPOSE 8080
CMD ["npm","start"]


