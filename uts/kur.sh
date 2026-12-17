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

ESKI_ANAHTAR=""
if [ -s /etc/kristal-uts/ayar.json ]; then
  ESKI_ANAHTAR="$(python3 -c 'import json;print(json.load(open("/etc/kristal-uts/ayar.json")).get("anahtar",""))' 2>/dev/null || true)"
fi
if [ -n "$ESKI_ANAHTAR" ]; then
  echo "Önceki kurulumdaki token ve anahtar kullanılıyor (token tekrar sorulmayacak)."
  ANAHTAR="$ESKI_ANAHTAR"
else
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
fi

# Sertifikalar: küçük bir kök (CA) + sunucu IP'sini içeren sunucu sertifikası
IP="$(hostname -I | awk '{print $1}')"
D=/etc/kristal-uts
openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj "/CN=Kristal UTS Kok" \
  -addext "basicConstraints=critical,CA:TRUE" -addext "keyUsage=critical,keyCertSign,cRLSign" \
  -keyout $D/kok-anahtar.pem -out $D/kok.pem >/dev/null 2>&1
openssl req -newkey rsa:2048 -nodes -subj "/CN=$IP" -keyout $D/anahtar.pem -out $D/istek.csr >/dev/null 2>&1
printf 'basicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature,keyEncipherment\nextendedKeyUsage=serverAuth\nsubjectAltName=IP:%s,IP:127.0.0.1,DNS:kristal-uts\n' "$IP" > $D/uzanti.cnf
openssl x509 -req -in $D/istek.csr -CA $D/kok.pem -CAkey $D/kok-anahtar.pem -CAcreateserial \
  -days 3650 -sha256 -extfile $D/uzanti.cnf -out $D/sertifika.pem >/dev/null 2>&1
rm -f $D/istek.csr $D/uzanti.cnf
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
systemctl enable kristal-uts >/dev/null 2>&1; systemctl restart kristal-uts
ufw allow 22/tcp >/dev/null; ufw allow 8443/tcp >/dev/null; ufw --force enable >/dev/null
sleep 2
if curl -s --cacert /etc/kristal-uts/kok.pem https://127.0.0.1:8443/saglik | grep -q ok; then DURUM="ÇALIŞIYOR"; else DURUM="HATA - bu ekranın fotoğrafını Claude'a gönderin"; fi

echo
echo "=================================================================="
echo " Kurulum bitti. Araç durumu: $DURUM"
echo " Supabase > Edge Functions > Secrets bölümüne şu iki gizli değeri ekleyin:"
echo
if [ -n "$ESKI_ANAHTAR" ]; then
echo " 1) UTS_ARACI_ANAHTAR: DEĞİŞMEDİ, Supabase'deki kalsın."
else
echo " 1) Name: UTS_ARACI_ANAHTAR"
echo "    Value: $ANAHTAR"
fi
echo
echo " 2) Name: UTS_ARACI_SERTIFIKA"
echo "    Value: (aşağıdaki BEGIN satırından END satırına kadar hepsi)"
cat /etc/kristal-uts/kok.pem
echo "=================================================================="
