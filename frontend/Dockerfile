# Production image: build the Angular SPA, then serve it with Nginx, which also
# proxies /api and /uploads to the backend container.
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist/portafolio/browser /usr/share/nginx/html
EXPOSE 80
