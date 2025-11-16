# Database Backup Strategy

## Overview

This document outlines the backup and recovery strategy for the AI Accounting System database across development, staging, and production environments.

---

## 1. Development Environment (SQLite)

### Backup Approach
**Strategy:** File-based backup with version control integration

### Backup Frequency
- **Manual backups:** Before major schema changes or data migrations
- **Automated backups:** Daily (optional, via cron or CI/CD)
- **Post-seed backups:** After running `seed_data.py`

### Backup Location
```
backups/
├── dev/
│   ├── dev.db.2025-11-16_14-30-00.bak
│   ├── dev.db.2025-11-17_14-30-00.bak
│   └── dev.db.latest.bak
├── staging/
└── prod/
```

### Retention Policy
- **Development:** Keep last 7 daily backups + on-demand backups
- **Manual cleanup:** Run `scripts/cleanup_old_backups.sh` periodically

### Backup Procedure

#### Manual Backup
```bash
# Create backup with timestamp
cp backend/dev.db "backups/dev/dev.db.$(date +%Y-%m-%d_%H-%M-%S).bak"

# Keep "latest" symlink
ln -sf dev.db.$(date +%Y-%m-%d_%H-%M-%S).bak backups/dev/dev.db.latest.bak
```

#### Automated Backup (Cron)
```bash
# Add to crontab (runs daily at 2 AM)
0 2 * * * /workspaces/AiAccountingSoftware/scripts/backup_dev_db.sh
```

### Restore Procedure
```bash
# List available backups
ls -lh backups/dev/

# Restore from latest backup
cp backups/dev/dev.db.latest.bak backend/dev.db

# Restore from specific timestamp
cp backups/dev/dev.db.2025-11-16_14-30-00.bak backend/dev.db

# Verify restoration
cd backend && python -m pytest tests/ -v
```

### Verification
```bash
# Check database integrity after restore
sqlite3 backend/dev.db "PRAGMA integrity_check;"

# Verify key tables exist
sqlite3 backend/dev.db "SELECT COUNT(*) FROM accounts;"
```

---

## 2. Staging Environment (PostgreSQL)

### Backup Approach
**Strategy:** WAL (Write-Ahead Logging) archiving + pg_dump

### Backup Frequency
- **Full backups:** Daily at 1 AM UTC
- **WAL archiving:** Continuous (every ~16 MB of logs)
- **Point-in-time recovery window:** 7 days

### Backup Locations
```
s3://backups/staging/
├── full_backups/
│   ├── staging_full_2025-11-16_01-00-00.sql.gz
│   └── staging_full_2025-11-17_01-00-00.sql.gz
├── wal_archives/
│   ├── 000000010000000000000001
│   ├── 000000010000000000000002
│   └── ...
└── metadata.json
```

### Retention Policy
- **Full backups:** Keep last 14 daily backups
- **WAL archives:** Keep 7 days of logs
- **Archive cost:** ~5-10 GB per week

### Backup Procedure

#### Full Backup Script
```bash
#!/bin/bash
# scripts/backup_staging_db.sh

BACKUP_DIR="s3://backups/staging/full_backups"
TIMESTAMP=$(date +%Y-%m-%d_%H-%M-%S)
BACKUP_FILE="staging_full_${TIMESTAMP}.sql.gz"

# Create full backup
pg_dump \
  --host=$STAGING_DB_HOST \
  --username=$STAGING_DB_USER \
  --password=$STAGING_DB_PASSWORD \
  --compress=9 \
  --verbose \
  $STAGING_DB_NAME > "$BACKUP_DIR/$BACKUP_FILE"

# Upload to S3 and verify
aws s3 cp "$BACKUP_DIR/$BACKUP_FILE" "s3://backups/staging/full_backups/"

# Record metadata
echo "{
  \"timestamp\": \"$TIMESTAMP\",
  \"file\": \"$BACKUP_FILE\",
  \"size\": \"$(du -h "$BACKUP_DIR/$BACKUP_FILE" | cut -f1)\"
}" >> "s3://backups/staging/metadata.json"
```

