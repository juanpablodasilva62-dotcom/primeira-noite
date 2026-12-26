#!/bin/bash
# tudo que precisa passar antes de publicar, numa vez só: a noite (tudo.sh), o toque em pé e deitado, os andarilhos e a queda na luta do Acendedor. Resumo em saida/bateria.txt
D="$(cd "$(dirname "$0")" && pwd)"
# roda numa cópia, em outra porta: dá pra continuar mexendo no jogo enquanto ela anda
if [ -z "$NA_COPIA" ]; then C="${TMPDIR:-/tmp}/pytuna-bateria"; rm -rf "$C"; mkdir -p "$C"; ( cd "$D/../.." && git ls-files -coz --exclude-standard | tar --null -T - -cf - | tar -xf - -C "$C" ); sed -i 's/8765/8766/g' "$C"/ferramentas/robos/*.js "$C"/ferramentas/robos/*.sh; mkdir -p "$D/saida"; rm -f "$D/saida/bateria.txt"; NA_COPIA=1 "$C/ferramentas/robos/bateria.sh"; cp "$C/ferramentas/robos/saida/bateria.txt" "$D/saida/"; exit; fi
S="$D/saida"; mkdir -p "$S"; rm -f "$S/bateria.txt"
"$D/confere.sh" | tail -1 > "$S/b0.txt"; "$D/tudo.sh" > /dev/null
( cd "$D/../.." && exec python3 -m http.server 8765 >/dev/null 2>&1 ) & SRV=$!; sleep 1; cd "$S"
( timeout 280 node ../dedo2.js 240 360 740 > dpe.log 2>&1; timeout 200 node ../andarilhos.js > and.log 2>&1 ) & A=$!
( timeout 280 node ../dedo2.js 240 740 360 > ddeit.log 2>&1; cd .. && timeout 120 node chefe-cai.js > saida/cai.log 2>&1 ) & B=$!
wait $A $B; kill $SRV
{ cat b0.txt resumo.txt; for i in dpe ddeit; do echo "== dedo2 $i"; grep "^FIM" $i.log; grep ERROS $i.log; done; echo "== andarilhos"; cat and.log; echo "== chefe-cai"; tail -2 cai.log; echo ACABOU; } > bateria.txt
