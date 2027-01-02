// Narrador gravado, efeitos e trilha feitos na hora com Web Audio.
let ctx, mestre, trilha, efeitos, voz, amb = '', parar = null, indice = null, conf = { som: true, musica: true, fala: 'completa' }, tocando = null, avisa = () => {};
const buf = new Map();
/** Avisa a tela quando o narrador começa ou para de falar, para o botão de pular aparecer e sumir. */
export const aoFalar = f => { avisa = f; };
export const falando = () => !!tocando;
export function ajustar(c) { Object.assign(conf, c); if (mestre) mestre.gain.value = conf.som ? 1 : 0; if (!conf.musica) ambiente(''); }
// No iPhone, a chavinha de silêncio cala os efeitos. O celular que narra é exceção: a roda inteira precisa ouvir.
const sessao = t => { try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch (e) {} };
export async function acordar() {
  if (!ctx) { sessao('ambient');
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ctx = new A(); mestre = ctx.createGain(); mestre.gain.value = conf.som ? 1 : 0; mestre.connect(ctx.destination);
    const g = v => { const x = ctx.createGain(); x.gain.value = v; x.connect(mestre); return x; }; trilha = g(.34); efeitos = g(.8); voz = g(1);
    fetch('voz/indice.json').then(r => r.json()).then(j => { indice = j; }).catch(() => {});
    const a = amb; amb = ''; if (a) ambiente(a);
  }
  if (ctx.state !== 'running') try { await ctx.resume(); } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden && !tocando) ctx.suspend(); else ctx.resume(); });

