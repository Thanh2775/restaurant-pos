# Database Documentation

## Source of Truth

The actual database structure is defined by the project's migration files
and database configuration.

## Before Changing the Database

1. Locate the V1 initialization schema.
2. Inspect all later migrations affecting the target tables.
3. Inspect the corresponding EF Core entities and configurations.
4. Check foreign keys, indexes, constraints, and relationships.
5. Verify whether the change requires a new migration.

## Scope Rules

- Read only migrations related to the requested tables or features.
- Do not read every SQL file for unrelated tasks.
- Do not assume the current database schema is identical to V1.
- Do not modify historical migrations unless explicitly requested.
- Prefer adding a new migration for schema changes.