#!/usr/bin/env bash
# ========================================================
# PETZEUSTECH Full-Stack Continuous Deployment (Docker)
# Host: 162.35.162.28 | Domain: petzeustech.com
# Safe to run on every push to GitHub main branch.
# ========================================================

set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$APP_DIR"

DOMAIN="petzeustech.com"
VPS_IP="162.35.162.28"

echo "========================================================"
echo " Deploying PETZEUSTECH Full-Stack (Docker)"
echo " Host: ${VPS_IP} | Domain: ${DOMAIN}"
echo " Time: $(date)"
echo "========================================================"

# 1. Pull latest code from GitHub while preserving .env, data/, certbot/, nginx/active/
if [ -d ".git" ]; then
    echo "--> Syncing latest changes from GitHub (main)..."
    git fetch origin main
    git reset --hard origin/main
fi

# 2. Ensure required runtime directories exist
mkdir -p data certbot/conf certbot/www nginx/active

# 3. Ensure .env exists (never overwrites an existing production .env)
if [ ! -f ".env" ] && [ -f ".env.example" ]; then
    cp .env.example .env
    echo "--> Created .env from .env.example (remember to fill in ADMIN_KEY, SESSION_SECRET, GEMINI_API_KEY, CERTBOT_EMAIL)."
fi

# 4. Select active Nginx config (preserves HTTPS automatically once SSL cert exists)
if [ -f "./certbot/conf/live/${DOMAIN}/fullchain.pem" ]; then
    echo "--> SSL certificate detected — keeping HTTPS config active."
    cp ./nginx/templates/https.conf ./nginx/active/petzeustech.conf
else
    echo "--> No SSL certificate yet — activating HTTP reverse-proxy config."
    cp ./nginx/templates/http.conf ./nginx/active/petzeustech.conf
fi

# 5. Stop conflicting host-level nginx so Docker can bind ports 80/443
if systemctl is-active --quiet nginx 2>/dev/null; then
    echo "--> Stopping host nginx so Docker nginx can bind ports 80/443..."
    systemctl stop nginx || true
    systemctl disable nginx || true
fi

# 6. Build and restart Docker services with zero manual cleanup needed
echo "--> Building app container..."
docker compose build app

echo "--> Starting full stack (app, nginx, certbot)..."
docker compose up -d --remove-orphans

# 7. Reload nginx cleanly to pick up any config or upstream IP updates
docker compose exec -T nginx nginx -t && docker compose exec -T nginx nginx -s reload || docker compose restart nginx

# 8. Prune old unused images to keep VPS disk clean
docker image prune -f >/dev/null 2>&1 || true

# 9. Health check verification
echo "--> Checking /api/health..."
sleep 4
HEALTH_CODE=$(curl -skL -o /dev/null -w "%{http_code}" http://127.0.0.1/api/health || echo "000")

if [ "$HEALTH_CODE" = "200" ]; then
    echo "========================================================"
    echo " SUCCESS! PETZEUSTECH Full-Stack is LIVE (HTTP ${HEALTH_CODE})"
    echo " IP:     http://${VPS_IP}"
    if [ -f "./certbot/conf/live/${DOMAIN}/fullchain.pem" ]; then
        echo " Domain: https://${DOMAIN}"
    else
        echo " Domain: http://${DOMAIN}  (run ./enable-ssl.sh for HTTPS)"
    fi
    echo "========================================================"
else
    echo "WARN: Health check returned HTTP ${HEALTH_CODE}"
    docker compose ps
    docker compose logs --tail=30 app nginx
    exit 1
fi
