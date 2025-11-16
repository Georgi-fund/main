#!/bin/bash
# scripts/backup_dev_db.sh
# Automated backup script for development SQLite database
# Usage: ./backup_dev_db.sh
# Add to crontab: 0 2 * * * /workspaces/AiAccountingSoftware/scripts/backup_dev_db.sh

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
DB_FILE="$PROJECT_ROOT/backend/dev.db"
BACKUP_DIR="$PROJECT_ROOT/backups/dev"
RETENTION_DAYS=7

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

# Timestamp for backup file
TIMESTAMP=$(date +%Y-%m-%d_%H-%M-%S)
BACKUP_FILE="dev.db.${TIMESTAMP}.bak"
BACKUP_PATH="$BACKUP_DIR/$BACKUP_FILE"

echo "🔄 Starting database backup..."
echo "  Source: $DB_FILE"
echo "  Destination: $BACKUP_PATH"

# Check if source database exists
if [ ! -f "$DB_FILE" ]; then
    echo -e "${RED}✗ Error: Database file not found at $DB_FILE${NC}"
    exit 1
fi

# Create backup
if cp "$DB_FILE" "$BACKUP_PATH"; then
    echo -e "${GREEN}✓ Backup created successfully${NC}"
    
    # Get file size
    SIZE=$(du -h "$BACKUP_PATH" | cut -f1)
    echo "  Size: $SIZE"
    
    # Create/update "latest" symlink
    ln -sf "$BACKUP_FILE" "$BACKUP_DIR/dev.db.latest.bak"
    echo -e "${GREEN}✓ Updated latest backup symlink${NC}"
    
    # Verify backup integrity
    if sqlite3 "$BACKUP_PATH" "PRAGMA integrity_check;" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Backup integrity verified${NC}"
    else
        echo -e "${YELLOW}⚠ Warning: Backup integrity check failed${NC}"
    fi
    
    # Clean up old backups (keep last N days)
    echo "🧹 Cleaning up old backups (keeping last $RETENTION_DAYS days)..."
    CUTOFF_DATE=$(date -d "$RETENTION_DAYS days ago" +%Y-%m-%d)
    find "$BACKUP_DIR" -maxdepth 1 -name "dev.db.*.bak" -type f ! -newer "$BACKUP_DIR/dev.db.latest.bak" | while read -r old_backup; do
        if [[ $(basename "$old_backup") < "dev.db.${CUTOFF_DATE}"* ]]; then
            rm -f "$old_backup"
            echo "  Removed: $(basename "$old_backup")"
        fi
    done
    
    # Summary
    BACKUP_COUNT=$(find "$BACKUP_DIR" -maxdepth 1 -name "dev.db.*.bak" -type f | wc -l)
    echo -e "${GREEN}✓ Backup complete. Total backups: $BACKUP_COUNT${NC}"
    
else
    echo -e "${RED}✗ Error: Failed to create backup${NC}"
    exit 1
fi
