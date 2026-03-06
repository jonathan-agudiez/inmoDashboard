# Backend Laravel (sesión/cookies, sin bearer)

## Rutas clave (web.php)
- GET `/sesion`
- POST `/login`
- POST `/logout`
- GET `/dashboard/resumen`
- CRUD `/inversiones`
- GET/POST `/inversiones/{id}/seguimientos`

## Importante
- Auth en `web.php` (no `api.php`) porque usamos sesión Laravel.
- React llama con `credentials: include`.
- En local, Vite hace proxy `/backend` -> servicio `backend`.
