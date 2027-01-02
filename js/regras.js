// Regras de A Vila Dorme: funções puras, sem tela e sem rede. O estado é um objeto simples.
import { PAPEIS, ORDEM } from './papeis.js';

export const vals = o => (o ? (Array.isArray(o) ? o.filter(x => x != null) : Object.values(o)) : []);
export const R = g => 'r' + g.meta.rodada;
export const pids = g => Object.keys(g.j || {}).filter(p => g.j[p] && g.j[p].nome).sort((a, b) => (g.j[a].ord || 0) - (g.j[b].ord || 0) || (a < b ? -1 : 1));
export const vivos = g => pids(g).filter(p => g.j[p].vivo);
export const papel = (g, p) => (g.j && g.j[p] && g.j[p].papel) || null;
export const time = (g, p) => { const r = papel(g, p); return r ? PAPEIS[r].time : null; };
export const nome = (g, p) => (g.j && g.j[p] ? g.j[p].nome : '?');
export const par = g => { const L = vals(g.par); return L.length === 2 ? L : null; };
export const vivo = (g, p) => !!(p && g.j[p] && g.j[p].vivo);
export const mudo = (g, p) => (g.mudos && g.mudos[R(g)] && g.mudos[R(g)][p]) || '';
export const limiar = n => Math.max(2, Math.ceil(n / 3));

export const REGRAS = { voto: 'juri', revela: 'nada', debate: 180, defesa: 40, arrepio: true, aberto: true, veTudo: false };
export const regras = g => Object.assign({}, REGRAS, g.regras || {});

