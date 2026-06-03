# Аптечка+ MVP (Monorepo)

Monorepo с frontend + backend:

- `apps/web` — Vue 3 + TypeScript + Pinia + Vue Router + Reka UI + Vite
- `apps/api` — Node.js + Express + TypeScript + PostgreSQL

## Быстрый старт

### 1. PostgreSQL

**Вариант A — Docker (рекомендуется):**

```sh
docker compose up -d
```

**Вариант B — установленный PostgreSQL:** см. раздел [Настройка PostgreSQL](#настройка-postgresql) ниже.

### 2. Переменные окружения API

```sh
copy apps\api\.env.example apps\api\.env
```

На Linux/macOS: `cp apps/api/.env.example apps/api/.env`

При необходимости измените `DATABASE_URL` в `apps/api/.env`.

### 3. Запуск

```sh
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

Таблицы в PostgreSQL создаются автоматически при первом запуске API.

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

Пароли хранятся только в виде hash. Данные — в PostgreSQL.

## Настройка PostgreSQL

### Docker

1. Установите [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows/macOS) или Docker Engine (Linux).
2. В корне репозитория: `docker compose up -d`
3. В `apps/api/.env`:

```env
DATABASE_URL=postgresql://pharmacy:pharmacy@localhost:5432/pharmacy
```

Остановить: `docker compose down`  
Удалить данные: `docker compose down -v`

### Windows (установка PostgreSQL)

1. Скачайте установщик с [postgresql.org/download/windows](https://www.postgresql.org/download/windows/) (версия 16+).
2. При установке задайте пароль суперпользователя `postgres`.
3. Порт по умолчанию: `5432`.
4. Откройте **pgAdmin** или **SQL Shell (psql)** и выполните:

```sql
CREATE USER pharmacy WITH PASSWORD 'pharmacy';
CREATE DATABASE pharmacy OWNER pharmacy;
GRANT ALL PRIVILEGES ON DATABASE pharmacy TO pharmacy;
```

5. В `apps/api/.env`:

```env
DATABASE_URL=postgresql://pharmacy:pharmacy@localhost:5432/pharmacy
```

### Linux (Ubuntu/Debian)

```sh
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo -u postgres psql -c "CREATE USER pharmacy WITH PASSWORD 'pharmacy';"
sudo -u postgres psql -c "CREATE DATABASE pharmacy OWNER pharmacy;"
```

### macOS (Homebrew)

```sh
brew install postgresql@16
brew services start postgresql@16
createuser -s pharmacy  # или через psql, как выше
createdb -O pharmacy pharmacy
```

### Переменные окружения API

| Переменная | Описание | Пример |
|------------|----------|--------|
| `PORT` | Порт API | `4000` |
| `FRONTEND_URL` | URL фронтенда для CORS | `http://localhost:5173` |
| `JWT_SECRET` | Секрет для JWT (в проде — длинная случайная строка) | `your-secret` |
| `DATABASE_URL` | Строка подключения PostgreSQL | `postgresql://user:pass@host:5432/db` |

Формат `DATABASE_URL`:

```
postgresql://USER:PASSWORD@HOST:PORT/DATABASE
```

### Проверка подключения

После запуска API откройте `http://localhost:4000/health` — ответ `{"status":"ok","database":"postgresql"}`.

### Сброс базы (все данные удалятся)

```sql
DROP TABLE IF EXISTS medications;
DROP TABLE IF EXISTS users;
```

При следующем запуске API таблицы создадутся заново.
