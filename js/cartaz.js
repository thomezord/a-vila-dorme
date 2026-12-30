// Folheto do resultado, para mandar no grupo.
import { PAPEIS } from './papeis.js'; import { pids, papel, vals, vivo } from './regras.js';
const img = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
const COR = { vila: '#f0b83c', assombracao: '#e2553f', saci: '#58b09c', saco: '#58b09c', casal: '#f28fb0', ninguem: '#cbbf9f' };
const ROSTO = { vila: 'benzedeira', assombracao: 'lobo', saci: 'saci', saco: 'saco', casal: 'boto', ninguem: 'coveiro' };
export async function cartaz(g, titulo, dest) {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), t = g.fim.time;
  await Promise.all([document.fonts.load('900 80px "Londrina Solid"'), document.fonts.load('700 30px "Zilla Slab"')]).catch(() => {});
  x.fillStyle = COR[t]; x.fillRect(0, 0, W, H);
  const pp = x.createPattern(await img('img/cenas/papel.webp'), 'repeat'); x.fillStyle = pp; x.fillRect(0, 0, W, H);
  const lx = { vila: ps => ps.find(p => papel(g, p) !== 'morador'), assombracao: ps => ps[0], casal: ps => null }[t], q = vals(g.fim.quem), r = lx && lx(q) ? papel(g, lx(q)) : ROSTO[t];
  x.strokeStyle = '#180e12'; x.lineWidth = 9; x.strokeRect(34, 34, W - 68, H - 68); x.lineWidth = 3; x.strokeRect(50, 50, W - 100, H - 100);
  x.fillStyle = '#180e12'; x.textAlign = 'center';
  let f = 104; do { x.font = `900 ${f}px "Londrina Solid"`; f -= 4; } while (x.measureText(titulo).width > W - 150); x.fillText(titulo, W / 2, 162);
  x.drawImage(await img(`img/papeis/${r}.webp`), W / 2 - 270, 196, 540, 576); x.lineWidth = 7; x.strokeRect(W / 2 - 270, 196, 540, 576);
  const ps = pids(g), li = Math.ceil(ps.length / 2), duas = li <= 4, lh = Math.min(92, 356 / li), y0 = 846 + (356 - li * lh) / 2; x.textAlign = 'left';
  ps.forEach((p, i) => {
    const cx = i % 2 ? 568 : 96, y = y0 + Math.floor(i / 2) * lh, v = q.includes(p), nm = (v ? '★ ' : '') + g.j[p].nome, rl = PAPEIS[papel(g, p)].nome + (vivo(g, p) ? '' : ' · saiu');
    if (duas) { x.font = '900 42px "Londrina Solid"'; x.fillText(nm, cx, y + 6, 420); x.font = '500 28px "Zilla Slab"'; x.fillText(rl, cx, y + 37, 420); }
    else { x.font = '900 36px "Londrina Solid"'; x.fillText(nm, cx, y, 214); const w = Math.min(214, x.measureText(nm).width); x.font = '500 26px "Zilla Slab"'; x.fillText(PAPEIS[papel(g, p)].nome, cx + w + 12, y - 1, 410 - w); }
  });
  x.textAlign = 'center'; if (dest) { x.font = '700 30px "Zilla Slab"'; x.fillText(dest, W / 2, H - 146, W - 160); }
  // faixa com o endereço: é por ela que quem recebe o folheto chega ao jogo
  x.fillStyle = '#180e12'; x.fillRect(50, H - 124, W - 100, 74); x.textAlign = 'left'; x.fillStyle = '#f6e6c4'; x.font = '900 46px "Londrina Solid"'; x.fillText('A VILA DORME', 80, H - 71);
  x.textAlign = 'right'; x.fillStyle = '#ffd23f'; x.font = '900 50px "Londrina Solid"'; x.fillText('aviladorme.com.br', W - 80, H - 71); const w = x.measureText('aviladorme.com.br').width; x.fillStyle = '#f6e6c4'; x.font = '400 34px "Londrina Solid"'; x.fillText('jogue grátis:', W - 80 - w - 16, H - 72);
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
