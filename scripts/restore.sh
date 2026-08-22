#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# restore.sh – TestPlatform PostgreSQL Database Restore Script
# Usage:
#   ./scripts/restore.sh                               # Eng so'nggi yoki tanlangan backupdan tiklash
#   ./scripts/restore.sh backups/db_backup_xxxx.sql.gz # Muayyan fayldan tiklash
# ─────────────────────────────────────────────────────────────────────────────

set -e

# Ranglar
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
CYAN='\033[0;36m'
NC='\033[0m'

log()  { echo -e "${GREEN}[RESTORE]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
err()  { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# Loyiha asosiy papkasini aniqlash
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
BACKUP_DIR="${ROOT_DIR}/backups"
ENV_FILE="${ROOT_DIR}/.env"

# 1. .env faylini tekshirish
if [ -f "$ENV_FILE" ]; then
    export $(grep -v '^#' "$ENV_FILE" | xargs)
fi

DB_NAME="TestPlatformDb"
DB_USER="postgres"
CONTAINER_NAME="testplatform_postgres"

# 2. Docker va Konteyner holatini tekshirish
if [ -z "$(docker ps -q -f name=${CONTAINER_NAME} -f status=running)" ]; then
    err "PostgreSQL konteyneri '${CONTAINER_NAME}' ishlab turgani yo'q! 'docker compose up -d' qiling."
fi

# 3. Tiklanadigan backup faylini aniqlash
TARGET_BACKUP="$1"

if [ -z "$TARGET_BACKUP" ]; then
    # Agar fayl ko'rsatilmagan bo'lsa, mavjud backuplar ro'yxatini chiqaramiz
    if [ ! -d "$BACKUP_DIR" ] || [ -z "$(ls -A "$BACKUP_DIR"/db_backup_*.sql.gz 2>/dev/null)" ]; then
        err "'${BACKUP_DIR}' papkasida hech qanday zaxira (.sql.gz) fayllari topilmadi!"
    fi

    echo -e "${CYAN}Mavjud zaxira nusxalari (Backuplar):${NC}"
    BACKUP_LIST=($(ls -t "${BACKUP_DIR}"/db_backup_*.sql.gz))
    for i in "${!BACKUP_LIST[@]}"; do
        SIZE=$(du -h "${BACKUP_LIST[$i]}" | cut -f1)
        FILE_BASE=$(basename "${BACKUP_LIST[$i]}")
        echo "  $((i+1))) ${FILE_BASE} (${SIZE})"
    done

    echo ""
    read -p "Tiklamoqchi bo'lgan backup raqamini tanlang [1-${#BACKUP_LIST[@]}] (standart: 1 - eng so'nggisi): " CHOICE
    CHOICE=${CHOICE:-1}

    if ! [[ "$CHOICE" =~ ^[0-9]+$ ]] || [ "$CHOICE" -lt 1 ] || [ "$CHOICE" -gt "${#BACKUP_LIST[@]}" ]; then
        err "Noto'g'ri raqam tanlandi!"
    fi

    TARGET_BACKUP="${BACKUP_LIST[$((CHOICE-1))]}"
fi

if [ ! -f "$TARGET_BACKUP" ]; then
    err "Tanlangan backup fayli mavjud emas: ${TARGET_BACKUP}"
fi

echo ""
warn "⚠️  DIQQAT: Ushbu amal '${DB_NAME}' ma'lumotlar bazasidagi hozirgi ma'lumotlarni o'chirib, tanlangan backup bilan almashtiradi!"
warn "Tanlangan fayl: $(basename "$TARGET_BACKUP")"
read -p "Davom etishni tasdiqlaysizmi? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ] && [ "$CONFIRM" != "y" ]; then
    log "Tiklash jarayoni bekor qilindi."
    exit 0
fi

# 4. Backend ulanishlarini vaqtincha to'xtatish (blokirovkalar bo'lmasligi uchun)
log "Ulanishlar to'xtatilmoqda (Backend vaqtincha to'xtatiladi)..."
cd "$ROOT_DIR"
docker compose stop backend || true

# 5. Bazadagi barcha ulanishlarni uzish
log "Baza ulanishlari tozalanmoqda..."
docker exec -e PGPASSWORD="${POSTGRES_PASSWORD}" "${CONTAINER_NAME}" psql -U "${DB_USER}" -d "${DB_NAME}" -c \
    "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '${DB_NAME}' AND pid <> pg_backend_pid();" >/dev/null 2>&1 || true

# 6. Zaxira nusxasini tiklash
log "Zaxira nusxasi bazaga yuklanmoqda..."
gunzip -c "${TARGET_BACKUP}" | docker exec -i -e PGPASSWORD="${POSTGRES_PASSWORD}" "${CONTAINER_NAME}" \
    psql -U "${DB_USER}" -d "${DB_NAME}" >/dev/null 2>&1

# 7. Backend-ni qayta ishga tushirish
log "Backend qayta ishga tushirilmoqda..."
docker compose start backend

log "✅ Ma'lumotlar bazasi muvaffaqiyatli tiklandi!"
