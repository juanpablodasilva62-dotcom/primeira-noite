#!/bin/bash
# sobe o servidor do jogo só enquanto o comando roda, e roda o comando nesta pasta: ./comsrv.sh node noite.js luta
D="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$D/../.." && pwd)"
( cd "$R" && exec python3 -m http.server 8765 >/dev/null 2>&1 ) & S=$!
for i in $(seq 1 40); do curl -s -o /dev/null http://localhost:8765/index.html && break; sleep .25; done
cd "$D" && "$@"; X=$?
kill $S 2>/dev/null; wait $S 2>/dev/null; exit $X