#### WAL Archiving Configuration
```ini
# postgresql.conf
archive_mode = on
archive_command = 'aws s3 cp %p s3://backups/staging/wal_archives/%f'
archive_timeout = 300  # archive every 5 minutes

# Enable point-in-time recovery
recovery_target_timeline = 'latest'
```

### Restore Procedure

#### Point-in-Time Recovery (Staging)
```bash
# 1. Stop the application
kubectl scale deployment staging-api --replicas=0

# 2. Restore full backup to new instance
createdb staging_restore
pg_restore \
  --host=new_staging_db \
  --username=postgres \
  --create \
  backups/staging/full_backups/staging_full_2025-11-16_01-00-00.sql.gz

# 3. Replay WAL archives to point in time
# (PostgreSQL handles this automatically during recovery)

# 4. Switch traffic to recovered database
# Update connection strings in deployment

# 5. Verify data integrity
psql -c "SELECT COUNT(*) FROM accounts;"
psql -c "SELECT COUNT(*) FROM transactions;"

# 6. Restart application
kubectl scale deployment staging-api --replicas=3
```

### Verification
```bash
# Test restore on dry-run instance
pg_restore --list backups/staging/full_backups/staging_full_2025-11-16_01-00-00.sql.gz | head -20

# Monitor backup size and growth
aws s3 ls s3://backups/staging/full_backups/ --recursive --summarize

# Verify last backup timestamp
aws s3api head-object \
  --bucket backups \
  --key staging/full_backups/staging_full_2025-11-17_01-00-00.sql.gz
```

---

## 3. Production Environment (PostgreSQL + pgvector)

### Backup Approach
**Strategy:** Continuous streaming replication + automated pg_dump backups + vector DB backups

### Backup Frequency
- **Full backups:** Every 6 hours (4 per day)
- **WAL streaming:** Continuous replication to standby
- **Incremental backups:** Hourly using pgBackRest
- **Vector DB backups:** Daily snapshots with 30-day retention

### Backup Locations (Multi-region)
```
s3://backups-us-east-1/prod/
s3://backups-eu-west-1/prod/  # Geo-redundant copy

gs://vector-backups-prod/
├── daily/
│   ├── qdrant_2025-11-16.snapshot
│   └── qdrant_2025-11-17.snapshot
└── archived/  # Retained for 30 days
```

### Redundancy & High Availability

#### PostgreSQL Replication
- **Primary:** Production database in us-east-1
- **Standby 1:** Streaming replica in us-east-1 (different AZ)
- **Standby 2:** Streaming replica in eu-west-1 (geo-distributed)
- **RTO (Recovery Time Objective):** < 5 minutes (automatic failover)
- **RPO (Recovery Point Objective):** < 1 minute (continuous replication)

#### Architecture
```
┌─────────────────────────────────────────────────────┐
│ Production Primary (us-east-1)                       │
│ - Accepts reads/writes                              │
│ - Streams WAL to standbys                           │
│ - Backs up to S3 every 6 hours                      │
└──────────────┬──────────────────────────────────────┘
               │ Streaming Replication (async)
        ┌──────┴───────┬──────────────┐
        │              │              │
    Standby 1      Standby 2      S3 Backup
 (us-east-1-2)   (eu-west-1)     (geo-redundant)
    (sync)        (async)
```

### Retention Policy
- **Full backups:** Keep 30 days (backup every 6 hours = 120 backups)
- **WAL archives:** Keep 7 days
- **Vector DB snapshots:** Keep 30 days (daily = 30 backups)
- **Archive storage:** Move backups older than 90 days to Glacier

### Backup Procedure

#### pgBackRest Configuration
```ini
# /etc/pgbackrest/pgbackrest.conf
[prod]
pg1-path=/var/lib/postgresql/16/main
pg1-port=5432
pg1-user=postgres

# S3 repository (primary)
repo1-type=s3
repo1-s3-bucket=backups-us-east-1
repo1-s3-endpoint=s3.us-east-1.amazonaws.com
repo1-retention-full=30
repo1-retention-diff=7

# S3 repository (geo-redundant)
repo2-type=s3
repo2-s3-bucket=backups-eu-west-1
repo2-s3-endpoint=s3.eu-west-1.amazonaws.com
repo2-retention-full=30

# WAL archiving
archive-async=y
archive-queue-max=128MiB
```

