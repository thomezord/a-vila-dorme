# Apps de A Vila Dorme (Android e iPhone)

**O jogo é um só.** O app não tem código de jogo próprio: carrega os mesmos arquivos do site (`index.html`, `estilo.css`, `js/`, `lib/`, `img/`, `fontes/`, `voz/`). Nunca edite o jogo aqui dentro.

## Como as versões mudam juntas

1. Todo commit roda `ferramentas/versao.py` pelo gancho e grava `versao.json`, a lista de arquivos com impressão digital. Numa cópia nova do repositório, ligue o gancho uma vez: `git config core.hooksPath ferramentas/ganchos`.
2. O push publica o site. Quem joga pelo navegador já recebe.
3. O app compara o próprio `versao.json` com o do site ao abrir, ao voltar para o início e antes de entrar numa roda. Se mudou, baixa só os arquivos diferentes, confere cada um e recarrega.
4. Sem internet, joga com o que tem. Se a versão nova não abrir, volta para a que veio na instalação (`VersaoPlugin.java` no Android, `VersaoPlugin.swift` no iPhone).

Só precisa de envio à loja o que está nesta pasta: ícone, nome, permissões, peças do celular e `js/nativo.js` quando chamar uma peça nova. Nesse caso, aumente `APP_MINIMO` em `ferramentas/versao.py` depois que a loja publicar; quem estiver com o app velho vê o aviso para atualizar.

## Compilação

`.github/workflows/android.yml` compila, joga no Android virtual (sem internet, atualização, partida mista app e site, convite) e guarda tudo no ramo `capturas`, em `android/`: `a-vila-dorme-teste.apk`, fotos e `resultado.txt`.

- Identidade na loja: `br.com.aviladorme`. O app de teste é `br.com.aviladorme.teste`, assinado com `teste.keystore`, que é pública e não serve para a loja.
- A chave de envio da loja nunca entra no repositório.
- Ao publicar, acrescente em `.well-known/assetlinks.json` o pacote `br.com.aviladorme` com a impressão digital da chave de assinatura que o Play Console mostra. É isso que faz o convite abrir no app.

## iPhone

`.github/workflows/iphone.yml` compila para o simulador, joga uma partida pela internet, confere a atualização automática e abre no iPad. `.github/workflows/iphone-loja.yml` monta o pacote da App Store; sem os segredos `APPLE_*`, só confere se compila.

- Não citar outra loja nem Android dentro do jogo: a Apple recusa.
- O convite abrir direto no app (link universal) depende do número do time da Apple. Quando houver: criar `.well-known/apple-app-site-association` e ligar "Associated Domains" com `applinks:aviladorme.com.br`.
- A atualização automática só troca páginas, imagens e sons. Não usar para mudar o propósito do app nem para esconder recurso da análise.

## Abertura

`js/estudio.js` toca `estudio/*.mp4` (Thomezord Games em cordel, voz do Cego: "Tenha medo não, visse?"). Passa inteira na primeira vez e depois começa em "É da Thomezord Games"; um toque pula; não aparece para quem chega por convite.
