FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_API_BASE_URL=http://127.0.0.1:5005/api
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build

EXPOSE 5176

CMD ["npx", "vite", "preview", "--host", "0.0.0.0", "--port", "5176", "--strictPort"]
