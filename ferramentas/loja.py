#!/usr/bin/env python3
"""Imagens da Play Store e da App Store, com telas reais do jogo. Uso: loja.py <pasta das telas> (inicio, folheto, noite, dia, berlinda, almanaque, fim .png)"""
import asyncio, base64, os, sys
from PIL import Image
from playwright.async_api import async_playwright
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); T = sys.argv[1]
u = lambda p: 'data:image/%s;base64,' % p.rsplit('.', 1)[1].replace('jpg', 'jpeg') + base64.b64encode(open(p, 'rb').read()).decode()
r = lambda p: u(os.path.join(R, p))
F = f"@font-face{{font-family:L;font-weight:900;src:url(data:font/woff2;base64,{base64.b64encode(open(R + '/fontes/londrina-solid-latin-900-normal.woff2', 'rb').read()).decode()})}}*{{box-sizing:border-box;margin:0}}"
TELAS = [('folheto', 'Seu papel é segredo.', 'Minta bem.', '#2b1b5e', '#ffd23f'), ('noite', 'De noite,', 'alguém some.', '#180e12', '#ffd23f'), ('dia', 'De dia, todo mundo', 'aponta o dedo.', '#d2452a', '#f4e7cc'),
         ('berlinda', 'Foi parar na berlinda?', 'Defenda-se!', '#2a5f50', '#f4e7cc'), ('almanaque', '15 papéis do', 'folclore brasileiro', '#8c2f1f', '#ffd23f'), ('inicio', 'Cada um no seu celular.', 'Sem cadastro.', '#2b1b5e', '#f4e7cc')]
def cartaz(t, a, b, fundo, cor, w, h):
    k = w / 1080; tam = 92 if h / w < 1.9 else 104
    return f"""<style>{F}body{{width:{w}px;height:{h}px;background:{fundo};overflow:hidden;position:relative;font-family:L}}.raio{{position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 62%,#0002 0 5deg,transparent 5deg 10deg)}}h1{{position:absolute;left:0;right:0;top:{70*k}px;text-align:center;font:900 {tam*k}px/1.04 L;color:{cor};text-shadow:{5*k}px {5*k}px 0 #180e12}}h1 span{{color:#fff}}.t{{position:absolute;left:50%;transform:translateX(-50%);top:{(70+tam*2.4)*k}px;width:{min(880*k,(h-(70+tam*2.4)*k)*400/700*1.06)}px;border:{16*k}px solid #180e12;border-radius:{54*k}px;box-shadow:{14*k}px {14*k}px 0 #0006}}</style><div class=raio></div><h1><span>{a}</span><br>{b}</h1><img class=t src="{u(f'{T}/{t}.png')}">"""
DEST = lambda: f"""<style>{F}body{{width:1024px;height:500px;background:#2b1b5e url({r('img/cenas/ceu-h.webp')}) center/cover;overflow:hidden;position:relative;font-family:L}}.l{{position:absolute;left:50%;top:150px;width:470px;transform:translateX(-50%)}}p{{position:absolute;left:0;right:0;bottom:34px;text-align:center;color:#f4e7cc;font:900 38px/1.1 L;text-shadow:none}}p b{{background:#180e12;padding:6px 20px 9px}}.c{{position:absolute;width:172px;border:7px solid #180e12;box-shadow:7px 7px 0 #0007}}</style>
<img class=c style="left:26px;top:60px;transform:rotate(-7deg);background:#d2452a" src="{r('img/papeis/lobo.webp')}"><img class=c style="left:118px;top:226px;transform:rotate(5deg);background:#d2452a" src="{r('img/papeis/cuca.webp')}"><img class=c style="right:26px;top:60px;transform:rotate(7deg);background:#57b09b" src="{r('img/papeis/saci.webp')}"><img class=c style="right:118px;top:226px;transform:rotate(-5deg);background:#f0b73a" src="{r('img/papeis/boto.webp')}"><img class=l src="{r('img/cenas/logo-vila.webp')}"><p><b>Mas a assombração, não.</b></p>"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        async def faz(html, w, h, saida):
            g = await b.new_page(viewport={'width': w, 'height': h}); await g.set_content(html); await g.evaluate('document.fonts.ready'); await g.wait_for_timeout(250); os.makedirs(os.path.dirname(saida), exist_ok=True); await g.screenshot(path=saida); await g.close(); Image.open(saida).convert('RGB').save(saida, optimize=True)
        for i, t in enumerate(TELAS, 1):
            await faz(cartaz(*t, 1080, 1920), 1080, 1920, f'{R}/loja/play/celular-{i}-{t[0]}.png')
            await faz(cartaz(*t, 1320, 2868), 1320, 2868, f'{R}/loja/apple/iphone-{i}-{t[0]}.png')
            if i < 5: await faz(cartaz(*t, 2064, 2752), 2064, 2752, f'{R}/loja/apple/ipad-{i}-{t[0]}.png')
        await faz(DEST(), 1024, 500, f'{R}/loja/play/destaque-1024x500.png'); await b.close()
    Image.open(R + '/img/vila-512.png').convert('RGBA').save(R + '/loja/play/icone-512.png', optimize=True)
asyncio.run(main())
