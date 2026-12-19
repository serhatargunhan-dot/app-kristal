#!/usr/bin/env python3
"""Kristal ÜTS aracı: Türkiye'deki sunucuda çalışır, yalnızca imzalı istekle ÜTS Firma Sorgulama yapar.

İstek:  POST /firma   {"no": "<10 haneli VKN | 11 haneli TCKN>", "ts": <unix saniye>, "imza": "<hex HMAC-SHA256(anahtar, ts + ':' + no)>"}
Cevap:  ÜTS'nin döndürdüğü JSON (http durumu ile birlikte)
Ayar:   /etc/kristal-uts/ayar.json  {"uts_token": "...", "anahtar": "..."}  (sadece root okuyabilir)
"""
import hashlib, hmac, json, re, ssl, time, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

AYAR = json.load(open("/etc/kristal-uts/ayar.json"))
UTS = "https://utsuygulama.saglik.gov.tr/UTS/rest/kurum/firmaSorgula"
SON = {}  # basit hız sınırı: dakikada en fazla 60 sorgu


class H(BaseHTTPRequestHandler):
    server_version = "kristal-uts"

    def log_message(self, fmt, *args):  # numaraları günlüğe yazma
        pass

    def cevap(self, kod, veri):
        b = json.dumps(veri, ensure_ascii=False).encode()
        self.send_response(kod)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        if self.path == "/saglik":
            return self.cevap(200, {"durum": "ok"})
        self.cevap(404, {"hata": "yok"})

    def do_POST(self):
        if self.path != "/firma":
            return self.cevap(404, {"hata": "yok"})
        try:
            n = min(int(self.headers.get("Content-Length", "0")), 2048)
            g = json.loads(self.rfile.read(n) or b"{}")
            ts = int(g.get("ts", 0))
            imza = str(g.get("imza", ""))
            kriter = str(g.get("kriter", "VRG"))
            if "no" in g:  # eski biçim: {no}
                kriter, deger = "VRG", re.sub(r"\D", "", str(g.get("no", "")))
                imzalanan = f"{ts}:{deger}"
            else:
                deger = str(g.get("deger", "")).strip()
                imzalanan = f"{ts}:{kriter}:{deger}"
        except Exception:
            return self.cevap(400, {"hata": "istek"})
        gecerli = (kriter == "VRG" and re.fullmatch(r"\d{10,11}", deger)) or \
                  (kriter == "KRN" and re.fullmatch(r"\d{1,20}", deger)) or \
                  (kriter == "UNV" and 3 <= len(deger) <= 120)
        if not gecerli or abs(time.time() - ts) > 120:
            return self.cevap(400, {"hata": "istek"})
        beklenen = hmac.new(AYAR["anahtar"].encode(), imzalanan.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(beklenen, imza):
            return self.cevap(403, {"hata": "imza"})
        dk = int(time.time() // 60)
        SON[dk] = SON.get(dk, 0) + 1
        for k in [k for k in SON if k < dk]:
            SON.pop(k, None)
        if SON[dk] > 60:
            return self.cevap(429, {"hata": "cok"})
        istek = urllib.request.Request(
            UTS, data=json.dumps({kriter: int(deger) if kriter == "KRN" else deger}).encode(), method="POST",
            headers={"utsToken": AYAR["uts_token"], "Content-Type": "application/json", "Accept": "application/json"})
        try:
            with urllib.request.urlopen(istek, timeout=20) as r:
                return self.cevap(200, {"http": r.status, "govde": json.loads(r.read() or b"null")})
        except urllib.error.HTTPError as e:
            govde = e.read()[:3000].decode("utf-8", "replace")
            try:
                govde = json.loads(govde)
            except Exception:
                pass
            return self.cevap(200, {"http": e.code, "govde": govde})
        except Exception as e:
            return self.cevap(502, {"hata": "uts", "detay": type(e).__name__})


H.timeout = 30  # bağlantı başına okuma/yazma zaman aşımı (ÜTS sorgusu en fazla 20 sn)


class Sunucu(ThreadingHTTPServer):
    """TLS el sıkışması her bağlantının kendi iş parçacığında ve zaman aşımıyla yapılır.

    Eskiden dinleyen soket sarılıyordu: el sıkışma ana döngüde, zaman aşımısız yapılıyordu.
    Bağlanıp hiçbir şey göndermeyen tek bir istemci (internet tarayıcıları, yarım kalan
    bağlantılar) bütün aracı kilitliyordu. Aracı ÜTS'nin 'bağlantı kesildi' sorununun asıl sebebi buydu.
    """
    daemon_threads = True
    request_queue_size = 64

    def finish_request(self, request, client_address):
        request.settimeout(10)
        try:
            tls = CTX.wrap_socket(request, server_side=True)
        except Exception:
            try:
                request.close()
            except Exception:
                pass
            return
        try:
            self.RequestHandlerClass(tls, client_address, self)
        finally:
            try:
                tls.close()
            except Exception:
                pass


CTX = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)

if __name__ == "__main__":
    CTX.load_cert_chain("/etc/kristal-uts/sertifika.pem", "/etc/kristal-uts/anahtar.pem")
    Sunucu(("0.0.0.0", 8443), H).serve_forever()
