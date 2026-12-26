#!/bin/bash
# a bateria inteira em duas pistas (dois navegadores cabem; quatro estouram a memória). O resumo sai em saida/resumo.txt
D="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$D/../.." && pwd)"
( cd "$R" && exec python3 -m http.server 8765 >/dev/null 2>&1 ) & SRV=$!
for i in $(seq 1 40); do curl -s -o /dev/null http://localhost:8765/index.html && break; sleep .25; done
mkdir -p "$D/saida" && cd "$D/saida" && rm -f resumo.txt parte-*.txt; T0=$(date +%s)
noite() { timeout 280 node ../noite.js $1 > $1.log 2>&1; echo "== noite $1" >> $2; grep "CHEGOU" $1.log >> $2; grep "ERROS" $1.log | cut -c1-600 >> $2; }
outro() { timeout 220 node ../$1.js > $1.log 2>&1; echo "== $1 (saiu $?)" >> $2; grep "ERROS" $1.log | cut -c1-600 >> $2; tail -2 $1.log | cut -c1-300 >> $2; }
( noite luta parte-a.txt; outro tr parte-a.txt; outro men parte-a.txt ) & A=$!
( noite moita parte-b.txt; outro cena-botoes parte-b.txt; outro tq parte-b.txt ) & B=$!
wait $A $B; kill $SRV 2>/dev/null
cat parte-a.txt parte-b.txt > resumo.txt; echo "FIM em $(( $(date +%s) - T0 ))s" >> resumo.txt; cat resumo.txt
