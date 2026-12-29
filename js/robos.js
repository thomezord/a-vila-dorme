// Robôs para treino e para completar a roda. Só usam o que a pessoa saberia no lugar deles.
import { acaoNoite, vivos, time, papel, vals, R, placar, limiar, vivo, mudo, par, pids, votantes, regras } from './regras.js';
const um = (a, rnd) => a[Math.floor(rnd() * a.length)] || '';
export function sabe(g, p) { // -> {ruim:Set, bom:Set}
  const ruim = new Set(), bom = new Set([p]);
  if (time(g, p) === 'assombracao') { pids(g).forEach(q => time(g, q) === 'assombracao' ? bom.add(q) : ruim.add(q)); return { ruim, bom }; }
  Object.values((g.priv && g.priv[p]) || {}).forEach(l => vals(l).forEach(i => { if (i.k === 'carta') (i.v ? ruim : bom).add(i.p); if (i.k === 'par') bom.add(i.p); }));
  return { ruim, bom };
}
function suspeita(g, p, rnd) {
  const s = sabe(g, p), V = vivos(g).filter(q => q !== p && !(g.est.livres && g.est.livres[q])), t = placar(g);
  if (papel(g, p) === 'saci') return um(V, rnd);
  const ru = V.filter(q => s.ruim.has(q));
  if (ru.length && time(g, p) !== 'assombracao') return ru[0];
  const pool = V.filter(q => !s.bom.has(q)); if (!pool.length) return um(V, rnd);
  // Imita a conversa: quem tem prova contra alguém conta na praça, e boa parte acredita.
  const dito = {}; vivos(g).forEach(a => { if (a !== p && time(g, a) === 'vila' && !mudo(g, a)) sabe(g, a).ruim.forEach(q => { dito[q] = 1; }); });
  const peso = q => 1 + (dito[q] ? 3.2 : 0) + (t[q] || 0) * 1.6 + (g.ult && g.ult.arrepio === q ? 1.2 : 0) + (time(g, p) !== 'assombracao' && time(g, q) === 'assombracao' ? .55 : 0);
  let x = rnd() * pool.reduce((a, q) => a + peso(q), 0); for (const q of pool) { x -= peso(q); if (x <= 0) return q; } return pool[0];
}
/** Decide a jogada do robô. Devolve [caminho, valor] ou null. */
export function jogada(g, p, rnd = Math.random, cansou = false) {
  const m = g.meta, r = R(g), eu = g.j[p]; if (!eu) return null;
  if (m.fase === 'folheto') return g.ok && g.ok[p] ? null : [`ok/${p}`, true];
  if (m.fase === 'tiro' && m.cac === p) return [`tiro/${p}`, suspeita(g, p, rnd) || '-'];
  if (!eu.vivo) return m.fase === 'dia' && !(g.arr && g.arr[p]) && regras(g).arrepio ? [`arr/${p}`, suspeita(g, p, rnd)] : null;
  if (m.fase === 'noite') {
    if (g.noite && g.noite[r] && g.noite[r][p]) return null;
    const a = acaoNoite(g, p), s = sabe(g, p); let v = { s: suspeita(g, p, rnd) };
    if (a.tipo === 'bando') { const cp = vivos(g).filter(q => q !== p && time(g, q) === 'assombracao').map(q => ((g.noite || {})[r] || {})[q]).filter(Boolean)[0]; v = { a: cp && cp.a ? cp.a : um(a.alvos, rnd) }; if (a.extra) v.b = um(a.extra.alvos.filter(q => q !== v.a), rnd) || um(a.extra.alvos, rnd); }
    else if (a.tipo === 'par') { const x = um(a.alvos, rnd); v = { a: x, b: um(a.alvos.filter(q => q !== x), rnd) }; }
    else if (a.tipo === 'frascos') { const ru = a.alvos.filter(q => s.ruim.has(q)); v = a.remedio && rnd() < .35 ? { f: 'r', a: um(a.alvos, rnd) } : a.feitico && (ru.length || (m.rodada > 2 && rnd() < .25)) ? { f: 'f', a: ru[0] || suspeita(g, p, rnd) } : { f: '-' }; }
    else if (a.tipo === 'um') { const novo = a.alvos.filter(q => !s.bom.has(q) && !s.ruim.has(q)); v = { a: papel(g, p) === 'cartomante' ? um(novo.length ? novo : a.alvos, rnd) : papel(g, p) === 'perna' ? suspeita(g, p, rnd) : um(a.alvos, rnd) }; if (!a.alvos.includes(v.a)) v.a = um(a.alvos, rnd); }
    return [`noite/${r}/${p}`, v];
  }
  if (m.fase === 'dia') {
    if (mudo(g, p)) return g.dormir && g.dormir[r] && g.dormir[r][p] ? null : [`dormir/${r}/${p}`, true];
    if (regras(g).modo === 'rapidinha' || regras(g).voto === 'direto') { if (!(g.ac && g.ac[r] && g.ac[r][p])) return [`ac/${r}/${p}`, suspeita(g, p, rnd)]; return g.dormir && g.dormir[r] && g.dormir[r][p] ? null : [`dormir/${r}/${p}`, true]; }
    if (cansou) return g.dormir && g.dormir[r] && g.dormir[r][p] ? null : [`dormir/${r}/${p}`, true];
    const at = g.ac && g.ac[r] && g.ac[r][p]; if (at && rnd() < .55) return null;
    return [`ac/${r}/${p}`, suspeita(g, p, rnd)];
  }
  if (m.fase === 'berlinda' && m.reu === p) return [`def/t${m.jul}`, true];
  if (m.fase === 'juri') {
    if (p === m.reu || mudo(g, p) || (g.juri && g.juri['t' + m.jul] && g.juri['t' + m.jul][p])) return null;
    const s = sabe(g, p), q = m.reu, meu = g.ac && g.ac[r] && g.ac[r][p] === q; let c = meu ? .86 : .5;
    if (s.bom.has(q)) c = time(g, p) === 'assombracao' && rnd() < .25 ? .9 : .06; else if (s.ruim.has(q)) c = time(g, p) === 'assombracao' ? .8 : .98; else if (time(g, q) === 'assombracao') c += .12; else c -= .08;
    return [`juri/t${m.jul}/${p}`, rnd() < c ? 's' : 'n'];
  }
  if (m.fase === 'voto') { if (!votantes(g).includes(p) || (g.voto && g.voto[r] && g.voto[r][p])) return null; const t = placar(g), s = sabe(g, p), l = Object.keys(t).filter(q => q !== p && !s.bom.has(q)).sort((a, b) => t[b] - t[a]); return [`voto/${r}/${p}`, (l[0] && rnd() < .6 ? l[0] : suspeita(g, p, rnd)) || '-']; }
  return null;
}
