#!/bin/bash
# Kristal ÜTS aracını günceller (yalnızca program dosyası; token, anahtar ve sertifikalar değişmez).
set -e
if [ "$(id -u)" != "0" ]; then echo "Bu komutu root olarak çalıştırın."; exit 1; fi
curl -fsSL "https://app.kristaldisdeposu.com/uts/araci.py?v=$(date +%s)" -o /opt/kristal-uts/araci.py.yeni
python3 -m py_compile /opt/kristal-uts/araci.py.yeni
mv /opt/kristal-uts/araci.py.yeni /opt/kristal-uts/araci.py
systemctl restart kristal-uts
sleep 2
if curl -s --cacert /etc/kristal-uts/kok.pem https://127.0.0.1:8443/saglik | grep -q ok; then echo; echo "== GÜNCELLENDİ, ÇALIŞIYOR =="; else echo "HATA - bu ekranın fotoğrafını Claude'a gönderin"; fi
