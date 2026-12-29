#!/usr/bin/env bash
# ========================================================
# PETZEUSTECH One-Command VPS Bootstrap (Docker)
# Host IP: 162.35.162.28 | Domain: petzeustech.com
# ========================================================

set -euo pipefail

PROJECT_DIR="/opt/petzeustech"
REPO_URL="${1:-git@github.com:petzeustech/petzeustech.git}"

echo "========================================================"
echo " Setting up PETZEUSTECH on VPS (162.35.162.28)"
echo " Domain: petzeustech.com | Repo: ${REPO_URL}"
echo "========================================================"

# 1. Install essentials
echo "--> 1. Installing curl, git, ufw, ca-certificates..."
apt-get update -y
apt-get install -y curl git ufw ca-certificates

# 2. Configure firewall
echo "--> 2. Configuring UFW firewall (22, 80, 443)..."
ufw default deny incoming || true
ufw default allow outgoing || true
ufw allow 22/tcp || true
ufw allow 80/tcp || true
ufw allow 443/tcp || true
ufw --force enable || true

# 3. Install Docker Engine + Compose plugin if missing
if ! command -v docker >/dev/null 2>&1; then
    echo "--> 3. Installing Docker Engine..."
    curl -fsSL https://get.docker.com | sh
    systemctl enable docker
    systemctl start docker
else
    echo "--> 3. Docker is already installed."
fi

# 4. Free port 80/443 if host nginx is running
if systemctl is-active --quiet nginx 2>/dev/null; then
    echo "--> 4. Stopping host nginx so Docker can bind ports 80/443..."
    systemctl stop nginx || true
    systemctl disable nginx || true
fi

# 5. Clone or update repository at /opt/petzeustech
if [ ! -d "${PROJECT_DIR}/.git" ]; then
    echo "--> 5. Cloning repository into ${PROJECT_DIR}..."
    mkdir -p "$PROJECT_DIR"
    git clone "$REPO_URL" "$PROJECT_DIR"
else
    echo "--> 5. Repository already present at ${PROJECT_DIR}."
fi

cd "$PROJECT_DIR"
chmod +x deploy.sh setup-vps.sh enable-ssl.sh

# 6. Prepare .env with strong random SESSION_SECRET if not already present
if [ ! -f ".env" ] && [ -f ".env.example" ]; then
    cp .env.example .env
    RAND_SECRET="$(openssl rand -hex 32 2>/dev/null || head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
    sed -i "s|^SESSION_SECRET=.*|SESSION_SECRET=${RAND_SECRET}|" .env || true
    sed -i "s|^DOMAIN=.*|DOMAIN=petzeustech.com|" .env || true
    echo "--> Created /opt/petzeustech/.env — edit it later to add ADMIN_KEY, GEMINI_API_KEY, and CERTBOT_EMAIL."
fi

# 7. Run initial Docker deployment
./deploy.sh

echo "========================================================"
echo " NEXT STEP FOR HTTPS:"
echo " Once DNS A records for petzeustech.com & www point to 162.35.162.28,"
echo " run:  cd /opt/petzeustech && ./enable-ssl.sh you@example.com"
echo "========================================================"
