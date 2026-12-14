#!/usr/bin/env bash
# Isolated UI regression test. All paths refer to the disposable test instance.
set -euo pipefail
cd "$(dirname "$0")/../.."
: "${GRAFANA_HOME:?Set GRAFANA_HOME to an extracted Grafana 13.4.0 installation}"
home="$(cd "$GRAFANA_HOME" && pwd)"
test -x "$home/bin/grafana"
test -x dist/datasource/gpx_zabbix-datasource_linux_amd64
export PORT="${PORT:-18344}"
export GRAFANA_URL="http://127.0.0.1:$PORT"
export NO_PROXY=127.0.0.1,localhost no_proxy=127.0.0.1,localhost
export GRAFANA_ADMIN_PASSWORD="$(openssl rand -hex 20)"
export GRAFANA_ADMIN_USER=admin
dir="$(mktemp -d)"
mkdir -p "$dir/plugins" "$dir/prov/"{plugins,alerting,access-control}
cp -R dist "$dir/plugins/alexanderzobnin-zabbix-app"
cp -R tests/flex/provisioning/. "$dir/prov/"
export FLEX_DASHBOARDS="$PWD/tests/flex/dashboards"
export GF_PATHS_DATA="$dir/data" GF_PATHS_PLUGINS="$dir/plugins" GF_PATHS_PROVISIONING="$dir/prov" GF_PATHS_LOGS="$dir/logs"
export GF_SERVER_HTTP_ADDR=127.0.0.1 GF_SERVER_HTTP_PORT="$PORT" GF_SECURITY_ADMIN_PASSWORD="$GRAFANA_ADMIN_PASSWORD"
export GF_PLUGINS_PREINSTALL_DISABLED=true GF_ANALYTICS_REPORTING_ENABLED=false GF_ANALYTICS_CHECK_FOR_UPDATES=false GF_ANALYTICS_CHECK_FOR_PLUGIN_UPDATES=false
export GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS=alexanderzobnin-zabbix-app,alexanderzobnin-zabbix-datasource,alexanderzobnin-zabbix-triggers-panel
export GF_PLUGINS_PUBLIC_KEY_RETRIEVAL_DISABLED=true
"$home/bin/grafana" server --homepath "$home" >"$dir/grafana.log" 2>&1 &
pid=$!
cleanup() {
  kill "$pid" 2>/dev/null || true
  wait "$pid" || true
  rm -rf -- "$dir"
}
trap cleanup EXIT
for i in {1..90}; do
  if ! kill -0 "$pid" 2>/dev/null; then tail -15 "$dir/grafana.log"; exit 1; fi
  if curl -fs "$GRAFANA_URL/api/health"; then break; fi
  sleep 0.4
done
curl -fsS -u "admin:$GRAFANA_ADMIN_PASSWORD" "$GRAFANA_URL/api/dashboards/uid/flex-auto" -o /dev/null
node_modules/.bin/playwright test --config=lab.config.ts --workers=1 --reporter=list
