#!/bin/bash
# confere a escrita de todos os arquivos do jogo como módulo (node --check em .js deixa erro passar; em .mjs não)
R="$(cd "$(dirname "$0")/../.." && pwd)"; D=$(mktemp -d); X=0
for f in "$R"/src/*.js; do cp "$f" "$D/$(basename "$f" .js).mjs"; node --check "$D/$(basename "$f" .js).mjs" 2>"$D/e" || { X=1; echo "ERRO $(basename "$f")"; head -5 "$D/e"; }; done
rm -r "$D"; [ $X = 0 ] && echo "escrita ok em todos"; exit $X
