# InmoDashboard 2DAW (Laravel + React + Tailwind + Docker)

Proyecto funcional para análisis y seguimiento de inversiones inmobiliarias (TFG/2DAW).

## Stack
- Backend: Laravel (PHP 8.3 + Apache)
- Frontend: React + Vite + Tailwind
- Auth: **API con Bearer Token (sin cookies, sin CSRF)**
- DB: MariaDB
- Docker: docker-compose

## Arranque local (primera vez)
```bash

docker compose down --volumes --remove-orphans
docker builder prune -a -f
docker compose build --no-cache

docker compose up -d --build
docker compose exec backend composer install
docker compose exec backend cp .env.example .env
docker compose exec backend php artisan key:generate
docker compose exec backend php artisan migrate --seed
docker compose exec backend php artisan config:clear

docker compose exec frontend npm install
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API (prefijo Laravel): http://localhost:8000/api

## Usuario demo
- admin@inmo.test / 12345678
- user@inmo.test / 12345678

## Notas importantes
- El login funciona con sesión Laravel
- Usa Bearer Token.
- Última edición: 06/03/2026
```
