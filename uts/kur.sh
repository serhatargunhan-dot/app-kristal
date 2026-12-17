#!/bin/bash
# Kristal ÜTS aracı kurulumu (Ubuntu). Kullanım (root olarak):
#   curl -fsSL https://app.kristaldisdeposu.com/uts/kur.sh | bash
set -e
if [ "$(id -u)" != "0" ]; then echo "Bu komutu root olarak çalıştırın."; exit 1; fi
echo "== Kristal ÜTS aracı kuruluyor =="
export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a
apt-get update -qq >/dev/null && apt-get install -y -qq python3 openssl curl ufw >/dev/null
mkdir -p /etc/kristal-uts /opt/kristal-uts
chmod 700 /etc/kristal-uts
curl -fsSL https://app.kristaldisdeposu.com/uts/araci.py -o /opt/kristal-uts/araci.py

TOKEN=""
for deneme in 1 2 3; do
  # önceden basılmış tuşları temizle
  while read -r -t 0.2 -n 10000 _ </dev/tty; do :; done
  echo
  echo "ÜTS sistem token'ını yapıştırıp Enter'a basın (ekranda görünmez):"
  read -rs TOKEN </dev/tty || true
  TOKEN="$(printf '%s' "$TOKEN" | tr -d '[:space:]')"
  if [ -n "$TOKEN" ]; then echo "Token alındı (${#TOKEN} karakter)."; break; fi
  echo "Token boş geldi, tekrar deneyin."
done
if [ -z "$TOKEN" ]; then echo "Token alınamadı, kurulum durdu."; exit 1; fi
ANAHTAR="$(openssl rand -hex 32)"
KUTS_TOKEN="$TOKEN" KUTS_ANAHTAR="$ANAHTAR" python3 - <<'PY'
import json, os
json.dump({"uts_token": os.environ["KUTS_TOKEN"], "anahtar": os.environ["KUTS_ANAHTAR"]}, open("/etc/kristal-uts/ayar.json", "w"))
PY
openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj "/CN=kristal-uts" \
  -keyout /etc/kristal-uts/anahtar.pem -out /etc/kristal-uts/sertifika.pem >/dev/null 2>&1
chmod 600 /etc/kristal-uts/*

cat >/etc/systemd/system/kristal-uts.service <<'EOF'
[Unit]
Description=Kristal UTS araci
After=network-online.target
[Service]
ExecStart=/usr/bin/python3 /opt/kristal-uts/araci.py
Restart=always
RestartSec=3
[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now kristal-uts >/dev/null 2>&1
ufw allow 22/tcp >/dev/null; ufw allow 8443/tcp >/dev/null; ufw --force enable >/dev/null
sleep 2
if curl -sk https://127.0.0.1:8443/saglik | grep -q ok; then DURUM="ÇALIŞIYOR"; else DURUM="HATA - bu ekranın fotoğrafını Claude'a gönderin"; fi

echo
echo "=================================================================="
echo " Kurulum bitti. Araç durumu: $DURUM"
echo " Supabase > Edge Functions > Secrets bölümüne şu iki gizli değeri ekleyin:"
echo
echo " 1) Name: UTS_ARACI_ANAHTAR"
echo "    Value: $ANAHTAR"
echo
echo " 2) Name: UTS_ARACI_SERTIFIKA"
echo "    Value: (aşağıdaki BEGIN satırından END satırına kadar hepsi)"
cat /etc/kristal-uts/sertifika.pem
echo "=================================================================="
