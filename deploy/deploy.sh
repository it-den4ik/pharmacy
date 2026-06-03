#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEPLOY_DIR="$ROOT_DIR/deploy"

cd "$DEPLOY_DIR"

if [[ ! -f .env ]]; then
  echo "Файл deploy/.env не найден. Скопируйте deploy/.env.example в deploy/.env и задайте пароли."
  exit 1
fi

docker compose -f docker-compose.prod.yml --env-file .env up -d --build

echo ""
echo "Готово. Приложение: http://$(grep -E '^FRONTEND_URL=' .env | cut -d= -f2- | tr -d '"' || echo 'localhost')"
echo "Проверка API: curl -s http://localhost/api/health"
