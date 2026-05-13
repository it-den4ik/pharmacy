# Аптечка+ MVP (Monorepo)

Monorepo с frontend + backend:

- `apps/web` — Vue 3 + TypeScript + Pinia + Vue Router + Reka UI + Vite
- `apps/api` — Node.js + Express + TypeScript + SQLite

## Быстрый старт

```sh
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

## Доступные команды

```sh
npm run dev        # запустить web + api
npm run typecheck  # проверить типы
npm run build      # собрать web + api
```

## Auth API

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/logout`

Пользователи хранятся в SQLite: `apps/api/data.sqlite`, пароль сохраняется только как hash.
