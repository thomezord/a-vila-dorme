# App Store: revisão do código e pendências

**Nome na loja (30 de 30):** A Vila Dorme: o Cordel do Lobo

Revisado em 02/01/2027. Identificador: br.com.aviladorme. O pacote de loja compila no GitHub, ainda sem assinatura.

| Ponto | Situação |
|---|---|
| Citar Play Store dentro do jogo | Corrigido: o aviso diz só "na loja" |
| Vibração (o iPhone não aceita a do navegador) | Corrigido: usa a peça Haptics |
| Copiar o link dentro do app | Corrigido: a função nova do navegador não existe no app do iPhone |
| Som depois de uma ligação | Corrigido: retoma o áudio interrompido |
| Chavinha de silêncio | Só o celular que narra toca com ela ligada |
| Atualização automática | Versão em Swift, conferida no simulador. Baixa só páginas, imagens e sons |
| Política de privacidade acessível no app | Em Ajustes |
| Manifesto de privacidade | Declara código anônimo, jogadas e opiniões, sem rastreamento |
| iPad | Abre e cabe na tela |
| Convite abrir direto no app | Falta o número do time da Apple; por ora abre no Safari, e funciona |
| Parecer "site empacotado" (regra 4.2) | Risco médio. A favor: jogo inteiro dentro do app, treino e modo sem internet, vibração, compartilhamento |
| Atualização por fora da loja (regra 2.5.2) | Usar só para correção e conteúdo. Recurso novo grande vai por envio à loja |

**Recado para o revisor (em inglês):** This is a party game for 4 to 16 people. To review it alone, tap "Treinar" (Train) on the home screen and then "Começar o treino": you will play a full match against bots, offline. No account is needed.

Imagens: `loja/apple`, iPhone 1320x2868 e iPad 2064x2752.
