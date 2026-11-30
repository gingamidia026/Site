#!/usr/bin/env bash
# Junta os estilos do início num arquivo só (estilo/principal.css), na mesma ordem em que o index.html os carregava.
# Um pedido em vez de dez: a página começa a aparecer mais cedo. Edite sempre os arquivos de origem e rode este script
# antes de publicar. As landings (estetica e odonto) e a política de privacidade continuam com os arquivos separados.
set -euo pipefail
cd "$(dirname "$0")/../estilo"
: > principal.css
for f in cores fontes styles fichas vitrine-anuncios vitrine-portfolio vitrine-site passos rodape cookies; do
  printf '/* ===== %s.css ===== */\n' "$f" >> principal.css
  cat "$f.css" >> principal.css
  printf '\n' >> principal.css
done
wc -c principal.css