#### Full Backup Command
```bash
#!/bin/bash
# scripts/backup_prod_db.sh

pgbackrest backup \
  --stanza=prod \
  --type=full \
  --log-level-console=info \
  --log-level-file=debug

# Trigger geo-replication to eu-west-1
pgbackrest repo-copy \
  --stanza=prod \
  --repo=1 \
  --repo-copy=2
```

#### Vector DB Backup (Qdrant)
```bash
#!/bin/bash
# scripts/backup_vector_db.sh

TIMESTAMP=$(date +%Y-%m-%d)
SNAPSHOT_FILE="qdrant_${TIMESTAMP}.snapshot"

# Create snapshot via Qdrant API
curl -X POST \
  "http://localhost:6333/snapshots" \
  -H "Content-Type: application/json"

# Wait for snapshot to complete
sleep 30

# Upload to S3
aws s3 cp "/var/lib/qdrant/snapshots/$SNAPSHOT_FILE" \
  "s3://vector-backups-prod/daily/$SNAPSHOT_FILE"

# Maintain 30-day retention
aws s3 rm "s3://vector-backups-prod/daily/" \
  --recursive \
  --exclude "*" \
  --include "qdrant_*.snapshot" \
  --older-than 30
```

### Restore Procedure

#### Failover to Standby
```bash
# 1. Promote standby to primary (automatic via cloud infrastructure)
pg_ctl promote

# 2. Verify promotion successful
psql -c "SELECT pg_is_in_recovery();"  # Should return 'f' (false)

# 3. Update application connection strings to new primary
kubectl set env deployment/api \
  DB_HOST=standby-1-new-primary.prod.internal

# 4. Monitor replication lag on other standbys
psql -c "SELECT slot_name, active FROM pg_replication_slots;"

# 5. Rebuild failed primary as new standby
pg_basebackup -h new-primary -D /var/lib/postgresql/16/main
```

#### Full Point-in-Time Recovery
```bash
# 1. Identify recovery target time
RECOVERY_TIME="2025-11-17 14:30:00 UTC"

# 2. Create new recovery instance
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier prod-recovery \
  --db-snapshot-identifier prod-backup-2025-11-17

# 3. Restore to point in time
aws rds restore-db-instance-to-point-in-time \
  --source-db-instance-identifier prod-primary \
  --target-db-instance-identifier prod-recovery \
  --restore-time "$RECOVERY_TIME" \
  --use-latest-restorable-time

# 4. Verify data
psql -h prod-recovery.prod.internal -c "SELECT COUNT(*) FROM transactions;"

# 5. Promote to production (after validation)
# Update connection strings and test thoroughly before switching
```

#### Vector DB Restore
```bash
# 1. Download snapshot from S3
aws s3 cp "s3://vector-backups-prod/daily/qdrant_2025-11-17.snapshot" \
  /tmp/qdrant_restore.snapshot

# 2. Stop Qdrant service
systemctl stop qdrant

# 3. Restore from snapshot
curl -X PUT "http://localhost:6333/snapshots/qdrant_2025-11-17.snapshot/recover"

# 4. Restart Qdrant and verify
systemctl start qdrant
curl "http://localhost:6333/health"  # Should return 200 OK
```

### Verification & Monitoring

#### Backup Verification Dashboard
```bash
#!/bin/bash
# scripts/verify_backups.sh

echo "=== PostgreSQL Backups ==="
pgbackrest info --stanza=prod

echo "\n=== S3 Backup Summary ==="
aws s3 ls s3://backups-us-east-1/prod/ --recursive --summarize

echo "\n=== Latest Backup Age ==="
LATEST=$(aws s3api list-objects-v2 \
  --bucket backups-us-east-1 \
  --prefix prod/ \
  --query 'Contents | sort_by(@, &LastModified) | [-1]' \
  --output json)
echo "$LATEST" | jq '.Key, .LastModified, .Size'

echo "\n=== Replication Lag ==="
psql -c "SELECT client_addr, state, write_lag FROM pg_stat_replication;"

echo "\n=== Vector DB Backup Count ==="
aws s3 ls s3://vector-backups-prod/daily/ --recursive | wc -l
```

