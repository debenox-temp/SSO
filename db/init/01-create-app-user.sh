#!/bin/sh
# Runs once, on first database initialization (empty data directory), as the
# Postgres superuser. Creates the least-privilege application role used by the
# Mosaic API and grants it only what it needs — never superuser.
set -eu

app_user="${SSO_LAUNCHER_DB_USER:-sso_launcher_user}"
app_password="${SSO_LAUNCHER_DB_PASSWORD:?SSO_LAUNCHER_DB_PASSWORD is required}"
db_name="${POSTGRES_DB:-sso_launcher}"

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$db_name" <<-EOSQL
	DO \$\$
	BEGIN
		IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = '${app_user}') THEN
			CREATE ROLE "${app_user}" LOGIN PASSWORD '${app_password}';
		ELSE
			ALTER ROLE "${app_user}" WITH LOGIN PASSWORD '${app_password}';
		END IF;
	END
	\$\$;
	GRANT CONNECT ON DATABASE "${db_name}" TO "${app_user}";
	GRANT USAGE, CREATE ON SCHEMA public TO "${app_user}";
	ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO "${app_user}";
	ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO "${app_user}";
EOSQL
