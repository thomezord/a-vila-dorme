# Ferramentas de xilogravura: goivas (cortes afilados), raios, hachuras e a impressão final.
import math, random, subprocess, os, io
import numpy as np
from PIL import Image, ImageFilter

K, W = '#000', '#fff'
_id = [0]
def uid():
    _id[0] += 1
    return f'u{_id[0]}'

def cut(x1, y1, x2, y2, w=6, b=0, f=W):
    dx, dy = x2 - x1, y2 - y1
    L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L, dx / L
    mx, my = (x1 + x2) / 2 + nx * b, (y1 + y2) / 2 + ny * b
    return f'<path fill="{f}" d="M{x1:.1f} {y1:.1f}Q{mx+nx*w:.1f} {my+ny*w:.1f} {x2:.1f} {y2:.1f}Q{mx-nx*w:.1f} {my-ny*w:.1f} {x1:.1f} {y1:.1f}Z"/>'

def rays(cx, cy, r0, r1, n=60, w=5, f=W, jit=.2, a0=0, a1=360, sy=1):
    o = ''
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * (i + random.uniform(-.2, .2)) / n)
        s, e = r0 * random.uniform(1, 1 + jit), r1 * random.uniform(1 - jit, 1)
        o += cut(cx + math.cos(a) * s, cy + math.sin(a) * s * sy, cx + math.cos(a) * e, cy + math.sin(a) * e * sy, w, 0, f)
    return o

def clip(d, inner):
    i = uid()
    return f'<clipPath id="{i}"><path d="{d}"/></clipPath><g clip-path="url(#{i})">{inner}</g>'

def hatch(d, box, ang=60, step=14, w=3.5, f=W, L=(26, 70), gap=10, b=0):
    x0, y0, x1, y1 = box
    cx, cy, R = (x0 + x1) / 2, (y0 + y1) / 2, math.hypot(x1 - x0, y1 - y0) / 2
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a); vx, vy = -uy, ux
    o, v = '', -R
    while v < R:
        u = -R + random.uniform(0, 30)
        while u < R:
            l = random.uniform(*L)
            o += cut(cx + ux * u + vx * v, cy + uy * u + vy * v, cx + ux * (u + l) + vx * v, cy + uy * (u + l) + vy * v, w * random.uniform(.7, 1.2), b, f)
            u += l + random.uniform(gap * .5, gap * 1.6)
        v += step * random.uniform(.85, 1.15)
    return clip(d, o)

def p(d, f=K, s=None, sw=0, extra=''):
    st = f' stroke="{s}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"' if s else ''
    return f'<path d="{d}" fill="{f}"{st} {extra}/>'
def line(d, s=K, sw=7): return p(d, 'none', s, sw)
def c(x, y, r, f=K, s=None, sw=0, ry=None):
    st = f' stroke="{s}" stroke-width="{sw}"' if s else ''
    return f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{ry or r}" fill="{f}"{st}/>'
def g(inner, t): return f'<g transform="{t}">{inner}</g>'

def spikes(pts, n=6, h=22, lean=.35, close=False):
    """Contorno com tufos de pelo: devolve pontos de um caminho serrilhado."""
    out = []
    P = pts + [pts[0]] if close else pts
    for (x1, y1), (x2, y2) in zip(P, P[1:]):
        L = math.hypot(x2 - x1, y2 - y1); k = max(1, round(L / n))
        nx, ny = (y2 - y1) / (L or 1), -(x2 - x1) / (L or 1)
        for i in range(k):
            t, t2 = i / k, (i + .5 + lean) / k
            hh = h * random.uniform(.6, 1.2)
            out.append((x1 + (x2 - x1) * t, y1 + (y2 - y1) * t))
            out.append((x1 + (x2 - x1) * t2 + nx * hh, y1 + (y2 - y1) * t2 + ny * hh))
    out.append(P[-1])
    return out
def P(pts, close=True): return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + ('Z' if close else '')

def eye(x, y, w=26, h=15, look=0, lid=True, f=W, k=K, tilt=0):
    o = f'<path d="M{x-w} {y}Q{x} {y-h*1.7} {x+w} {y}Q{x} {y+h*1.5} {x-w} {y}Z" fill="{f}" stroke="{k}" stroke-width="6"/>' + c(x + look, y - 1, h * .72, k) + c(x + look + 3, y - 4, h * .2, f)
    if lid: o += line(f'M{x-w-4} {y-h*.9}Q{x} {y-h*2.6} {x+w+4} {y-h*.9}', k, 6)
    return g(o, f'rotate({tilt} {x} {y})') if tilt else o

def star(x, y, r, f=W, n=4, k=.28, rot=0):
    pts = []
    for i in range(n * 2):
        a = math.radians(rot + i * 180 / n - 90); q = r if i % 2 == 0 else r * k
        pts.append((x + math.cos(a) * q, y + math.sin(a) * q))
    return p(P(pts), f)

