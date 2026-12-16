# Listas editoriais

Arquivos lidos pelo pipeline `scripts/dictionary/build.py`:

- `include.txt` — palavras que devem entrar no vocabulário aceito mesmo que
  não estejam na fonte principal. Uma palavra por linha, sem acentos
  obrigatórios (o pipeline normaliza).
- `exclude.txt` — palavras que devem ser removidas do vocabulário aceito.
  Uma palavra por linha. Use para grafias incorretas, termos indesejados e
  falsos positivos.
- `blocklist.txt` — palavras aceitas como jogada, mas proibidas como início
  ou destino de desafios oficiais. Use para conteúdo ofensivo, arcaico ou
  inadequado para a vitrine do jogo.

Linhas iniciadas por `#` são comentários. O pipeline registra a versão das
listas no manifesto do dicionário.
