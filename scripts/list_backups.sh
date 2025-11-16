#!/bin/bash
# scripts/list_backups.sh
# List available database backups with details
# Usage: ./list_backups.sh [dev|staging|prod]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors for output
BLUE='\033[0;34m'
GREEN='\033[0;32m'
NC='\033[0m'

ENVIRONMENT="${1:-dev}"
BACKUP_DIR="$PROJECT_ROOT/backups/$ENVIRONMENT"

echo -e "${BLUE}Database Backups - $ENVIRONMENT${NC}"
echo "Location: $BACKUP_DIR"
echo ""

if [ ! -d "$BACKUP_DIR" ]; then
    echo "No backups directory found for environment: $ENVIRONMENT"
    exit 1
fi

if [ -z "$(ls -A "$BACKUP_DIR" 2>/dev/null)" ]; then
    echo "No backups found."
    exit 0
fi

echo "Backups (sorted by date):"
echo ""
ls -lhS "$BACKUP_DIR" | tail -n +2 | awk '{
    if ($9 ~ /latest/) {
        printf "  %-40s %8s  %s  %s %s *LATEST*\n", $9, $5, $6, $7, $8
    } else {
        printf "  %-40s %8s  %s  %s %s\n", $9, $5, $6, $7, $8
    }
}'

echo ""
TOTAL_SIZE=$(du -sh "$BACKUP_DIR" | cut -f1)
BACKUP_COUNT=$(find "$BACKUP_DIR" -maxdepth 1 -type f ! -name "*.latest*" ! -name "*.md5" | wc -l)
echo -e "${GREEN}Summary:${NC}"
echo "  Total backups: $BACKUP_COUNT"
echo "  Total size: $TOTAL_SIZE"
