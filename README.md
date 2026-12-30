# A Vila Dorme

Jogo de assombração brasileira para jogar em roda, pelo celular. No ar em https://aviladorme.com.br

HTML, CSS e JavaScript puros, sem etapa de build. As regras ficam em `js/regras.js`, o elenco em `js/papeis.js` e as telas em `js/telas.js`.
O site e o app Android usam estes mesmos arquivos e mudam juntos: cada commit carimba `versao.json` (ver `app/LEIAME.md`). Numa cópia nova, rode uma vez `git config core.hooksPath ferramentas/ganchos`.

As regras do banco (Firebase Realtime Database) são geradas por `banco/gera.py` em `banco/regras.json` e publicadas à mão no console. Cada celular entra com identidade anônima; só quem está na roda lê ou altera a partida.
