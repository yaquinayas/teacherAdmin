FROM node:22-alpine AS build

WORKDIR /app

ARG VITE_ACTIVITY_API_BASE_URL=http://localhost:8082
ARG VITE_AUTH_API_BASE_URL=http://localhost:8080
ARG VITE_ADMIN_PERMISSION_IDS=activitytracking.admin

ENV VITE_ACTIVITY_API_BASE_URL=${VITE_ACTIVITY_API_BASE_URL}
ENV VITE_AUTH_API_BASE_URL=${VITE_AUTH_API_BASE_URL}
ENV VITE_ADMIN_PERMISSION_IDS=${VITE_ADMIN_PERMISSION_IDS}

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
ENV PORT=8080
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
