#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# deploy.sh  –  TestPlatform VPS deployment script
# Run on the Contabo VPS after cloning the repo:
#   chmod +x deploy.sh && ./deploy.sh
# ─────────────────────────────────────────────────────────────────────────────

set -e  # Exit on any error

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log()  { echo -e "${GREEN}[DEPLOY]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
err()  { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# ─── 1. Check .env file exists ────────────────────────────────────────────────
if [ ! -f ".env" ]; then
    warn ".env fayli topilmadi. .env.example dan nusxa olinmoqda..."
    cp .env.example .env
    err "Iltimos, .env faylini oching va POSTGRES_PASSWORD ni o'zgartiring, keyin qayta ishga tushiring!"
fi

log ".env fayli mavjud ✓"

# ─── 2. Check Docker and Docker Compose are installed ─────────────────────────
command -v docker >/dev/null 2>&1 || err "Docker o'rnatilmagan!"
command -v docker compose >/dev/null 2>&1 || err "Docker Compose o'rnatilmagan!"

log "Docker versiyasi: $(docker --version)"

# ─── 3. Pull latest code ──────────────────────────────────────────────────────
log "GitHub dan so'nggi kod yuklanmoqda..."
git pull origin main

# ─── 4. Build & (re)start containers ─────────────────────────────────────────
log "Docker image lar qurilmoqda (bu biroz vaqt olishi mumkin)..."
docker compose build --no-cache

log "Konteynerlar qayta ishga tushirilmoqda..."
docker compose up -d --remove-orphans

# ─── 5. Health check ─────────────────────────────────────────────────────────
log "Servislar holati tekshirilmoqda..."
sleep 10

BACKEND_STATUS=$(docker inspect --format='{{.State.Health.Status}}' testplatform_backend 2>/dev/null || echo "unknown")
FRONTEND_STATUS=$(docker inspect --format='{{.State.Status}}' testplatform_frontend 2>/dev/null || echo "unknown")

log "Backend holati: $BACKEND_STATUS"
log "Frontend holati: $FRONTEND_STATUS"

docker compose ps

echo ""
log "✅ Deployment muvaffaqiyatli yakunlandi!"
PORT=$(grep FRONTEND_PORT .env 2>/dev/null | cut -d '=' -f2 || echo "8085")
PORT_SUFFIX=""
if [ "$PORT" != "80" ]; then
    PORT_SUFFIX=":$PORT"
fi

IP=$(curl -4 -s ifconfig.me || curl -s ifconfig.me)
echo -e "   Frontend: ${GREEN}http://${IP}${PORT_SUFFIX}${NC}"
echo -e "   API docs: ${GREEN}http://${IP}${PORT_SUFFIX}/scalar/v1${NC}"


