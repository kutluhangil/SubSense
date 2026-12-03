#!/bin/zsh
# Web uygulamasını derler, sınar ve macmini-server'da Cloudflare Tunnel arkasında çalıştırır:
# subsense -> https://subsense.kutluhangil.dev. Port açmaz. Commit/push yapmaz.
#   apps/web/scripts/deploy.sh
# Tünel anahtarı deploy/tunnel.env'de (git dışı; sunucu-yayin skill'i, 2. adım).
set -euo pipefail
root=${0:A:h:h}
host=subsense.kutluhangil.dev
[[ -f $root/deploy/tunnel.env ]] || { echo "deploy/tunnel.env yok (sunucu-yayin skill'i, 2. adım)" >&2; exit 1; }

cd "$root"
npm ci --silent
npm test
npm run build

echo "→ macmini-server: imaj derleniyor ve başlatılıyor"
docker --context macmini compose -f deploy/compose.yaml up -d --build

echo "→ https://$host/health"
for i in {1..20}; do
  if curl -fsS --max-time 5 "https://$host/health" >/dev/null 2>&1; then
    echo "yayında: https://$host"
    exit 0
  fi
  sleep 3
done
echo "sağlık denetimi geçmedi; günlük: docker --context macmini logs subsense-cloudflared-1 | tail" >&2
exit 1
