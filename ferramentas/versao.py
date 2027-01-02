#!/usr/bin/env python3
"""Carimba a versão do jogo: um código só para o site e para o app.
Escreve versao.json (lista de arquivos com impressão digital, que o app confere) e o nome do cache em sw.js.
Roda sozinho a cada commit (ferramentas/ganchos/pre-commit). Com --confere, só avisa se ficou desatualizado."""
import glob, hashlib, json, os, re, sys, time
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
APP_MINIMO = 1  # número da menor versão do app (loja) que entende este jogo. Só aumentar quando uma mudança exigir peça nova do celular.
ARQUIVOS = sorted(['index.html', 'estilo.css', 'manifest.webmanifest'] + [f for p in ('js', 'lib', 'img', 'fontes', 'voz', 'estudio') for f in glob.glob(p + '/**', recursive=True) if os.path.isfile(f)])
sha = lambda b: hashlib.sha256(b).hexdigest()
def calcula():
    ruins = [f for f in ARQUIVOS if not re.fullmatch(r'[A-Za-z0-9_./-]+', f)]; assert not ruins, f'nome de arquivo fora do padrão: {ruins}'
    l = [[f, sha(open(f, 'rb').read())] for f in ARQUIVOS]
    fixos = sha(json.dumps([x for x in l if not re.search(r'\.(js|css|html|webmanifest)$', x[0])]).encode())[:8]
    return l, sha(json.dumps([APP_MINIMO, l]).encode())[:16], fixos
l, v, fixos = calcula()
try: antes = json.load(open('versao.json'))
except Exception: antes = {}
sw = open('sw.js').read(); novo = re.sub(r"const V = '[^']*'", f"const V = 'vila-{fixos}'", sw, count=1)
if '--confere' in sys.argv:
    bom = antes.get('v') == v and sw == novo; print('versão em dia' if bom else 'versão desatualizada: rode python3 ferramentas/versao.py'); sys.exit(0 if bom else 1)
if sw != novo: open('sw.js', 'w').write(novo)
if antes.get('v') != v:
    json.dump({'n': max(int(time.time()), antes.get('n', 0) + 1), 'v': v, 'app': APP_MINIMO, 'arquivos': l}, open('versao.json', 'w'), separators=(',', ':')); open('versao.json', 'a').write('\n')
print('versão', v, len(l), 'arquivos')
