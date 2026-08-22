#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# backup.sh – TestPlatform PostgreSQL Database Backup Script
# Usage:
#   ./scripts/backup.sh
# ─────────────────────────────────────────────────────────────────────────────

set -e

# Ranglar
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log()  { echo -e "${GREEN}[BACKUP]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
err()  { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# Loyiha asosiy papkasini aniqlash
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
BACKUP_DIR="${ROOT_DIR}/backups"
ENV_FILE="${ROOT_DIR}/.env"

# 1. .env faylini tekshirish
if [ -f "$ENV_FILE" ]; then
    # .env faylidan faqat kerakli o'zgaruvchilarni olish
    export $(grep -v '^#' "$ENV_FILE" | xargs)
fi

DB_NAME="TestPlatformDb"
DB_USER="postgres"
CONTAINER_NAME="testplatform_postgres"
RETENTION_DAYS=7  # Necha kunlik backuplar saqlanishi

# 2. Docker va Konteyner holatini tekshirish
if [ -z "$(docker ps -q -f name=${CONTAINER_NAME} -f status=running)" ]; then
    err "Konteyner '${CONTAINER_NAME}' ishlab turgani yo'q! Avval 'docker compose up -d' qiling."
fi

# 3. Backup papkasini yaratish
mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
BACKUP_FILE="${BACKUP_DIR}/db_backup_${TIMESTAMP}.sql.gz"

log "PostgreSQL (${DB_NAME}) zaxira nusxasi olinmoqda..."

# 4. pg_dump orqali zaxiralash va gzip orqali siqish
docker exec -e PGPASSWORD="${POSTGRES_PASSWORD}" "${CONTAINER_NAME}" \
    pg_dump -U "${DB_USER}" -d "${DB_NAME}" --clean --if-exists --no-owner --no-privileges \
    | gzip > "${BACKUP_FILE}"

# Fayl hajmini tekshirish
if [ -f "${BACKUP_FILE}" ] && [ -s "${BACKUP_FILE}" ]; then
    FILE_SIZE=$(du -h "${BACKUP_FILE}" | cut -f1)
    log "✅ Zaxira nusxasi muvaffaqiyatli saqlandi!"
    log "   Fayl: ${BACKUP_FILE}"
    log "   Hajmi: ${FILE_SIZE}"
else
    err "Zaxira nusxasini olishda xatolik yuz berdi (fayl bo'sh yoki yaratilmadi)!"
fi

# 5. Eski backuplarni tozalash (Retention cleanup)
log "Eski (${RETENTION_DAYS} kundan oshgan) backuplar tozalanmoqda..."
find "${BACKUP_DIR}" -type f -name "db_backup_*.sql.gz" -mtime +${RETENTION_DAYS} -exec rm -f {} \;

log "Zaxiralash yakunlandi. Jami backuplar soni: $(ls -1 "${BACKUP_DIR}"/db_backup_*.sql.gz 2>/dev/null | wc -l)"
