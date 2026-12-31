#!/bin/sh
# Substitute the Keycloak + API origins into the CSP at container start (no secret values involved).
set -eu
connect_sources="${MOSAIC_CSP_CONNECT_SRC:-}"
keycloak_origin=""
if [ -n "${MOSAIC_KEYCLOAK_URL:-}" ]; then
  keycloak_origin="$(printf '%s' "$MOSAIC_KEYCLOAK_URL" | sed -E 's#(https?://[^/]+).*#\1#')"
  connect_sources="${connect_sources} ${keycloak_origin}"
fi
connect_sources="$(printf '%s' "$connect_sources" | sed -E 's/^ +//; s/ +$//')"
sed -i "s#__CONNECT_SRC__#${connect_sources}#g; s#__KEYCLOAK_ORIGIN__#${keycloak_origin}#g" /etc/nginx/security-headers.conf
