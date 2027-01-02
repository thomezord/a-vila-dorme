import { time, papel, vals, pids, vivo, par } from './regras.js';
import { LS } from './util.js';
const venceu = (g, p) => vals(g.fim && g.fim.quem).includes(p);
const seg = (g, p) => Object.values((g.priv && g.priv[p]) || {}).flatMap(vals);
export const CONQUISTAS = [
  { id: 'estreia', n: 'Puxou a cadeira', d: 'Terminar a primeira partida.', i: 'sanfona', c: () => true },
  { id: 'vila', n: 'Vila em paz', d: 'Vencer com a Vila.', i: 'sol', c: (g, p) => venceu(g, p) && time(g, p) === 'vila' },
  { id: 'bando', n: 'Noite de lua cheia', d: 'Vencer com as Assombrações.', i: 'lua', c: (g, p) => venceu(g, p) && time(g, p) === 'assombracao' },
  { id: 'lisa', n: 'Mentira lisa', d: 'Vencer como assombração sem sair da vila.', i: 'peixe', c: (g, p) => venceu(g, p) && time(g, p) === 'assombracao' && vivo(g, p) },
  { id: 'saci', n: 'Deu nó em todo mundo', d: 'Ser expulso como Saci.', i: 'pipa', c: (g, p) => papel(g, p) === 'saci' && venceu(g, p) },
  { id: 'saco', n: 'Saco cheio', d: 'Vencer como Homem do Saco.', i: 'pote', c: (g, p) => papel(g, p) === 'saco' && venceu(g, p) },
  { id: 'reza', n: 'Reza forte', d: 'Salvar alguém como Benzedeira.', i: 'flor', c: (g, p) => seg(g, p).some(i => i.k === 'salvou') },
  { id: 'carta', n: 'Não erra uma', d: 'Achar uma assombração de verdade nas cartas.', i: 'estrela', c: (g, p) => seg(g, p).some(i => i.k === 'carta' && i.v && time(g, i.p) === 'assombracao') },
  { id: 'mira', n: 'Boa pontaria', d: 'Levar uma assombração junto como Caçador.', i: 'chapeu', c: (g, p) => papel(g, p) === 'cacador' && vals(g.hist).some(h => h.k === 'tiro' && vals(h.l).some(q => time(g, q) === 'assombracao')) },
  { id: 'amor', n: 'Rio abaixo', d: 'Vencer como casal.', i: 'coracao', c: (g, p) => g.fim.time === 'casal' && (par(g) || []).includes(p) },
  { id: 'alem', n: 'Do outro lado', d: 'Vencer depois de já ter saído da vila.', i: 'jangada', c: (g, p) => venceu(g, p) && !vivo(g, p) && papel(g, p) !== 'saci' },
  { id: 'rodao', n: 'Rodão', d: 'Jogar com 12 pessoas ou mais.', i: 'boi', c: g => pids(g).filter(p => !g.j[p].bot).length >= 12 },
  { id: 'elenco', n: 'Coleção completa', d: 'Jogar com os 15 papéis.', i: 'viola', c: (g, p, e) => Object.keys(e.papeis || {}).length >= 15 },
];
/** Guarda a partida no histórico deste celular e devolve as conquistas novas. */
export function registrar(g, eu, tipo) {
  const e = LS.ler('hist', { n: 0, v: 0, times: {}, papeis: {}, conq: {}, ult: [] }), id = g.meta.criado + '-' + g.meta.partida;
  if (!g.j[eu] || e.ult.some(u => u.id === id)) return [];
  const t = time(g, eu), v = venceu(g, eu), x = papel(g, eu);
  e.n++; if (v) e.v++; e.times[t] = e.times[t] || [0, 0]; e.times[t][0]++; if (v) e.times[t][1]++; e.papeis[x] = (e.papeis[x] || 0) + 1;
  e.ult = [{ id, q: Date.now(), x, v, t: g.fim.time, n: pids(g).length, tipo }].concat(e.ult).slice(0, 30);
  const novas = CONQUISTAS.filter(c => !e.conq[c.id] && c.c(g, eu, e)); novas.forEach(c => { e.conq[c.id] = Date.now(); });
  LS.por('hist', e); return novas;
}