async function carregar(nome) { const k = 'cordel/' + nome; if (buf.has(k)) return buf.get(k); const p = fetch(`voz/${k}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))); buf.set(k, p); p.catch(() => buf.delete(k)); return p; }
const baralho = {}, CURTA = /^(noite|sumi|paz|fim_|p_)/;
/** Sorteia sem repetir até todas as versões da fala terem tocado. */
function carta(chave, n) { let b = baralho[chave]; if (!b || !b.length) { const ant = b && b.ant; b = baralho[chave] = [...Array(n).keys()].sort(() => Math.random() - .5); if (n > 1 && b[0] === ant) b.push(b.shift()); } const i = b.shift(); b.ant = i; return i; }
/** Fala uma linha do narrador e devolve uma promessa que termina junto com ela (0 se foi pulada ou não tocou). `forca` ignora o narrador mudo. */
let pedido = 0;
export async function falar(chave, forca) {
  if (!ctx || !conf.som || !indice || !indice[chave] || (!forca && (conf.fala === 'muda' || (conf.fala === 'curta' && !CURTA.test(chave))))) return 0;
  const i = carta(chave, indice[chave]), vez = ++pedido;
  try {
    const b = await carregar(chave + i); if (vez !== pedido) return 0; calar(); pedido = vez; const s = ctx.createBufferSource(); s.buffer = b; s.connect(voz); tocando = s; avisa();
    trilha.gain.cancelScheduledValues(ctx.currentTime); trilha.gain.setTargetAtTime(.1, ctx.currentTime, .12);
    sessao('playback'); s.start(); return new Promise(ok => { s.onended = () => { const inteira = tocando === s; if (inteira) { tocando = null; avisa(); trilha.gain.setTargetAtTime(.34, ctx.currentTime, .5); } ok(inteira ? b.duration : 0); }; });
  } catch (e) { return 0; }
}
export function calar() { pedido++; if (tocando) { const s = tocando; tocando = null; try { s.stop(); } catch (e) {} trilha.gain.setTargetAtTime(.34, ctx.currentTime, .3); avisa(); } }
export function aquecer(l) { if (ctx && indice) l.forEach(k => { for (let i = 0; i < (indice[k] || 0); i++) carregar(k + i).catch(() => {}); }); }

/** Estrofe do "Aprenda a jogar", a partir de um ponto. Devolve { agora, para } ou null se não deu para tocar. */
export async function recita(nome, de = 0) {
  if (!ctx || !conf.som) return null; calar();
  try {
    const b = await Promise.race([carregar(nome), new Promise((_, no) => setTimeout(no, 6000))]); if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(ok => setTimeout(ok, 800))]); if (ctx.state !== 'running' || de >= b.duration) return null;
    const s = ctx.createBufferSource(), i = ctx.currentTime + .03; s.buffer = b; s.connect(voz); trilha.gain.cancelScheduledValues(ctx.currentTime); trilha.gain.setTargetAtTime(.1, ctx.currentTime, .12); sessao('playback'); s.start(i, de);
    return { agora: () => de + Math.max(0, ctx.currentTime - i), para() { try { s.stop(); } catch (e) {} trilha.gain.setTargetAtTime(.34, ctx.currentTime, .5); } };
  } catch (e) { return null; }
}
export const aquecerAula = i => { if (ctx && conf.som && i < 12) carregar('aula' + i).catch(() => {}); };

// ---- instrumentos ----
const env = (g, t, a, v, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function osc(tp, f, t, d, v, out, a = .006, f2) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tp; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, a, v, d); o.connect(g).connect(out); o.start(t); o.stop(t + a + d + .05); return o; }
let rb; function ruido(t, d, v, out, f = 2000, q = 1, tp = 'bandpass', f2) { if (!rb) { rb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const x = rb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = rb; s.loop = true; b.type = tp; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q; env(g, t, .008, v, d); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + .1); }
const zab = (t, v = 1, o = trilha) => { osc('sine', 118, t, .26, .9 * v, o, .003, 46); ruido(t, .03, .25 * v, o, 900, .8); };
const bac = (t, v = 1, o = trilha) => ruido(t, .05, .32 * v, o, 2600, 1.2);
const tri = (t, ab, v = 1, o = trilha) => { osc('sine', 5300, t, ab ? .34 : .05, .055 * v, o, .001); osc('sine', 7900, t, ab ? .22 : .04, .03 * v, o, .001); };
const pif = (t, f, d, v = 1, o = trilha) => { const a = osc('triangle', f, t, d, .16 * v, o, .03); const l = ctx.createOscillator(), g = ctx.createGain(); l.frequency.value = 5.5; g.gain.value = f * .008; l.connect(g).connect(a.frequency); l.start(t); l.stop(t + d + .1); ruido(t, d * .7, .012 * v, o, f * 2, 4); };
const ESC = [293.66, 329.63, 369.99, 415.3, 440, 493.88, 523.25, 587.33];

function loop(passo, dt) { let prox = ctx.currentTime + .08, i = 0, vivo = true; const f = () => { if (!vivo) return; while (prox < ctx.currentTime + .35) { passo(i++, prox); prox += dt; } id = setTimeout(f, 90); }; let id = setTimeout(f, 0); return () => { vivo = false; clearTimeout(id); }; }
function baiao(v = .8) {
  let frase = [], mot = () => { const l = []; let p = 4; for (let k = 0; k < 8; k++) { p = Math.max(0, Math.min(7, p + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)])); l.push(Math.random() < .22 ? -1 : p); } l[7] = [0, 4, 2][Math.floor(Math.random() * 3)]; return l; };
  let a = mot(), b = mot();
  return loop((i, t) => { const s = i % 8, bar = Math.floor(i / 8); if (s === 0) zab(t, v); if (s === 3) zab(t, v * .75); if (s === 6) bac(t, v * .6); if (s === 4) bac(t, v * .35); tri(t, s % 4 === 2, v * (s % 4 === 2 ? 1 : .55));
    if (bar % 16 === 0 && s === 0) { a = mot(); b = mot(); } const m = bar % 8; if (m >= 4) { const q = m % 4 === 3 ? b : a; const n = q[s]; if (n >= 0) pif(t, ESC[n] * 2, .15, v * .55); } if (s === 0) osc('triangle', [73.4, 73.4, 98, 110][m % 4], t, .3, .22 * v, trilha, .01); }, .134);
}
function noite() {
  let prox = 6; const p1 = loop((i, t) => { const s = i % 26; if (s < 3 || (s > 10 && s < 13)) { osc('sine', 4300 + (s % 2) * 90, t, .045, .022, trilha, .004); } if (s === 17 || s === 18) osc('sine', 3650, t, .05, .014, trilha, .004); if (i % 60 === 0) osc('sine', 55, t, 4.6, .12, trilha, 1.6); if (i === prox * 10) { uivo(.16, trilha); prox += 22 + Math.floor(Math.random() * 20); } }, .1); return p1;
}
function tensao() { return loop((i, t) => { const s = i % 8; if (s === 0) zab(t, .9); if (s === 1) zab(t, .5); if (s === 0 && i % 32 === 0) osc('sawtooth', 73.4, t, 3.4, .035, trilha, .8); }, .19); }
export function ambiente(n) { if (n === amb) return; amb = n; if (!ctx) return; if (parar) { parar(); parar = null; } if (!conf.musica || !n) return; parar = { dia: () => baiao(.62), noite, tensao, festa: () => baiao(1), sala: () => baiao(.5) }[n]?.() || null; }

function uivo(v = .5, o = efeitos) { const t = ctx.currentTime + .03, a = ctx.createOscillator(), b = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); a.type = 'sawtooth'; b.type = 'triangle'; f.type = 'lowpass'; f.frequency.value = 1100; [a, b].forEach((x, i) => { const m = i ? 1.004 : 1; x.frequency.setValueAtTime(250 * m, t); x.frequency.exponentialRampToValueAtTime(560 * m, t + .55); x.frequency.setValueAtTime(560 * m, t + 1.3); x.frequency.exponentialRampToValueAtTime(610 * m, t + 1.7); x.frequency.exponentialRampToValueAtTime(290 * m, t + 2.7); x.connect(f); x.start(t); x.stop(t + 2.9); }); const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5; lg.gain.value = 9; l.connect(lg); lg.connect(a.frequency); lg.connect(b.frequency); l.start(t); l.stop(t + 2.9); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * .5, t + .4); g.gain.setValueAtTime(v * .5, t + 1.6); g.gain.exponentialRampToValueAtTime(.0001, t + 2.8); const d = ctx.createDelay(1), dg = ctx.createGain(); d.delayTime.value = .27; dg.gain.value = .32; f.connect(g).connect(o); g.connect(d).connect(dg).connect(o); dg.connect(d); }
const FX = {
  toque: t => { ruido(t, .03, .3, efeitos, 1400, 2); osc('sine', 520, t, .05, .16, efeitos, .002, 300); },
  marca: t => { osc('triangle', 392, t, .09, .22, efeitos); osc('triangle', 587, t + .06, .12, .2, efeitos); },
  tira: t => osc('triangle', 330, t, .1, .18, efeitos, .004, 240),
  carimbo: t => { osc('sine', 130, t, .22, 1, efeitos, .002, 42); ruido(t, .09, .6, efeitos, 500, .7, 'lowpass'); },
  galo: t => { [[620, .12, 760], [780, .14, 820], [860, .5, 520]].forEach(([f, d, f2], i) => { const x = t + [0, .17, .36][i]; osc('sawtooth', f, x, d, .13, efeitos, .02, f2); osc('square', f * 1.5, x, d, .03, efeitos, .02, f2 * 1.5); }); },
  arrepio: t => { ruido(t, 1.8, .22, efeitos, 380, 3, 'bandpass', 1500); osc('sine', 880, t + .3, 1.2, .05, efeitos, .3, 660); },
  chute: t => { osc('sine', 700, t, .2, .2, efeitos, .01, 180); osc('sine', 120, t + .2, .25, 1, efeitos, .002, 40); ruido(t + .2, .12, .5, efeitos, 700, .7); },
  berlinda: t => { [0, .16, .32, .42, .52].forEach((d, i) => zab(t + d, .8 + i * .1, efeitos)); ruido(t + .66, .5, .3, efeitos, 5200, .8); },
  relogio: t => ruido(t, .03, .3, efeitos, 3000, 5),
  vitoria: t => { [4, 4, 5, 7, 5, 7].forEach((n, i) => pif(t + [0, .14, .28, .42, .7, .84][i], ESC[n] * 2, i === 5 ? .7 : .16, 2, efeitos)); [0, .28, .42, .84].forEach(d => zab(t + d, 1, efeitos)); for (let i = 0; i < 12; i++) tri(t + i * .1, i % 4 === 2, 2, efeitos); },
  derrota: t => { [5, 4, 2, 0].forEach((n, i) => pif(t + i * .26, ESC[n], .34, 1.6, efeitos)); zab(t + 1.05, 1, efeitos); },
  uivo: () => uivo(.6),
};
export function fx(n) { if (!ctx || !conf.som || !FX[n]) return; try { FX[n](ctx.currentTime + .01); } catch (e) {} }
export const pronto = () => !!ctx;
