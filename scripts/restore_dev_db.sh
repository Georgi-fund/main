#!/bin/bash
# scripts/restore_dev_db.sh
# Restore SQLite database from backup
# Usage: ./restore_dev_db.sh [backup_file]
# Examples:
#   ./restore_dev_db.sh                                    # Restore from latest
#   ./restore_dev_db.sh dev.db.2025-11-16_14-30-00.bak    # Restore from specific backup

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
DB_FILE="$PROJECT_ROOT/backend/dev.db"
BACKUP_DIR="$PROJECT_ROOT/backups/dev"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Determine which backup to restore
if [ -z "$1" ]; then
    # Use latest backup
    BACKUP_FILE="$BACKUP_DIR/dev.db.latest.bak"
else
    # Use specified backup
    BACKUP_FILE="$BACKUP_DIR/$1"
fi

echo "🔄 Database Restore Utility"
echo ""

# Verify backup exists
if [ ! -f "$BACKUP_FILE" ]; then
    echo -e "${RED}✗ Error: Backup file not found: $BACKUP_FILE${NC}"
    echo ""
    echo -e "${BLUE}Available backups:${NC}"
    ls -lh "$BACKUP_DIR"/dev.db.*.bak 2>/dev/null || echo "  (No backups found)"
    exit 1
fi

# Show current database info
if [ -f "$DB_FILE" ]; then
    CURRENT_SIZE=$(du -h "$DB_FILE" | cut -f1)
    CURRENT_MTIME=$(stat -c %y "$DB_FILE" | cut -d' ' -f1,2)
    echo -e "${YELLOW}Current database:${NC}"
    echo "  File: $DB_FILE"
    echo "  Size: $CURRENT_SIZE"
    echo "  Modified: $CURRENT_MTIME"
else
    echo -e "${YELLOW}Current database: (does not exist)${NC}"
fi

echo ""
BACKUP_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
BACKUP_MTIME=$(stat -c %y "$BACKUP_FILE" | cut -d' ' -f1,2)
echo -e "${BLUE}Backup to restore:${NC}"
echo "  File: $(basename "$BACKUP_FILE")"
echo "  Size: $BACKUP_SIZE"
echo "  Modified: $BACKUP_MTIME"

echo ""
echo -e "${YELLOW}⚠ WARNING: This will overwrite the current database!${NC}"
read -p "Continue with restore? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo "Restore cancelled."
    exit 0
fi

# Create backup of current database before restoring
if [ -f "$DB_FILE" ]; then
    SAFETY_BACKUP="$DB_FILE.pre-restore.bak"
    cp "$DB_FILE" "$SAFETY_BACKUP"
    echo -e "${GREEN}✓ Created safety backup: $(basename "$SAFETY_BACKUP")${NC}"
fi

# Restore database
echo "📥 Restoring database..."
if cp "$BACKUP_FILE" "$DB_FILE"; then
    echo -e "${GREEN}✓ Database restored successfully${NC}"
    
    # Verify restored database
    echo "🔍 Verifying restored database..."
    if sqlite3 "$DB_FILE" "PRAGMA integrity_check;" | grep -q "^ok$"; then
        echo -e "${GREEN}✓ Database integrity verified${NC}"
        
        # Show database stats
        ACCOUNT_COUNT=$(sqlite3 "$DB_FILE" "SELECT COUNT(*) FROM accounts;" 2>/dev/null || echo "0")
        TXN_COUNT=$(sqlite3 "$DB_FILE" "SELECT COUNT(*) FROM transactions;" 2>/dev/null || echo "0")
        ENTRY_COUNT=$(sqlite3 "$DB_FILE" "SELECT COUNT(*) FROM journal_entries;" 2>/dev/null || echo "0")
        
        echo ""
        echo -e "${GREEN}✓ Restore complete!${NC}"
        echo ""
        echo "Database contents:"
        echo "  Accounts: $ACCOUNT_COUNT"
        echo "  Transactions: $TXN_COUNT"
        echo "  Journal Entries: $ENTRY_COUNT"
        echo ""
        echo "Note: If running development server, you may need to restart it to see changes."
    else
        echo -e "${RED}✗ Database integrity check failed!${NC}"
        echo "Restoring safety backup..."
        if [ -f "$SAFETY_BACKUP" ]; then
            cp "$SAFETY_BACKUP" "$DB_FILE"
            echo -e "${GREEN}✓ Safety backup restored${NC}"
        fi
        exit 1
    fi
else
    echo -e "${RED}✗ Error: Failed to restore database${NC}"
    exit 1
fi