def house(x, y, w, h, f=K, k=W, win=2):
    o = p(f'M{x} {y}V{y-h}L{x+w/2} {y-h-w*.45}L{x+w} {y-h}V{y}Z', f)
    o += p(f'M{x-w*.08} {y-h+4}L{x+w/2} {y-h-w*.5}L{x+w*1.08} {y-h+4}', 'none', f, 9)
    o += p(f'M{x+w*.4} {y}V{y-h*.5}H{x+w*.62}V{y}Z', k)
    o += p(f'M{x+w*.12} {y-h*.72}h{w*.18}v{h*.26}h-{w*.18}z', k) + p(f'M{x+w*.72} {y-h*.72}h{w*.18}v{h*.26}h-{w*.18}z', k)
    return o

def mandacaru(x, y, h, f=K, k=W):
    w = h * .13
    o = f'<g stroke="{f}" stroke-width="{w}" stroke-linecap="round" fill="none"><path d="M{x} {y}V{y-h}"/><path d="M{x} {y-h*.35}h-{h*.2}q-{h*.06} 0 -{h*.06} -{h*.08}v-{h*.26}"/><path d="M{x} {y-h*.5}h{h*.2}q{h*.06} 0 {h*.06} -{h*.08}v-{h*.24}"/></g>'
    for i in range(int(h / 26)):
        o += cut(x, y - 20 - i * 26, x, y - 38 - i * 26, w * .12, 0, k)
    return o

def moon_face(x, y, r, f=W, k=K):
    o = c(x, y, r, f)
    o += p(f'M{x-r*.02} {y-r*.25}q{-r*.2} {r*.42} {-r*.04} {r*.46}q{r*.1} {r*.03} {r*.16} {-r*.04}', 'none', k, r * .055)
    for s in (-1, 1):
        o += p(f'M{x+s*r*.18} {y-r*.18}q{s*r*.18} {-r*.18} {s*r*.38} 0q{-s*r*.18} {r*.14} {-s*r*.38} 0z', k) + c(x + s * r * .37, y - r * .19, r * .05, f)
        o += p(f'M{x+s*r*.14} {y-r*.36}q{s*r*.2} {-r*.16} {s*r*.46} {r*.02}', 'none', k, r * .05)
        o += c(x + s * r * .5, y + r * .2, r * .1, 'none', k, r * .03)
    o += p(f'M{x-r*.24} {y+r*.42}q{r*.24} {r*.2} {r*.5} {-r*.02}q{-r*.24} {r*.1} {-r*.5} {r*.02}z', k)
    return o

# ---------- impressão ----------
CHROME = '/usr/bin/google-chrome'
def raster(svgs, scale=2):
    """svgs: dict nome -> (w,h,miolo). Renderiza tudo de uma vez no Chrome."""
    from playwright.sync_api import sync_playwright
    out = {}
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=CHROME)
        for n, (w, h, inner) in svgs.items():
            pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=scale)
            pg.set_content(f'<body style="margin:0;background:#fff"><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{inner}</svg>')
            out[n] = Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); pg.close()
        b.close()
    return out

def noise(h, w, s, sy=None, seed=0):
    r = np.random.default_rng(seed)
    sy = sy or s
    a = r.random((max(2, int(h / sy) + 2), max(2, int(w / s) + 2))).astype('float32')
    return np.asarray(Image.fromarray((a * 255).astype('uint8')).resize((w, h), Image.BICUBIC), dtype='float32') / 255

def carve(im, seed=1, warp=3.2, blur=1.7, grain=.34, edge=.30):
    """Desloca as bordas, deixa a tinta sangrar e abre o veio da madeira. Devolve a tinta (0..1)."""
    import cv2
    a = np.asarray(im.convert('L'), dtype='float32') / 255
    h, w = a.shape
    dx = (noise(h, w, 16, seed=seed) - .5) * 2 * warp + (noise(h, w, 5, seed=seed + 1) - .5) * warp
    dy = (noise(h, w, 16, seed=seed + 2) - .5) * 2 * warp + (noise(h, w, 5, seed=seed + 3) - .5) * warp
    yy, xx = np.mgrid[0:h, 0:w].astype('float32')
    a = cv2.remap(a, xx + dx, yy + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    a = cv2.GaussianBlur(a, (0, 0), blur)
    a += (noise(h, w, 3, seed=seed + 4) - .5) * edge
    ink = 1 / (1 + np.exp((a - .5) * 16))
    veio = noise(h, w, 2.2, 70, seed + 5) * .6 + noise(h, w, 2, 2, seed + 6) * .4
    falha = np.clip((veio - (1 - grain * .72)) * 9, 0, 1)
    manchas = np.clip((noise(h, w, 40, 60, seed + 7) - .35) * 2.2, 0, 1)
    return np.clip(ink * (1 - falha * manchas * .85), 0, 1)

def save_ink(ink, path, size, q=70, color=(22, 14, 12)):
    a = Image.fromarray((ink * 255).astype('uint8')).resize(size, Image.LANCZOS)
    im = Image.new('RGBA', size, color + (0,)); im.putalpha(a)
    im.save(path, 'WEBP', quality=q, method=6, alpha_quality=70)
