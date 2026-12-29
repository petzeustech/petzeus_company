# Host PETZEUSTECH on Your VPS (162.35.162.28) with Docker & GitHub Auto-Deploy

Everything in this repository is configured to run the **full-stack** PETZEUSTECH website (React frontend + Express API + persistent `data/db.json` + Nginx + automatic SSL renewal) inside Docker at **`162.35.162.28`** linked to **`petzeustech.com`**.

## 1. Security First (Important)
- Change your VPS password right away if you shared it in chat.
- Use an **SSH key** for GitHub Actions auto-deploy rather than a password.

## 2. Point Your Domain DNS to `162.35.162.28`
At your domain registrar (Namecheap, GoDaddy, Cloudflare, etc.), add these DNS records:
- **Type:** `A` | **Host/Name:** `@` | **Value:** `162.35.162.28`
- **Type:** `A` | **Host/Name:** `www` | **Value:** `162.35.162.28`

## 3. One-Time VPS Setup
SSH into your VPS (`ssh root@162.35.162.28`) and run:

```bash
curl -fsSL https://raw.githubusercontent.com/petzeustech/petzeustech/main/setup-vps.sh | bash
```

*(If your GitHub repo URL is different or private, clone it to `/opt/petzeustech` first and run `cd /opt/petzeustech && chmod +x *.sh && ./setup-vps.sh`.)*

After setup finishes:
- Your site is immediately live on `http://162.35.162.28`.
- Add your real `ADMIN_KEY`, `GEMINI_API_KEY`, and `CERTBOT_EMAIL` in `/opt/petzeustech/.env`, then run `cd /opt/petzeustech && docker compose up -d app`.

## 4. Enable Free HTTPS (SSL) for `petzeustech.com`
Once your DNS records resolve to `162.35.162.28`, run:

```bash
cd /opt/petzeustech
./enable-ssl.sh you@yourdomain.com
```

This issues a Let's Encrypt certificate, switches Nginx to HTTPS with automatic HTTP→HTTPS redirect, and keeps renewing automatically every 12 hours.

## 5. Enable Automatic Updates on Every GitHub Push
1. On your VPS (or locally), generate a dedicated deploy SSH key pair:
   ```bash
   ssh-keygen -t ed25519 -C "github-actions-petzeustech" -f ~/.ssh/petzeustech_deploy -N ""
   cat ~/.ssh/petzeustech_deploy.pub >> ~/.ssh/authorized_keys
   cat ~/.ssh/petzeustech_deploy
   ```
2. In your GitHub repo go to **Settings → Secrets and variables → Actions → New repository secret** and add:
   - `VPS_HOST` = `162.35.162.28`
   - `VPS_USER` = `root`
   - `VPS_SSH_KEY` = *(paste the full private key output above)*

From now on, every push to the `main` branch automatically lints, builds, connects over SSH, pulls changes, preserves your live `.env`, `data/`, and SSL certificates, rebuilds Docker, and restarts your site.
