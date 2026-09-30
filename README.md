# Activity Tracking Admin

Frontend administrativo del Activity Tracking Service, construido con React,
TypeScript y Vite.

## Configuración local

1. Copiar `.env.example` como `.env`.
2. Configurar `VITE_ACTIVITY_API_BASE_URL`, `VITE_AUTH_API_BASE_URL`,
   `VITE_TELEMETRY_API_BASE_URL` y `VITE_WEAR_API_BASE_URL` con las URL de los
   servicios de actividad, identidad, telemetría y Wear.
3. Configurar `VITE_ADMIN_PERMISSION_IDS` con uno o varios permisos administrativos
   separados por comas.
4. Instalar dependencias con `npm install`.
5. Ejecutar `npm run dev`.

## Docker

Construir y ejecutar el panel con Docker Compose:

```bash
docker compose up --build
```

El panel queda disponible en `http://localhost:5173`. Compose toma las variables
del archivo `.env` y las pasa al contenedor en ejecución. Nginx genera
`runtime-config.js` al arrancar; si se modifican las variables, recrear el
contenedor con `docker compose up -d --force-recreate`.

Para construir y ejecutar directamente con Docker:

```bash
docker build -t activity-tracking-admin .
docker run --rm --env-file .env -p 5173:8080 activity-tracking-admin
```

En Cloud Run, configurar el puerto del contenedor en `8080` y definir
`VITE_ACTIVITY_API_BASE_URL`, `VITE_AUTH_API_BASE_URL` y
`VITE_TELEMETRY_API_BASE_URL` y `VITE_WEAR_API_BASE_URL` con las URL públicas
de los servicios.
`VITE_ADMIN_PERMISSION_IDS` tiene como valor predeterminado
`activitytracking.admin`. Estas variables se leen al arrancar el contenedor;
no es necesario reconstruir la imagen para cambiarlas. Las URL se utilizan
desde el navegador, y la configuración generada es pública.

`npm run dev` continúa leyendo las variables del archivo `.env` mediante Vite.

El frontend no almacena claves JWT. Recibe el token emitido por el servicio de
identidad y lo envía al backend mediante `Authorization: Bearer <JWT>`.

## Capas

- `domain`: entidades, objetos de valor y contratos de repositorio.
- `application`: casos de uso, puertos y DTO internos.
- `infrastructure`: clientes HTTP, autenticación e implementaciones concretas.
- `presentation`: páginas, rutas, estado y componentes React.
- `shared`: utilidades y tipos transversales sin reglas de negocio.

El contrato funcional está en `docs/requireAdmin.txt`.
