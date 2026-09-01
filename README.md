# Activity Tracking Admin

Frontend administrativo del Activity Tracking Service, construido con React,
TypeScript y Vite.

## Configuración local

1. Copiar `.env.example` como `.env`.
2. Configurar `VITE_ACTIVITY_API_BASE_URL` y `VITE_AUTH_API_BASE_URL` con las
   URL de los servicios de actividad e identidad.
3. Configurar `VITE_ADMIN_PERMISSION_IDS` con uno o varios UUID administrativos
   separados por comas.
4. Instalar dependencias con `npm install`.
5. Ejecutar `npm run dev`.

El frontend no almacena claves JWT. Recibe el token emitido por el servicio de
identidad y lo envía al backend mediante `Authorization: Bearer <JWT>`.

## Capas

- `domain`: entidades, objetos de valor y contratos de repositorio.
- `application`: casos de uso, puertos y DTO internos.
- `infrastructure`: clientes HTTP, autenticación e implementaciones concretas.
- `presentation`: páginas, rutas, estado y componentes React.
- `shared`: utilidades y tipos transversales sin reglas de negocio.

El contrato funcional está en `docs/requireAdmin.txt`.
