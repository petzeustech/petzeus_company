#!/usr/bin/env bash
# ========================================================
# Enable Free Let's Encrypt HTTPS for petzeustech.com
# Run ONCE on your VPS after DNS A records point to 162.35.162.28
# Usage: ./enable-ssl.sh your-email@domain.com
# ========================================================

set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$APP_DIR"

DOMAIN="petzeustech.com"
EMAIL="${1:-}"

if [ -z "$EMAIL" ] && [ -f ".env" ]; then
    EMAIL="$(grep -E '^CERTBOT_EMAIL=' .env | cut -d'=' -f2- | tr -d '"' | tr -d "'" || true)"
fi

if [ -z "$EMAIL" ]; then
    echo "Usage: ./enable-ssl.sh your-email@example.com"
    echo "Or set CERTBOT_EMAIL=... in /opt/petzeustech/.env"
    exit 1
fi

echo "========================================================"
echo " Issuing Let's Encrypt SSL certificate"
echo " Domains: ${DOMAIN}, www.${DOMAIN}"
echo " Email:   ${EMAIL}"
echo "========================================================"

mkdir -p certbot/conf certbot/www nginx/active

# Ensure HTTP nginx is running so ACME HTTP-01 challenge succeeds
cp ./nginx/templates/http.conf ./nginx/active/petzeustech.conf
docker compose up -d app nginx
sleep 2

# Issue certificate via Certbot webroot challenge
docker compose run --rm --entrypoint "\
  certbot certonly --webroot -w /var/www/certbot \
    --email '${EMAIL}' \
    -d '${DOMAIN}' -d 'www.${DOMAIN}' \
    --rsa-key-size 4096 \
    --agree-tos --no-eff-email --non-interactive" certbot

# Switch Nginx to HTTPS config and reload smoothly
cp ./nginx/templates/https.conf ./nginx/active/petzeustech.conf
docker compose exec -T nginx nginx -t
docker compose exec -T nginx nginx -s reload

echo "========================================================"
echo " HTTPS IS NOW LIVE!"
echo " Visit: https://${DOMAIN}"
echo " Auto-renewal runs automatically every 12h via certbot container."
echo "========================================================"