const BASE = {
  4: ['lobo', 'cartomante'],
  5: ['lobo', 'cartomante', 'perna'],
  6: ['lobo', 'cartomante', 'curupira', 'perna'],
  7: ['lobo', 'cuca', 'cartomante', 'benzedeira', 'perna', 'cacador', 'fulozinha'],
  8: ['lobo', 'cuca', 'cartomante', 'benzedeira', 'perna', 'cacador', 'saci'],
  9: ['lobo', 'cuca', 'cartomante', 'benzedeira', 'perna', 'cacador', 'curupira', 'saci'],
  10: ['lobo', 'cuca', 'cartomante', 'benzedeira', 'perna', 'cacador', 'fulozinha', 'curupira', 'saci'],
  11: ['lobo', 'cuca', 'cartomante', 'benzedeira', 'perna', 'cacador', 'matinta', 'curupira', 'saci'],
  12: ['lobo', 'cuca', 'cartomante', 'perna', 'cacador', 'matinta', 'coveiro', 'curupira', 'saci', 'saco'],
  13: ['lobo', 'cuca', 'seco', 'cartomante', 'benzedeira', 'perna', 'cacador', 'fulozinha', 'matinta', 'coveiro', 'boto', 'saci'],
  14: ['lobo', 'cuca', 'seco', 'cartomante', 'benzedeira', 'perna', 'cacador', 'fulozinha', 'matinta', 'coveiro', 'boto', 'curupira', 'saci'],
  15: ['lobo', 'cuca', 'seco', 'cartomante', 'benzedeira', 'perna', 'cacador', 'fulozinha', 'matinta', 'coveiro', 'boto', 'saci'],
  16: ['lobo', 'cuca', 'seco', 'cartomante', 'benzedeira', 'perna', 'cacador', 'fulozinha', 'matinta', 'coveiro', 'boto', 'curupira', 'saci', 'saco'],
};
const conta = l => l.reduce((o, r) => (o[r] = (o[r] || 0) + 1, o), {});
/** Na estreia de uma roda, o Saci fica fora da sugestão: ele acaba a partida e confunde quem ainda está aprendendo. */
export function sugestao(n, estreia = false) {
  const k = Math.min(16, Math.max(4, n)), l = BASE[k];
  return conta(estreia ? l.filter(r => r !== 'saci') : l);
}
/** Elenco surpresa: a roda só fica sabendo que houve sorteio. Guardado como { surpresa: 1 } no lugar do elenco. */
export const surpresa = g => !!(g.elenco && g.elenco.surpresa);
/** Quantas assombrações podem cair no sorteio, do mínimo ao máximo. A vila vê esta faixa, nunca o número. */
export const faixaRuins = n => (n <= 5 ? [1, 1] : n <= 7 ? [1, 2] : n <= 9 ? [2, 2] : n <= 12 ? [2, 3] : n <= 14 ? [3, 3] : [3, 4]);
/** Papéis que podem cair numa roda de n pessoas. */
export const possiveis = n => ORDEM.filter(r => r !== 'morador' && n >= ({ saci: 6, boto: 8, saco: 9 }[r] || 0));
/** Sorteia quem existe na partida. Com mais assombração, a vila recebe mais poderes, para continuar tendo chance. */
export function sortearElenco(n, rnd = Math.random) {
  const pode = possiveis(n), [lo, hi] = faixaRuins(n), c = {}, tem = r => pode.includes(r) && !c[r];
  const a = lo + (hi > lo && rnd() < ({ 6: .4, 7: .6, 10: .25 }[n] || (n > 14 ? .3 : .5)) ? 1 : 0), muito = a === hi && hi > lo;
  c[['lobo', 'lobo', 'lobo', 'cuca', 'seco'][Math.floor(rnd() * 5)]] = 1;
  while (especiais(c) < a) { const r = ['lobo', 'cuca', 'seco'][Math.floor(rnd() * 3)]; if (r === 'lobo' || !c[r]) c[r] = (c[r] || 0) + 1; }
  if (tem('saci') && !(n < 8 && a > 1) && rnd() < .45) c.saci = 1;
  if (tem('saco') && !muito && !(c.saci && n < 12) && rnd() < .25) c.saco = 1;
  const v = n - especiais(c), calados = Math.floor(rnd() * ((muito || n >= 8 ? Math.max(1, Math.floor(v / 4)) : Math.floor(v / 2)) + 1));
  embaralha(pode.filter(r => PAPEIS[r].time === 'vila'), rnd).slice(0, v - calados).forEach(r => (c[r] = 1));
  return c;
}
export const elenco = g => (g.elenco && Object.keys(g.elenco).length ? g.elenco : sugestao(pids(g).length, !!regras(g).estreia));
export const especiais = c => ORDEM.filter(r => r !== 'morador').reduce((s, r) => s + (c[r] || 0), 0);
export function erroElenco(c, n) {
  if (n < 4) return `${(4 - n) > 1 ? 'Faltam' : 'Falta'} ${4 - n} para começar.`;
  if (n > 16) return 'A roda é de até 16 pessoas.';
  if (c.surpresa) return '';
  const a = ['lobo', 'cuca', 'seco'].reduce((s, r) => s + (c[r] || 0), 0);
  if (!a) return 'Precisa de pelo menos uma assombração.';
  if (especiais(c) > n) return `Tem ${especiais(c)} papéis para ${n} pessoas.`;
  if (a * 2 >= n) return 'Assombração demais para essa roda.';
  return '';
}
export function embaralha(a, rnd = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const LIMPA = ['noite', 'ac', 'dormir', 'juri', 'voto', 'tiro', 'ok', 'arr', 'par', 'priv', 'ult', 'hist', 'fim', 'mudos', 'est', 'saidas', 'def'];
function fase(g, f, agora, dur = 0) { g.meta.fase = f; g.meta.seq = (g.meta.seq || 0) + 1; g.meta.t0 = agora; g.meta.ate = dur ? agora + dur * 1000 : 0; }

export function comecar(g, rnd = Math.random, agora = Date.now(), fixo = null) {
  const ps = pids(g), sorteia = () => sortearElenco(ps.length, rnd); let c = surpresa(g) ? sorteia() : elenco(g);
  // Treino com papel escolhido: sorteia até ele cair, para não tirar o lugar de outro
  if (fixo && surpresa(g)) for (let i = 0; i < 300 && !Object.values(fixo).every(r => (r === 'morador' ? especiais(c) < ps.length : c[r])); i++) c = sorteia();
  let mon = []; ORDEM.forEach(r => { if (r !== 'morador') for (let i = 0; i < (c[r] || 0); i++) mon.push(r); });
  while (mon.length < ps.length) mon.push('morador');
  mon = embaralha(mon, rnd);
  if (fixo) Object.keys(fixo).forEach(p => { const i = ps.indexOf(p), k = mon.indexOf(fixo[p]); if (k < 0) mon[i] = fixo[p]; else [mon[i], mon[k]] = [mon[k], mon[i]]; });
  LIMPA.forEach(k => delete g[k]);
  ps.forEach((p, i) => { g.j[p].papel = mon[i]; g.j[p].vivo = true; delete g.j[p].saiu; });
  g.est = { remedio: true, feitico: true, nj: 0, cova: 0 }; g.hist = []; g.saidas = [];
  g.meta.rodada = 0; g.meta.partida = (g.meta.partida || 0) + 1; g.meta.reu = ''; g.meta.jul = 0; g.meta.cac = ''; g.meta.depois = '';
  fase(g, 'folheto', agora);
  return g;
}
export function voltarSala(g, agora = Date.now()) {
  Object.keys((g.est && g.est.foi) || {}).forEach(p => { delete g.j[p]; });
  LIMPA.forEach(k => delete g[k]);
  pids(g).forEach(p => { delete g.j[p].papel; delete g.j[p].vivo; delete g.j[p].saiu; });
  g.meta.rodada = 0; fase(g, 'sala', agora); return g;
}

function hist(g, k, d = {}) { g.hist = vals(g.hist); g.hist.push(Object.assign({ r: g.meta.rodada, k }, d)); }
function ult(g, tipo, d) { g.ult = Object.assign({ id: g.meta.seq + '-' + tipo, tipo, r: g.meta.rodada }, d); }
function segredo(g, p, item) { g.priv = g.priv || {}; g.priv[p] = g.priv[p] || {}; const l = vals(g.priv[p][R(g)]); l.push(item); g.priv[p][R(g)] = l; }

function tirar(g, lista, como) {
  const fora = [];
  const sai = (p, c) => { if (vivo(g, p)) { g.j[p].vivo = false; g.j[p].saiu = { r: g.meta.rodada, como: c }; fora.push(p); } };
  lista.forEach(p => sai(p, como));
  const L = par(g);
  if (L) for (const [a, b] of [[L[0], L[1]], [L[1], L[0]]]) if (!vivo(g, a) && vivo(g, b)) sai(b, 'amor');
  g.saidas = vals(g.saidas).concat(fora);
  return fora;
}
export function vitoria(g) {
  const V = vivos(g); if (!V.length) return 'ninguem';
  const L = par(g);
  if (L && V.length === 2 && V.includes(L[0]) && V.includes(L[1]) && time(g, L[0]) !== time(g, L[1])) return 'casal';
  const a = V.filter(p => time(g, p) === 'assombracao').length, s = V.some(p => papel(g, p) === 'saco');
  if (!a && !s) return 'vila';
  if (s && V.length <= 2) return 'saco';
  if (a && !s && a >= V.length - a) return 'assombracao';
  return '';
}
function encerrar(g, t, agora, quem) {
  const e = g.est && g.est.saci;
  g.fim = { time: t, quem: (quem || pids(g).filter(p => t === 'casal' ? par(g).includes(p) : t === 'saci' || t === 'saco' ? papel(g, p) === t : time(g, p) === t)).concat(e && t !== 'saci' ? [e] : []) };
  if (g.regras && g.regras.estreia) g.regras.estreia = false;
  hist(g, 'fim', { t }); fase(g, 'fim', agora); return true;
}
function seguir(g, fora, prox, agora) {
  const c = fora.find(p => papel(g, p) === 'cacador');
  if (c && !g.est.tiro && vivos(g).length) { g.est.tiro = true; g.meta.cac = c; g.meta.depois = prox; fase(g, 'tiro', agora); return true; }
  const v = vitoria(g); if (v) return encerrar(g, v, agora);
  if (prox === 'noite') return anoitecer(g, agora);
  g.est.nj = 0; delete g.est.livres; g.est.resta = 0;
  fase(g, 'dia', agora, regras(g).debate); return true;
}
function anoitecer(g, agora) { g.meta.rodada += 1; g.meta.reu = ''; fase(g, 'noite', agora); return true; }
function topo(t, rnd) { const k = Object.keys(t); if (!k.length) return ''; const m = Math.max(...k.map(x => t[x])), l = k.filter(x => t[x] === m); return l[Math.floor(rnd() * l.length)]; }

// O que cada pessoa pode fazer à noite. Serve para a tela, para os robôs e para a conferência.
export function acaoNoite(g, p) {
  const r = papel(g, p), V = vivos(g), e = g.est || {}, outros = V.filter(x => x !== p);
  if (time(g, p) === 'assombracao') {
    const al = V.filter(x => time(g, x) !== 'assombracao');
    return { tipo: 'bando', titulo: 'Quem some esta noite?', alvos: al, extra: r === 'cuca' ? { titulo: 'E quem vai dormir?', alvos: al.filter(x => x !== e.cuca) } : null };
  }
  if (r === 'boto' && !par(g) && !e.semPar) return { tipo: 'par', titulo: PAPEIS.boto.noite, alvos: V, n: 2 };
  if (r === 'benzedeira') return { tipo: 'um', titulo: PAPEIS.benzedeira.noite, alvos: V.filter(x => x !== e.benz) };
  if (r === 'perna') return { tipo: 'um', titulo: PAPEIS.perna.noite, alvos: outros.filter(x => x !== e.perna) };
  if (r === 'matinta' && (e.remedio || e.feitico)) return { tipo: 'frascos', titulo: PAPEIS.matinta.noite, alvos: V, remedio: !!e.remedio, feitico: !!e.feitico };
  if (['cartomante', 'fulozinha', 'saco'].includes(r)) return { tipo: 'um', titulo: PAPEIS[r].noite, alvos: outros };
  return { tipo: 'palpite', titulo: 'De quem você desconfia?', alvos: outros };
}

function resolverNoite(g, rnd, agora) {
  const rg = regras(g), r = R(g), A = (g.noite && g.noite[r]) || {}, e = g.est, V = vivos(g);
  const quem = x => V.find(p => papel(g, p) === x), at = p => (p && A[p]) || {};
  const cuca = quem('cuca'); let dorme = at(cuca).b || ''; if (!vivo(g, dorme) || dorme === e.cuca) dorme = ''; e.cuca = dorme;
  const visitas = {}, visita = (p, a) => { if (p && a && p !== a) (visitas[a] = visitas[a] || []).push(p); };
  const usa = x => { const p = quem(x); if (!p) return null; const a = A[p]; if (!a) return null; const alvo = vivo(g, a.a) ? a.a : ''; if (p === dorme) { if (alvo) segredo(g, p, { k: 'dormiu' }); return null; } return Object.assign({ p }, a, { a: alvo }); };
  // o bando
  const bando = V.filter(p => time(g, p) === 'assombracao'), t = {};
  bando.forEach(p => { const a = at(p).a; if (vivo(g, a) && time(g, a) !== 'assombracao') t[a] = (t[a] || 0) + 1; });
  const alvo = topo(t, rnd);
  if (alvo) visita(bando.filter(p => at(p).a === alvo).sort((a, b) => (papel(g, a) === 'lobo' ? 0 : 1) - (papel(g, b) === 'lobo' ? 0 : 1))[0], alvo);
  if (dorme) visita(cuca, dorme);
  // a vila
  const bz = usa('benzedeira'); let prot = []; if (bz && bz.a && bz.a !== e.benz) { prot.push(bz.a); visita(bz.p, bz.a); } e.benz = bz ? bz.a : '';
  const mt = usa('matinta'); let feit = '';
  if (mt && mt.a && mt.f === 'r' && e.remedio) { e.remedio = false; prot.push(mt.a); visita(mt.p, mt.a); }
  if (mt && mt.a && mt.f === 'f' && e.feitico) { e.feitico = false; feit = mt.a; visita(mt.p, mt.a); }
  const sc = usa('saco'); const ensaca = sc && sc.a ? sc.a : ''; if (ensaca) visita(sc.p, ensaca);
  const pn = usa('perna'); let chute = ''; if (pn && pn.a && pn.a !== e.perna) { chute = pn.a; visita(pn.p, chute); } e.perna = chute;
  if (!par(g) && !e.semPar) { const bo = usa('boto'); if (bo && bo.a && vivo(g, bo.b) && bo.a !== bo.b) { g.par = [bo.a, bo.b]; visita(bo.p, bo.a); visita(bo.p, bo.b); g.par.forEach((x, i) => segredo(g, x, { k: 'par', p: g.par[1 - i] })); } }
  const ct = usa('cartomante'); if (ct && ct.a) { visita(ct.p, ct.a); segredo(g, ct.p, { k: 'carta', p: ct.a, v: !!PAPEIS[papel(g, ct.a)].vista }); }
  const fz = usa('fulozinha'); if (fz && fz.a) segredo(g, fz.p, { k: 'visita', p: fz.a, q: embaralha(visitas[fz.a] || [], rnd) });
  // quem sai
  const sai = [];
  if (alvo && !prot.includes(alvo)) sai.push(alvo);
  if (ensaca && !prot.includes(ensaca) && !sai.includes(ensaca)) sai.push(ensaca);
  if (feit && !sai.includes(feit)) sai.push(feit);
  if (bz && bz.a && (bz.a === alvo || bz.a === ensaca)) { segredo(g, bz.p, { k: 'salvou', p: bz.a }); hist(g, 'salvou', { p: bz.a, q: bz.p }); }
  const fora = tirar(g, sai, 'noite');
  const m = {}; if (vivo(g, chute)) m[chute] = 'chute';
  g.mudos = g.mudos || {}; g.mudos[r] = m;
  // assombração de quem já saiu
  let arrepio = '';
  if (rg.arrepio && !rg.veTudo) { const l = Object.keys(g.arr || {}).filter(p => !vivo(g, p) && !fora.includes(p) && vivo(g, g.arr[p])); if (l.length) { arrepio = g.arr[l[Math.floor(rnd() * l.length)]]; hist(g, 'arrepio', { p: arrepio }); } }
  delete g.arr;
  const cv = quem('coveiro'), novos = vals(g.saidas).slice(e.cova || 0); e.cova = vals(g.saidas).length;
  if (cv && novos.length) { if (cv === dorme) segredo(g, cv, { k: 'dormiu' }); else segredo(g, cv, { k: 'cova', l: novos.map(p => ({ p, x: papel(g, p) })) }); }
  hist(g, 'noite', { l: fora }); if (vivo(g, chute)) hist(g, 'chute', { p: chute });
  ult(g, 'noite', { fora, arrepio, mudos: Object.keys(m).map(p => ({ p, c: m[p] })) });
  return seguir(g, fora, 'dia', agora);
}

/** Alguém foi embora de verdade, no meio da história: sai sem morrer, sem tiro do Caçador e sem levar o par. Ainda no folheto, a roda volta para a sala, porque o elenco mudou. */
export function foiEmbora(g, p, agora = Date.now()) {
  const m = g.meta; if (!g.j[p]) return false;
  if (m.fase === 'sala') { delete g.j[p]; return true; }
  if (m.fase === 'folheto') { delete g.j[p]; voltarSala(g, agora); return true; }
  const e = g.est = g.est || {}; e.foi = Object.assign({}, e.foi, { [p]: true }); if (m.fase === 'fim') return true;
  if (!vivo(g, p)) { if (m.fase === 'tiro' && m.cac === p) g.tiro = { [p]: '-' }; return true; }
  g.j[p].vivo = false; g.j[p].saiu = { r: m.rodada, como: 'saida' }; g.saidas = vals(g.saidas).concat(p); hist(g, 'foi', { p });
  if (par(g) && par(g).includes(p)) { delete g.par; e.semPar = true; }
  const A = (g.noite && g.noite[R(g)]) || {}; if (m.fase === 'noite') Object.keys(A).forEach(q => { if (A[q] && (A[q].a === p || A[q].b === p)) delete A[q]; }); // quem tinha escolhido essa pessoa escolhe de novo
  const v = m.fase !== 'tiro' && vitoria(g); if (v) return encerrar(g, v, agora);
  if (m.reu === p) { m.reu = ''; fase(g, 'dia', agora, e.resta || 0); }
  return true;
}

export const jurados = g => vivos(g).filter(p => p !== g.meta.reu && !mudo(g, p));
export const votantes = g => vivos(g).filter(p => !mudo(g, p));
export function placar(g) { // acusações do dia
  const t = {}, ac = (g.ac && g.ac[R(g)]) || {};
  vivos(g).forEach(p => { const a = ac[p]; if (a && !mudo(g, p) && vivo(g, a) && !(g.est.livres && g.est.livres[a])) t[a] = (t[a] || 0) + 1; });
  return t;
}
export const querDormir = g => { const d = (g.dormir && g.dormir[R(g)]) || {}; return vivos(g).filter(p => d[p]).length; };

/** Avança uma etapa se ela estiver completa. Devolve true quando algo mudou. `forcar` ignora quem não respondeu. */
export function avancar(g, rnd = Math.random, agora = Date.now(), forcar = false) {
  const m = g && g.meta; if (!m) return false;
  const V = vivos(g), rg = regras(g), tempo = m.ate && agora >= m.ate;
  if (m.fase === 'folheto') { if (forcar || pids(g).every(p => g.ok && g.ok[p])) return anoitecer(g, agora); return false; }
  if (m.fase === 'noite') { const A = (g.noite && g.noite[R(g)]) || {}; if (forcar || V.every(p => A[p])) return resolverNoite(g, rnd, agora); return false; }
  if (m.fase === 'tiro') {
    const t = g.tiro && g.tiro[m.cac]; if (!t && !forcar) return false;
    const a = t && t !== '-' && vivo(g, t) ? t : ''; const fora = a ? tirar(g, [a], 'tiro') : [];
    hist(g, 'tiro', { q: m.cac, l: fora }); ult(g, 'tiro', { q: m.cac, fora }); const prox = m.depois; m.depois = ''; return seguir(g, fora, prox, agora);
  }
  if (m.fase === 'dia') {
    if (rg.voto === 'direto') {
      const n = querDormir(g); if (n * 2 >= V.length || tempo || forcar) { fase(g, 'voto', agora); return true; } return false;
    }
    const t = placar(g), lim = limiar(V.length), alto = Object.keys(t).filter(p => t[p] >= lim).sort((a, b) => t[b] - t[a])[0];
    if (alto) { g.est.resta = m.ate ? Math.max(45, Math.round((m.ate - agora) / 1000)) : 0; m.reu = alto; m.jul = (m.jul || 0) + 1; g.est.nj = (g.est.nj || 0) + 1; hist(g, 'reu', { p: alto }); fase(g, 'berlinda', agora, rg.defesa); return true; }
    if (querDormir(g) * 2 > V.length || tempo || forcar) { hist(g, 'vazio'); ult(g, 'vazio', { fora: [] }); return seguir(g, [], 'noite', agora); }
    return false;
  }
  if (m.fase === 'berlinda') { if (tempo || forcar || (g.def && g.def['t' + m.jul])) { fase(g, 'juri', agora); return true; } return false; }
  if (m.fase === 'juri') {
    const J = (g.juri && g.juri['t' + m.jul]) || {}, js = jurados(g);
    if (!forcar && !js.every(p => J[p])) return false;
    const s = js.filter(p => J[p] === 's'), n = js.filter(p => J[p] === 'n'), x = js.filter(p => !['s', 'n'].includes(J[p])), reu = m.reu, saiu = s.length > n.length;
    const d = rg.aberto ? { s, n, x } : { ns: s.length, nn: n.length, nx: x.length };
    if (saiu && papel(g, reu) === 'saci') { const fora = tirar(g, [reu], 'voto'); hist(g, 'juri', { p: reu, l: fora }); hist(g, 'saci', { p: reu }); g.est.saci = reu; ult(g, 'juri', Object.assign({ reu, saiu, fora, saci: true }, d)); m.reu = ''; return encerrar(g, 'saci', agora, [reu]); }
    const fora = saiu ? tirar(g, [reu], 'voto') : [];
    hist(g, saiu ? 'juri' : 'fica', { p: reu, l: fora }); ult(g, 'juri', Object.assign({ reu, saiu, fora }, d)); m.reu = '';
    if (saiu) return seguir(g, fora, 'noite', agora);
    g.est.livres = g.est.livres || {}; g.est.livres[reu] = true;
    if (g.est.nj >= 3) return seguir(g, [], 'noite', agora);
    if (g.ac && g.ac[R(g)]) Object.keys(g.ac[R(g)]).forEach(p => { if (g.ac[R(g)][p] === reu) delete g.ac[R(g)][p]; });
    fase(g, 'dia', agora, g.est.resta || 0); return true;
  }
  if (m.fase === 'voto') {
    const X = (g.voto && g.voto[R(g)]) || {}, vs = votantes(g); if (!forcar && !vs.every(p => X[p])) return false;
    const t = {}; vs.forEach(p => { const a = X[p]; if (a) { const k = a === '-' || !vivo(g, a) ? '-' : a; t[k] = (t[k] || 0) + 1; } });
    const mx = Math.max(0, ...Object.values(t)), l = Object.keys(t).filter(k => t[k] === mx), reu = l.length === 1 && l[0] !== '-' ? l[0] : '';
    const sai = reu ? [reu] : [];
    const d = { reu, saiu: !!reu, placar: t }; if (rg.aberto) d.quem = Object.fromEntries(vs.map(p => [p, X[p] || '-']));
    const saci = sai.find(p => papel(g, p) === 'saci');
    const fora = sai.length ? tirar(g, sai, 'voto') : [];
    hist(g, reu ? 'juri' : 'vazio', { p: reu, l: fora }); if (saci) { g.est.saci = saci; d.saci = true; hist(g, 'saci', { p: saci }); }
    ult(g, 'voto', Object.assign(d, { fora }));
    if (saci) return encerrar(g, 'saci', agora, [saci]);
    return seguir(g, fora, 'noite', agora);
  }
  return false;
}
/** Quem ainda falta responder na etapa atual. */
export function faltam(g) {
  const m = g.meta, V = vivos(g);
  if (m.fase === 'folheto') return pids(g).filter(p => !(g.ok && g.ok[p]));
  if (m.fase === 'noite') { const A = (g.noite && g.noite[R(g)]) || {}; return V.filter(p => !A[p]); }
  if (m.fase === 'tiro') return g.tiro && g.tiro[m.cac] ? [] : [m.cac];
  if (m.fase === 'berlinda') return [m.reu];
  if (m.fase === 'juri') { const J = (g.juri && g.juri['t' + m.jul]) || {}; return jurados(g).filter(p => !J[p]); }
  if (m.fase === 'voto') { const X = (g.voto && g.voto[R(g)]) || {}; return votantes(g).filter(p => !X[p]); }
  return [];
}
/** Destaques do fim da partida. */
export function destaques(g) {
  const ps = pids(g), ac = {}, certo = {}, d = [];
  Object.values(g.ac || {}).forEach(o => Object.entries(o || {}).forEach(([p, a]) => { if (g.j[a]) { ac[a] = (ac[a] || 0) + 1; if (time(g, a) === 'assombracao' && time(g, p) !== 'assombracao') certo[p] = (certo[p] || 0) + 1; } }));
  Object.values(g.voto || {}).forEach(o => Object.entries(o || {}).forEach(([p, a]) => { if (g.j[a]) { ac[a] = (ac[a] || 0) + 1; if (time(g, a) === 'assombracao' && time(g, p) !== 'assombracao') certo[p] = (certo[p] || 0) + 1; } }));
  const mx = (o, l = Object.keys(o)) => l.sort((a, b) => (o[b] || 0) - (o[a] || 0))[0];
  const ruins = ps.filter(p => time(g, p) === 'assombracao' && vivo(g, p)).sort((a, b) => (ac[a] || 0) - (ac[b] || 0));
  if (ruins[0]) d.push({ t: 'Melhor mentira', p: ruins[0], s: ac[ruins[0]] ? `Só ${ac[ruins[0]]} ${ac[ruins[0]] > 1 ? 'dedos apontados' : 'dedo apontado'}` : 'Ninguém desconfiou' });
  const c = mx(certo); if (c) d.push({ t: 'Faro fino', p: c, s: `Acusou assombração ${certo[c]} ${certo[c] > 1 ? 'vezes' : 'vez'}` });
  const inoc = mx(ac, Object.keys(ac).filter(p => time(g, p) === 'vila')); if (inoc) d.push({ t: 'Cara de culpa', p: inoc, s: `${ac[inoc]} ${ac[inoc] > 1 ? 'acusações' : 'acusação'} sem dever nada` });
  const sv = vals(g.hist).filter(h => h.k === 'salvou'); if (sv.length) d.push({ t: 'Reza forte', p: sv[0].q, s: `Salvou ${sv.map(h => nome(g, h.p)).join(' e ')}` });
  return d;
}