#### CloudWatch Metrics & Alarms
```json
{
  "AlarmName": "PostgreSQL-Backup-Failed",
  "MetricName": "pgBackrestBackupStatus",
  "Threshold": 1,
  "ComparisonOperator": "GreaterThanOrEqualToThreshold",
  "AlarmActions": ["arn:aws:sns:us-east-1:123456789:backup-alerts"]
}
```

---

## 4. Disaster Recovery Plan

### RTO/RPO Targets

| Scenario | RTO | RPO | Strategy |
|----------|-----|-----|----------|
| Single row corruption | 1 hour | < 1 min | Point-in-time recovery from standby |
| Database crash | 5 minutes | < 1 min | Failover to streaming replica |
| Data center failure | 15 minutes | < 5 min | Promote standby in secondary region |
| Complete data loss | 1 hour | < 6 hours | Restore from full backup + WAL replay |
| Vector DB loss | 30 minutes | 1 day | Restore from daily snapshot, reindex |

### Testing Schedule

- **Monthly:** Test restore on staging environment
- **Quarterly:** Simulate regional failover
- **Annually:** Complete disaster recovery drill (all systems)

### Runbook Locations

- **Development restore:** `scripts/restore_dev_db.sh`
- **Staging restore:** `scripts/restore_staging_db.sh`
- **Production failover:** `scripts/promote_standby.sh`
- **Production recovery:** `scripts/pitr_restore.sh`

---

## 5. Implementation Roadmap

### Phase 1 (Immediate - Dev/Staging)
- [x] SQLite manual backup procedure for development
- [ ] Automated daily backup script for SQLite
- [ ] PostgreSQL replication setup for staging
- [ ] pg_dump backups for staging (daily)

### Phase 2 (Weeks 2-4 - Production Prep)
- [ ] Set up S3 buckets with versioning and lifecycle policies
- [ ] Configure pgBackRest for production PostgreSQL
- [ ] Implement streaming replication to standby
- [ ] Set up CloudWatch monitoring and alerts

### Phase 3 (Weeks 4-6 - Production)
- [ ] Geo-distributed standby in secondary region
- [ ] Automated vector DB snapshots
- [ ] Cross-region backup replication
- [ ] Disaster recovery testing suite

### Phase 4 (Ongoing)
- [ ] Monthly restore testing
- [ ] Quarterly failover drills
- [ ] Annual full disaster recovery simulation
- [ ] Documentation updates

---

## 6. Cost Estimation

### Development (SQLite)
- Storage: ~100 MB per backup × 7 = ~700 MB = **$0.01/month**
- Compute: Manual (no cost)

### Staging (PostgreSQL)
- S3 storage: ~5 GB × 14 backups = ~70 GB = **$1.50/month**
- WAL archiving: ~150 GB/month = **$3/month**
- Total: **~$5/month**

### Production (PostgreSQL + pgvector + HA)
- S3 storage (primary): ~5 GB × 120 backups = ~600 GB = **$13/month**
- S3 storage (geo-redundant): ~600 GB = **$13/month**
- Glacier archival: ~300 GB/month = **$3/month**
- Vector DB snapshots: ~50 GB × 30 = ~1.5 TB = **$30/month**
- RDS multi-AZ enhanced monitoring: **$10/month**
- **Total: ~$70/month**

---

## 7. References

- PostgreSQL Backup & Restore: https://www.postgresql.org/docs/current/backup.html
- pgBackRest Documentation: https://pgbackrest.org/
- AWS RDS Backups: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_BackupRestore.html
- Qdrant Backup Guide: https://qdrant.tech/documentation/concepts/backup/
- SQLite Backup: https://www.sqlite.org/backup.html

---

**Last Updated:** November 16, 2025  
**Next Review:** December 1, 2025 (after Phase 1 completion)
