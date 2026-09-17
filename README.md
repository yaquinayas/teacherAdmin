# Activity Tracking Admin

Frontend administrativo del Activity Tracking Service, construido con React,
TypeScript y Vite.

## Configuración local

1. Copiar `.env.example` como `.env`.
2. Configurar `VITE_ACTIVITY_API_BASE_URL` y `VITE_AUTH_API_BASE_URL` con las
   URL de los servicios de actividad e identidad.
3. Configurar `VITE_ADMIN_PERMISSION_IDS` con uno o varios permisos administrativos
   separados por comas.
4. Instalar dependencias con `npm install`.
5. Ejecutar `npm run dev`.

## Docker

Construir y ejecutar el panel con Docker Compose:

```bash
docker compose up --build
```

El panel queda disponible en `http://localhost:4173`. Las variables `VITE_*` se
inyectan durante la construcción de la imagen; si se modifican, es necesario
reconstruirla con `docker compose up --build`.

Para construir y ejecutar directamente con Docker:

```bash
docker build -t activity-tracking-admin .
docker run --rm -p 4173:80 activity-tracking-admin
```

El frontend no almacena claves JWT. Recibe el token emitido por el servicio de
identidad y lo envía al backend mediante `Authorization: Bearer <JWT>`.

## Capas

- `domain`: entidades, objetos de valor y contratos de repositorio.
- `application`: casos de uso, puertos y DTO internos.
- `infrastructure`: clientes HTTP, autenticación e implementaciones concretas.
- `presentation`: páginas, rutas, estado y componentes React.
- `shared`: utilidades y tipos transversales sin reglas de negocio.

El contrato funcional está en `docs/requireAdmin.txt`.
