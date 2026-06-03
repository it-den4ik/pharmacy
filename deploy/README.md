# Деплой на сервер

Один адрес: nginx отдаёт фронт (`/`) и проксирует API (`/api` → бэкенд).

## Стек

- **postgres** — база данных
- **api** — Node.js API (Docker)
- **nginx** — статика Vue + reverse proxy

## Быстрый старт на сервере

```bash
cd /opt/pharmacy/deploy
cp .env.example .env
# отредактируйте POSTGRES_PASSWORD, JWT_SECRET, FRONTEND_URL
chmod +x deploy.sh
./deploy.sh

# Если на VPS уже установлен nginx на :80 (типично у Jino):
cp nginx/host-proxy.conf /etc/nginx/conf.d/pharmacy.conf
rm -f /etc/nginx/conf.d/default.conf   # убрать дефолтный welcome, если мешает
nginx -t && systemctl reload nginx
```

Фронт при сборке использует `VITE_API_URL=/api` — запросы идут на тот же хост.

## Обновление

```bash
cd /opt/pharmacy
git pull   # или rsync с локальной машины
cd deploy && ./deploy.sh
```

## Локальная проверка prod-сборки

```bash
cd deploy
cp .env.example .env
# DATABASE_URL должен указывать на postgres из compose
docker compose -f docker-compose.prod.yml up -d --build
```

Откройте http://localhost

## Домен (pharmacy-plus.ru)

1. **DNS** (панель Jino → Домены → pharmacy-plus.ru → DNS):
   - `A` запись `@` → `195.161.62.152`
   - `A` запись `www` → `195.161.62.152` (или CNAME `www` → `pharmacy-plus.ru`)
2. **Nginx на VPS** — `deploy/nginx/host-proxy.conf` → `/etc/nginx/conf.d/pharmacy.conf`, `systemctl reload nginx`
3. **API** — в `deploy/.env`: `FRONTEND_URL=http://pharmacy-plus.ru`, перезапуск: `docker compose ... up -d api`
4. **HTTPS** — в панели Jino: **Домены** → **pharmacy-plus.ru** → **SSL-сертификат** → **Получить** (Let's Encrypt)
