# Backup and isolated restore runbook — review draft

**2 December 2026.** This runbook is for a future approved environment. The project's current proof uses a loopback PostgreSQL 16 test cluster and same-drive evidence only; it is not disaster recovery. No production database, volume, service or backup target has been selected or modified.

## Inventory and consistency boundary

Before a backup, record the exact PostgreSQL instance/database, schema migration IDs, public and private media roots, storage backend, release commit, object counts, operator, destination and recovery objectives. Resolve every path to an absolute target and exclude browser/CDP/profile paths and project QA profiles from inventory and copying. Keep secrets out of the manifest. Never copy a live PostgreSQL data directory, WAL or SHM files as ordinary files.

Coordinate database and media at one known application state. Pause public inquiry/admin writes through an approved maintenance mechanism or use a provider-supported snapshot/versioning barrier that can prove the database's media keys refer to retained objects. Published media are immutable, but new inquiry attachments can otherwise race a separate file copy. Do not stop or change a production service without exact-target owner confirmation.

## Create and verify a recovery set

1. Select a **new, empty, uniquely named** backup directory in approved protected storage. Confirm its ACLs and that it is outside public web roots and all browser exclusions. Record the PostgreSQL client/server versions. Use `pg_dump -Fc --no-owner --no-acl --dbname <exact connection supplied securely> --file <new exact archive path>`; do not put the connection string or password in a report or shell history. Keep the command's output and exit status as evidence.
2. Compute SHA-256 for the completed archive, then inspect its table of contents with `pg_restore -l <exact archive>`. A readable archive and matching hash are necessary but do not prove recovery.
3. Copy the exact reviewed public and private media objects with their relative storage keys to distinct protected backup roots. Use an application or storage-aware copy that preserves permissions and metadata. No mirror-with-deletion or broad wildcard operation is permitted. Hash each source and destination object and record key, size and digest in a manifest without private content. Investigate every missing or changed object.
4. Put a verified encrypted copy of the archive, media and manifest in a **different failure domain**. Verify its digest and access controls there. A second folder on `C:` is only local recovery evidence. Keep prior recovery sets until retention and retirement are separately approved.

## Restore test to newly named isolated targets

1. Obtain the exact target database name, instance and media paths. Ensure they do not exist; verify they cannot resolve to production or an earlier retained recovery target. Obtain owner confirmation for a production-state restoration or service change. Never use `--clean`, `--if-exists`, `DROP DATABASE`, destructive reset, or restore over an existing target.
2. Create the newly named empty database with the intended encoding and extensions. Run `pg_restore --exit-on-error --no-owner --no-acl --dbname <new isolated database> <verified archive>`. Capture exit status and diagnostics. Keep the source database unchanged.
3. Compare migration IDs and row counts for `_prisma_migrations`, `ProjectInquiry`, `ProjectRevision` and `MediaAsset` with the backup manifest. Run database integrity and foreign-key checks appropriate to the provider. Restore media into two **new** isolated roots, compare every expected SHA-256 and count, and verify referenced storage keys resolve to the right public/private root. Do not expose private objects via the web static root.
4. Point an isolated API and SSR build at the restored database/media only. Check `/health/ready`, both localized published reads, a published image/PDF, an authenticated private-media read and anonymous denial, admin session behavior, and one fresh test inquiry only if the isolated target is designated for writes. Record the exact release and target. Shut down the isolated services cleanly and retain the evidence.

## Recovery decision

Recovery to a live environment is a separate, exact-target, owner-approved operation. First identify the incident, last good consistent recovery set, expected data loss, current writes and dependencies. Restore to a new target and verify there; then plan the dependency switch, observe, and seek separate approval before retiring the old target. A failed restore or checksum mismatch is a stop condition. Preserve the original and the failed attempt for investigation.

## Local evidence available now

`evidence/phase-5-recheck-backup-2026-12-02.dump` has SHA-256 `E1DF8B71F5DA4C0E9448830764D3866D03329B828E2E27717D33FA8E82AB2B9D`; Phase 7 reverified the digest and `pg_restore -l`. The Phase 5 recheck previously restored it to newly named `moaz_phase5_recheck_restore`, with 18 inquiries, 23 project revisions, 15 media rows and four migrations, and compared 28 restored test-media hashes. `TEST_REPORT.md` records those conditions. Phase 7 did not overwrite or retire that database, backup or media.
