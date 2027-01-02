import * as L from './regras.js';
import { PAPEIS, SIMBOLOS, CORES } from './papeis.js';
import * as T from './telas.js';
import { esc, LS, sorteia, um, pintar } from './util.js';
import { memoria, canal, firebaseRede } from './rede.js';
import { jogada } from './robos.js';
import { registrar } from './conquistas.js';
import { cartaz } from './cartaz.js';
import * as Som from './som.js';
import * as N from './nativo.js';
import * as E from './estudio.js';
import * as Aula from './aula.js';

const q = new URLSearchParams(location.search), TESTE = q.get('rede') === 'canal', ap = document.getElementById('app');
const vals = L.vals, NOMES = ['Zefa', 'Tonho', 'Ciça', 'Biu', 'Nena', 'Chico', 'Rosa', 'Dão', 'Lia', 'Juca', 'Marlene', 'Neco', 'Socorro', 'Pedrinho', 'Graça'];
const sufixo = q.get('eu') ? '_' + q.get('eu') : '';
let eu = LS.ler('eu' + sufixo); if (!eu) { eu = 'p' + sorteia(9); LS.por('eu' + sufixo, eu); }
const VERSAO = '2027-01-02' + (N.NO_APP ? ' app' : '');
const nova = () => ({ sel: [], sel2: '', frasco: '', troca: false, viu: false, cad: '', segura: null, aberto: null });
const X = window.__uivo = {
  tela: 'inicio', modo: '', code: '', g: null, eu, ui: nova(), rede: null, ocupado: false, erro: '', digitado: '', demora: false, nomes: LS.ler('nomes', ['', '', '', '', '', '']), tr: { n: 8, papel: '', sur: '' },
  tipo: 'sugestao', mandou: '', perfil: LS.ler('perfil' + sufixo) || { nome: '', sim: um(SIMBOLOS), cor: um(CORES) },
  conf: Object.assign({ som: true, musica: true, fala: 'completa', narra: 'auto', vibra: true, grande: matchMedia('(min-width:1px)').matches && false, calmo: matchMedia('(prefers-reduced-motion: reduce)').matches }, LS.ler('conf', {})),
  jaOpinou: () => !!X.g && LS.ler('opinou') === partida(), dono: () => !!X.g && (X.modo === 'umso' || X.g.meta.dono === X.eu), volta: '',
  relogio: () => X.g && X.g.meta.ate && X.g.meta.fase === 'dia' ? `<div class="reloj rl" data-ate="${X.g.meta.ate}"></div>` : '',
};
Som.ajustar(X.conf); Som.aoFalar(() => p2()); X.falando = Som.falando; X.narra = () => narrando();
/** Quem decide pela roda: quem abriu ou, se o celular dessa pessoa caiu há mais de 10 segundos, a primeira pessoa presente. */
let semDono = 0; X.manda = () => X.dono() || (X.modo === 'mesa' && semDono > 0 && Date.now() - semDono > 10000 && lider());
const igual = n => n.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), repetido = (g, n) => L.pids(g).some(p => p !== eu && igual(g.j[p].nome) === igual(n)), avisoNome = n => `Já tem ${n} nesta roda. Use um apelido ou o sobrenome.`;
 let abertura = false;
const agora = () => (X.rede ? X.rede.agora() : Date.now());
const vibra = p => { if (X.conf.vibra && N.IPHONE) return N.vibra(p); if (X.conf.vibra && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };
/** Dentro do app do iPhone a área de transferência nova não existe; esta serve para os dois. */
const copiaAntiga = t => { const x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.append(x); x.focus(); x.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} x.remove(); return ok ? Promise.resolve() : Promise.reject(); };
const casa = () => (N.NO_APP ? N.SITE : location.origin + location.pathname), link = () => casa() + '#r=' + X.code;
const narrando = () => X.conf.narra === 'sim' || (X.conf.narra === 'auto' && (X.modo !== 'mesa' || (X.dono() && !(X.g && X.g.meta.tv))));
const falar = k => (narrando() ? Som.falar(k) : Promise.resolve(0)), fx = k => narrando() && Som.fx(k), amb = k => Som.ambiente(narrando() ? k : '');

// ---------- pintura ----------
function tela() {
  const g = X.g; if (X.tela !== 'jogo') return (T[X.tela === 'tv' ? 'tvCodigo' : X.tela] || T.inicio)(X);
  if (!g) return `<main class="pg cen espera-g"><img class="logo" src="img/cenas/logo-vila.webp" alt="A Vila Dorme"><p class="gr">Chegando na vila…</p></main>`;
  if (X.modo === 'tv' && g.meta.fase !== 'fora') return T.tv(X);
  const f = g.meta.fase;
  if (f === 'sala') return X.modo === 'umso' || (g.j[X.eu] && g.j[X.eu].nome) ? T.sala(X) : T.entrar(X);
  if (X.modo === 'umso') {
    if (f === 'folheto' || f === 'noite') { const p = vez(); if (!p) return ''; if (X.ui.aberto !== p) return T.passa(X, p); return f === 'folheto' ? T.abrirFolheto(X, p) : L.vivo(g, p) ? T.noite(X, p) : T.fantasma(X, p); }
    return { dia: T.dia, berlinda: T.berlinda, juri: T.berlinda, voto: T.voto, tiro: T.tiro, fim: T.fim }[f](X, null);
  }
  if (!g.j[X.eu] || !g.j[X.eu].papel) return `<div class="tela noite"><main class="pg cen"><img class="logo" src="img/cenas/logo-vila.webp" alt="A Vila Dorme"><h1>A história já começou</h1><p class="gr">Assim que esta partida acabar, você entra na próxima.</p><button class="bt papel" data-a="sair"><span>Sair</span></button></main></div>`;
  if (f === 'fim') return T.fim(X);
  if (f === 'folheto') return T.abrirFolheto(X, X.eu);
  if (f === 'tiro') return T.tiro(X, X.eu);
  if (!L.vivo(g, X.eu)) return T.fantasma(X, X.eu);
  return { noite: T.noite, dia: T.dia, berlinda: T.berlinda, juri: T.berlinda, voto: T.voto }[f](X, X.eu);
}
let chave = '';
function pinta() {
  const g = X.g, k = X.tela + (X.tela === 'jogo' && g ? g.meta.seq + (X.modo === 'umso' ? X.ui.aberto + vez() : '') : ''), mudou = k !== chave; chave = k;
  document.body.className = [X.conf.grande && 'grande', X.conf.calmo && 'calmo', X.modo === 'tv' && X.tela === 'jogo' && 'na-tv'].filter(Boolean).join(' ');
  pintar(ap, `<div class="palco-g" data-k="${esc(k)}" ${(X.tela === 'jogo' && (X.ui.cena || X.ui.festaOn)) || X.ui.papel || X.ui.menu ? 'inert' : ''}>${tela()}</div>${X.tela === 'jogo' && X.ui.cena ? T.cena(X) : ''}${X.tela === 'jogo' && X.ui.festaOn ? T.festa(X) : ''}${X.tela === 'jogo' && !X.ui.papel && !X.ui.menu && Som.falando() ? T.narrando() : ''}${X.ui.papel ? T.detalhe(X) : ''}${X.ui.menu ? T.menu(X) : ''}${X.g && X.mudou && X.tela !== 'jogo' ? T.mudou(X) : ''}${X.aviso ? `<div class="torrada" data-k="tor">${esc(X.aviso)}</div>` : ''}`);
  if (mudou) window.scrollTo(0, 0);
  aula(); qr(); tique();
}
/** Liga e desliga o folheto do "Aprenda a jogar" conforme a tela. */
function aula() {
  const e = X.tela === 'aprenda' && document.getElementById('aula');
  if (e) { if (!Aula.ativa()) acordado(); Aula.monta(e, { amb: Som.ambiente, ligado: X.conf.som }); } else if (Aula.ativa()) { Aula.para(); if (X.g) entrouAmb(); else { Som.ambiente(''); if (N.NO_APP) N.acorda(false); } }
}
let pend = false; const jaPinta = () => { if (pend) { pend = false; pinta(); } }, p2 = () => { if (!pend) { pend = true; requestAnimationFrame(jaPinta); setTimeout(jaPinta, 120); } };
let tAviso; function aviso(t) { X.aviso = t; p2(); clearTimeout(tAviso); tAviso = setTimeout(() => { X.aviso = ''; p2(); }, 2600); }
async function qr() {
  const e = document.getElementById('qr'); if (!e || e.dataset.vivo === X.code) return; e.dataset.vivo = X.code;
  if (!window.qrcode) await new Promise(ok => { const s = document.createElement('script'); s.src = 'lib/qrcode.js'; s.onload = ok; s.onerror = ok; document.head.append(s); });
  if (!window.qrcode) return; const c = window.qrcode(0, 'M'); c.addData(link()); c.make(); const n = c.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (c.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  e.innerHTML = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="QR code da roda"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#f6e6c4"/><path d="${d}" fill="#180e12"/></svg>`;
}

// ---------- ligação com a partida ----------
let solta = null, presente = null, faseAntes = '', seq = -1, ultVisto = null, primeiro = true;
function ligar(rede, code, modo) {
  desligar(); X.rede = rede; X.code = code; X.modo = modo; X.tela = 'jogo'; X.g = null; X.ui = nova(); X.mudou = ''; semDono = 0; faseAntes = ''; seq = -1; ultVisto = null; primeiro = true;
  solta = rede.assinar(code, chegou, modo === 'tv' ? 'tv' : X.eu); acordado(); p2();
}
function desligar() { if (N.NO_APP && X.g) N.acorda(false); if (solta) solta(); if (presente) presente(); solta = presente = null; X.rede = null; X.g = null; X.modo = ''; clearTimeout(tCena); Som.ambiente(''); Som.calar(); }
function chegou(g) {
  if (!g || !g.meta) { if (X.g || !primeiro) { desligar(); X.code = ''; X.tela = 'inicio'; X.volta = ''; aviso('Essa roda já fechou.'); } else { X.erro = 'Não achei essa roda.'; X.tela = 'entrar'; X.code = ''; desligar(); X.tela = 'entrar'; } return p2(); }
  g.j = g.j || {}; X.g = g; const m = g.meta;
  if (X.modo === 'mesa' && !presente && g.j[X.eu]) presente = X.rede.presenca(X.code, `j/${X.eu}/on`);
  if (X.modo === 'tv' && !presente && m.fase !== 'fora') presente = X.rede.presenca(X.code, 'meta/tv');
  if (m.seq !== seq) {
    const abriu = primeiro, vinha = faseAntes; faseAntes = m.fase;
    // Começou a partida: todo mundo volta para a roda. No meio dela, ou escrevendo um recado, só um aviso.
    if (X.tela !== 'jogo' && !abriu) { if (X.tela === 'aprenda' || (vinha === 'sala' && X.tela !== 'opiniao')) { X.tela = 'jogo'; Aula.para(); } else X.mudou = vinha === 'sala' ? 'A partida começou!' : m.fase === 'fim' ? 'A história acabou!' : 'A vila mudou.'; }
    if (vinha === 'folheto' && m.fase === 'sala') aviso('Alguém foi embora, ou a partida foi encerrada. Dá para começar de novo.');
    seq = m.seq; Som.calar(); const segura = X.ui.segura; X.ui = Object.assign(nova(), { menu: false, novas: X.ui.novas, segura: null }); X.demora = false; proximo.clear(); falouTempo = false;
    if (m.fase === 'sala') { X.ui.novas = null; }
    if (g.ult && g.ult.id !== ultVisto && !abriu) { ultVisto = g.ult.id; abrirCena(g.ult); } else { ultVisto = g.ult ? g.ult.id : null; entrou(abriu); }
  }
  primeiro = false; p2(); agendar();
}
/** Som e narração ao entrar numa fase, depois que as cenas terminam. */
function entrou(calado) {
  const g = X.g, m = g.meta, f = m.fase;
  amb({ sala: 'sala', folheto: 'noite', noite: 'noite', dia: 'dia', berlinda: 'tensao', juri: 'tensao', voto: 'tensao', tiro: 'tensao', fim: '' }[f] || '');
  if (f === 'fim') return aoFim(calado); if (calado) return;
  if (f !== 'sala') vibra(f === 'berlinda' && m.reu === X.eu ? [80, 60, 80, 60, 200] : 40);
  if (f === 'folheto') { fx('uivo'); if (!abertura) { setTimeout(() => { if (Som.falando()) abertura = true; }, 900); falar('abre').then(d => { if (d && X.g && X.g.meta.fase === 'folheto') falar(X.modo === 'umso' ? 'passa' : 'folheto'); }); } Som.aquecer(['noite1', 'sumiu', 'paz', 'debate', 'berlinda', 'julgar']); }
  if (f === 'noite') { fx('uivo'); setTimeout(() => X.g && X.g.meta.fase === 'noite' && falar(m.rodada === 1 ? 'noite1' : 'noite'), 1300); }
  if (f === 'dia' && !(g.ult && g.ult.tipo === 'juri' && g.ult.r === m.rodada)) falar('debate');
  if (f === 'berlinda') { fx('berlinda'); setTimeout(() => falar('berlinda'), 700); }
  if (f === 'juri') falar('julgar'); if (f === 'voto') { fx('berlinda'); falar('votar'); } if (f === 'tiro') falar('cacador');
}

// ---------- cenas ----------
let tCena = 0;
function abrirCena(u) {
  const g = X.g, ps = [], fora = vals(u.fora), jeito = p => (g.j[p].saiu || {}).como, segue = (l, ex) => l.filter(p => p !== ex).forEach(p => ps.push({ t: 'saiu', p, c: 'FOI ATRÁS', txt: jeito(p) === 'amor' ? 'O coração falou mais alto.' : 'Também teve que ir.' }));
  if (u.tipo === 'noite') {
    ps.push({ t: 'amanhece', paz: !fora.length, n: fora.length }); fora.forEach(p => ps.push({ t: 'saiu', p, txt: jeito(p) === 'amor' ? 'Foi atrás de quem amava.' : um(['A rede amanheceu vazia.', 'Só ficou o chinelo na porta.', 'O café esfriou na mesa.']) }));
    if (u.arrepio) ps.push({ t: 'arrepio', p: u.arrepio }); vals(u.mudos).forEach(o => ps.push({ t: 'mudo', p: o.p, c: o.c }));
    if (X.modo !== 'umso' && X.modo !== 'tv' && g.j[X.eu] && (L.vivo(g, X.eu) || fora.includes(X.eu)) && g.meta.fase !== 'fim') ps.push({ t: 'segredo', r: 'r' + u.r });
  } else if (u.tipo === 'juri' || u.tipo === 'voto') { ps.push({ t: u.tipo, mesa: X.modo === 'umso' }); if (u.saci) ps.push({ t: 'saci', p: fora.find(p => L.papel(g, p) === 'saci') }); segue(fora.filter(p => jeito(p) === 'amor'), u.reu); }
  else if (u.tipo === 'vazio') ps.push({ t: 'vazio' });
  else if (u.tipo === 'tiro') { ps.push({ t: 'tiro', p: fora[0] }); segue(fora.slice(1)); }
  if (!ps.length) return entrou(); X.ui.cena = { id: u.id, passos: ps, i: 0, u }; amb(''); passo();
}
function passo() {
  const c = X.ui.cena, s = c.passos[c.i], u = c.u; clearTimeout(tCena); let k = '', min = 3400;
  if (s.t === 'amanhece') { fx('galo'); k = s.n > 1 ? 'sumiram' : s.n ? 'sumiu' : 'paz'; min = 3000; }
  if (s.t === 'saiu') { setTimeout(() => fx('carimbo'), 420); vibra(60); if (s.p === X.eu) vibra([90, 60, 90, 60, 260]); }
  if (s.t === 'arrepio') { fx('arrepio'); k = 'arrepio'; min = 4200; } if (s.t === 'mudo') { fx('chute'); k = 'chute'; }
  if (s.t === 'segredo') { min = 9000; vibra([30, 50, 30]); }
  if (s.t === 'juri') { setTimeout(() => fx('carimbo'), 420); k = u.saiu ? (u.saci ? '' : 'expulso') : 'fica'; min = 5200; } if (s.t === 'voto') { setTimeout(() => fx('carimbo'), 420); k = u.saiu ? (u.saci ? '' : 'expulso') : 'vazio'; min = 5600; }
  if (s.t === 'saci') { fx('vitoria'); k = X.g.fim && X.g.fim.time === 'saci' ? '' : 'fim_saci'; min = 4200; } if (s.t === 'vazio') k = 'vazio'; if (s.t === 'tiro') { fx('carimbo'); }
  p2(); const id = c.id, i = c.i, t0 = Date.now(), ok = () => X.ui.cena && X.ui.cena.id === id && X.ui.cena.i === i;
  const ir = () => { if (!ok()) return; if (X.ui.segura === 'seg') { tCena = setTimeout(ir, 900); return; } maisCena(); };
  Promise.race([k ? falar(k) : Promise.resolve(0), new Promise(o => setTimeout(o, 4500))]).then(() => { if (ok()) tCena = setTimeout(ir, Math.max(500, min - (Date.now() - t0))); });
}
function maisCena() { const c = X.ui.cena; if (!c) return; if (c.i < c.passos.length - 1) { c.i++; passo(); } else { clearTimeout(tCena); X.ui.cena = null; [...proximo.keys()].forEach(k => proximo.delete(k)); entrou(); p2(); } }
function aoFim(calado) {
  const g = X.g, ga = vals(g.fim.quem).includes(X.eu) && X.modo !== 'umso' && X.modo !== 'tv';
  if (['mesa', 'umso'].includes(X.modo)) LS.por('mesa', 1);
  if (['mesa', 'treino'].includes(X.modo) && g.j[X.eu] && g.j[X.eu].papel) { const n = registrar(g, X.eu, X.modo); if (n.length) X.ui.novas = n; }
  if (!calado) { fx(X.modo === 'mesa' || X.modo === 'treino' ? (ga ? 'vitoria' : 'derrota') : 'vitoria'); setTimeout(() => falar('fim_' + g.fim.time), 1100); if (ga) { festa(); vibra([60, 40, 60, 40, 160]); } }
  if (ga && X.ui.festa === undefined) X.ui.festa = 'ARRETADO!'; setTimeout(() => X.g && X.g.meta.fase === 'fim' && amb('festa'), 6000); p2();
}
function festa() { X.ui.festa = um(['ARRETADO!', 'É TUDO NOSSO!']); X.ui.festaOn = true; pinta(); confete(); }
function confete() {
  const cv = document.getElementById('confete'); if (!cv || X.conf.calmo) return; const c = cv.getContext('2d'), d = Math.min(2, devicePixelRatio || 1), W = cv.width = innerWidth * d, H = cv.height = innerHeight * d, cor = ['#e2553f', '#ffd24a', '#2f9c86', '#f28fb0', '#f6e6c4'];
  const l = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: -Math.random() * H, v: (1.6 + Math.random() * 3) * d, s: (12 + Math.random() * 14) * d, r: Math.random() * 6, w: (Math.random() - .5) * .08, o: Math.random() * 6, c: um(cor) })), t0 = performance.now();
  (function q(t) { if (!cv.isConnected) return; c.clearRect(0, 0, W, H); l.forEach(p => { p.y += p.v; p.x += Math.sin(t / 500 + p.o) * d; p.r += p.w; if (p.y > H + 30 && t - t0 < 6000) p.y = -30; c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(p.r) * .7); c.fillStyle = p.c; c.beginPath(); c.moveTo(-p.s / 2, 0); c.lineTo(p.s / 2, 0); c.lineTo(p.s / 2, p.s); c.lineTo(0, p.s * .68); c.lineTo(-p.s / 2, p.s); c.closePath(); c.fill(); c.lineWidth = 1.6 * d; c.strokeStyle = '#180e12'; c.stroke(); c.restore(); }); if (t - t0 < 11000) requestAnimationFrame(q); })(t0);
}

// ---------- andamento ----------
const aqui = p => X.g.j[p] && !X.g.j[p].bot && (!X.rede.sente || X.g.j[p].on);
function lider() { const g = X.g; if (X.modo !== 'mesa') return X.modo !== 'tv'; return (aqui(g.meta.dono) ? g.meta.dono : L.pids(g).find(aqui)) === X.eu; }
let tAv = 0;
function agendar() { clearTimeout(tAv); const g = X.g; if (!g || ['sala', 'fim'].includes(g.meta.fase) || X.modo === 'tv') return; const c = JSON.parse(JSON.stringify(g)); if (!L.avancar(c, Math.random, agora())) return; tAv = setTimeout(() => avancar(false), lider() ? 60 : 2600 + Math.random() * 1200); }
function avancar(forca) { const s = X.g && X.g.meta.seq, c = X.code; if (!X.rede) return; return X.rede.transacao(c, g => (g && g.meta && g.meta.seq === s && L.avancar(g, Math.random, agora(), forca) ? g : undefined)); }
const proximo = new Map();
function robos() {
  const g = X.g; if (!g || X.tela !== 'jogo' && X.modo !== 'mesa' || X.modo === 'tv' || X.ui.cena || (!lider() && agora() - g.meta.t0 < 45000)) return; const f = g.meta.fase; if (['sala', 'fim'].includes(f)) return;
  const t = Date.now(), dorme = { folheto: [300, 1500], noite: [1800, 5200], dia: [6500, 17000], berlinda: [5000, 7000], juri: [1800, 5200], voto: [2000, 6000], tiro: [2600, 3600] }[f] || [2000, 4000], pressa = X.modo === 'treino' && !L.vivo(g, X.eu) ? .35 : 1, sorte = () => pressa * (dorme[0] + Math.random() * (dorme[1] - dorme[0]));
  for (const p of L.pids(g)) { if (!g.j[p].bot) continue; if (!proximo.has(p)) { proximo.set(p, t + sorte()); continue; } if (proximo.get(p) > t) continue; proximo.set(p, t + sorte()); const a = jogada(g, p, Math.random, agora() - g.meta.t0 > 70000); if (a) { X.rede.mudar(X.code, { [a[0]]: a[1] }); break; } }
}
let falouTempo = false, ultSeg = -1;
function tique() {
  const t = agora(); document.querySelectorAll('[data-ate]').forEach(e => { const s = Math.max(0, Math.ceil((+e.dataset.ate - t) / 1000)), v = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (e.dataset.vivo !== v || !e.firstChild) { e.dataset.vivo = v; e.innerHTML = `<b>${v}</b>`; e.classList.toggle('pouco', s <= 15); } });
}
setInterval(() => {
  tique(); const g = X.g; if (!g || !X.rede) return; const m = g.meta, t = agora();
  if (X.modo === 'mesa') { semDono = aqui(m.dono) ? 0 : semDono || Date.now(); if (X.manda() !== X.mandava) { X.mandava = X.manda(); if (X.mandava && !X.dono()) aviso('Quem abriu a roda caiu. Agora é você quem toca a partida.'); p2(); } }
  if (m.ate && t >= m.ate && !X.ui.cena) agendar();
  if (m.ate && !X.ui.cena) { const s = Math.ceil((m.ate - t) / 1000); if (m.fase === 'dia' && s === 20 && !falouTempo) { falouTempo = true; falar('tempo'); } if (s <= 5 && s > 0 && s !== ultSeg) { ultSeg = s; fx('relogio'); } }
  const d = !['sala', 'fim', 'dia', 'berlinda'].includes(m.fase) && t - m.t0 > 25000; if (d !== X.demora) { X.demora = d; p2(); }
  robos();
}, 300);

// ---------- ações ----------
const minha = m => X.rede.mudar(X.code, m), rr = () => L.R(X.g);
const quem = () => (X.modo === 'umso' ? vez() : X.eu);
function vez() { const g = X.g, f = g.meta.fase, fl = L.faltam(g); if (f !== 'noite') return fl[0]; const al = L.regras(g).arrepio && !L.regras(g).veTudo ? L.pids(g).filter(p => !L.vivo(g, p) && !(g.arr && g.arr[p])) : []; return al[0] || fl[0]; }
function guardaPerfil() { const i = document.getElementById('nm'); if (i) X.perfil.nome = i.value.trim().slice(0, 14); LS.por('perfil' + sufixo, X.perfil); }
const ficha = o => Object.assign({ nome: X.perfil.nome, sim: X.perfil.sim, cor: X.perfil.cor, ord: agora() }, o);
/** Antes de entrar numa roda, o app se iguala ao site, para todo mundo jogar a mesma versão. */
async function redeMesa(h) { if (N.NO_APP && (await N.emDia(h)) === 'velho') throw new Error('velho'); return TESTE ? (X._c = X._c || canal()) : firebaseRede(); }
function lembra(c) { const l = LS.ler('salas', []).filter(s => s.c !== c); l.push({ c, t: Date.now() }); LS.por('salas', l); LS.por('ultima', { c, t: Date.now() }); }
async function tenta(f) { X.ocupado = true; X.erro = ''; p2(); try { await f(); } catch (e) { console.error(e); X.erro = e && e.message === 'velho' ? 'Saiu uma versão nova do jogo. Atualize o app na loja para entrar na roda. Se tiver pressa, jogue por aviladorme.com.br.' : e && e.message === 'nada' ? 'Não achei essa roda. Confira o código.' : 'Sem conexão com a roda. Veja a internet e tente de novo.'; } X.ocupado = false; p2(); }
function local(modo, ps, extra) { const r = memoria(), g = { meta: Object.assign({ fase: 'sala', seq: 1, rodada: 0, dono: ps[0].id, criado: Date.now(), t0: Date.now(), ate: 0 }), regras: Object.assign({}, L.REGRAS, extra), j: Object.fromEntries(ps.map((p, i) => [p.id, { nome: p.nome, sim: p.sim, cor: p.cor, ord: i, bot: !!p.bot }])) }; return { r, g }; }
const muda = f => { const s = X.g.meta.seq; return X.rede.transacao(X.code, g => { if (!g || g.meta.seq !== s) return undefined; f(g); return g; }); };
const A = {
  ir(e, v) { guardaPerfil(); X.mandou = ''; Som.fx('toque'); X.erro = ''; X.ui.menu = false; X.ui.papel = null; if (v === 'jogo') { X.tela = X.g ? 'jogo' : 'inicio'; X.mudou = ''; } else { if (v === 'inicio' && X.g) desligar(); X.tela = v; if (v === 'entrar') X.code = ''; } p2(); },
  som() { conf('som', !X.conf.som); Aula.volume(X.conf.som); if (X.conf.som && Aula.ativa()) Aula.amb(); }, cf(e, v) { conf(v, !X.conf[v]); }, fala(e, v) { if (v !== 'muda') LS.por('falaAntes', v); conf('fala', v); if (v === 'muda') Som.calar(); else if (e && X.tela === 'ajustes') Som.falar('debate', true); }, cala() { A.fala(null, X.conf.fala === 'muda' ? LS.ler('falaAntes') || 'completa' : 'muda'); aviso(X.conf.fala === 'muda' ? 'Narrador calado. Toque de novo no topo para ligar.' : 'Narrador ligado.'); }, pula() { Som.calar(); p2(); }, narra(e, v) { conf('narra', v); },
  sim(e, v) { guardaPerfil(); X.perfil.sim = v; Som.fx('marca'); guardaPerfil(); p2(); }, cor(e, v) { guardaPerfil(); X.perfil.cor = v; Som.fx('marca'); guardaPerfil(); p2(); },
  criar() { guardaPerfil(); if (!X.perfil.nome) { X.erro = 'Escreva seu nome primeiro.'; return p2(); }
    tenta(async () => { const r = await redeMesa('#criar'); X.rede = r; let c; for (let i = 0; i < 6; i++) { c = sorteia(4, 'ABCDEFGHJKMNPQRSTUVWXYZ'); if (!(await r.existe(c))) break; } await r.criar(c, { meta: { fase: 'sala', seq: 1, rodada: 0, dono: eu, criado: r.agora(), t0: r.agora(), ate: 0 }, regras: Object.assign({}, L.REGRAS, { estreia: !LS.ler('mesa') }), j: { [eu]: ficha() } }); lembra(c); history.replaceState(null, '', '#r=' + c); ligar(r, c, 'mesa'); }); },
  entrar() { guardaPerfil(); const i = document.getElementById('cd'), c = (X.code || (i && i.value) || '').trim().toUpperCase(); X.digitado = c; if (c.length !== 4) { X.erro = 'O código tem 4 letras.'; return p2(); } if (!X.perfil.nome) { X.erro = 'Escreva seu nome primeiro.'; return p2(); }
    if (X.g && X.rede && X.tela === 'jogo') { if (repetido(X.g, X.perfil.nome)) { X.erro = avisoNome(X.perfil.nome); return p2(); } X.erro = ''; if (L.pids(X.g).length >= 16) { X.erro = 'A roda está cheia.'; return p2(); } return minha({ ['j/' + eu]: ficha() }); }
    tenta(async () => { const r = await redeMesa('#r=' + c); if (!(await r.existe(c))) throw new Error('nada'); X.rede = r; lembra(c); history.replaceState(null, '', '#r=' + c); ligar(r, c, 'mesa'); const s = r.assinar(c, g => { if (!g) return; queueMicrotask(() => s && s()); if (g.meta.fase === 'sala' && !(g.j && g.j[eu]) && repetido(g, X.perfil.nome)) { X.erro = avisoNome(X.perfil.nome); return p2(); } if (g.meta.fase === 'sala' && !(g.j && g.j[eu]) && L.pids(g).length < 16) r.mudar(c, { ['j/' + eu]: ficha() }); }, eu); }); },
  voltarRoda() { const c = X.volta; tenta(async () => { const r = await redeMesa('#r=' + c); if (!(await r.existe(c))) { X.volta = ''; throw new Error('nada'); } history.replaceState(null, '', '#r=' + c); ligar(r, c, 'mesa'); }); },
  tv() { const c = document.getElementById('cd').value.trim().toUpperCase(); X.digitado = c; if (c.length !== 4) { X.erro = 'O código tem 4 letras.'; return p2(); } tenta(async () => { const r = await redeMesa('#tv=' + c); if (!(await r.existe(c))) throw new Error('nada'); history.replaceState(null, '', '#tv=' + c); ligar(r, c, 'tv'); }); },
  maisNome() { nomes(); X.nomes.push(''); p2(); }, tiraNome(e, v) { nomes(); X.nomes.splice(+v, 1); p2(); },
  comecaUmso() { nomes(); LS.por('nomes', X.nomes); const ds = X.nomes.filter(Boolean), dup = ds.find((n, i) => ds.findIndex(x => igual(x) === igual(n)) < i); if (dup) return aviso(`Tem mais de uma pessoa chamada ${dup}.`); const ps = X.nomes.map((n, i) => ({ id: 'u' + i, nome: n || 'Pessoa ' + (i + 1), sim: SIMBOLOS[i % 16], cor: CORES[i % 6] })); const { r, g } = local('umso', ps, { aberto: false, estreia: !LS.ler('mesa') }); r.criar('X', g); X.eu = 'u0'; ligar(r, 'X', 'umso'); },
  ts(e, v) { X.tr.sur = v; Som.fx('marca'); p2(); }, tn(e, v) { X.tr.n = +v; Som.fx('marca'); p2(); }, tp(e, v) { X.tr.papel = v; Som.fx('marca'); p2(); },
  treinar() { const n = X.tr.n, pp = X.tr.papel, ps = [{ id: 'eu', nome: X.perfil.nome || 'Você', sim: X.perfil.sim, cor: X.perfil.cor }].concat(L.embaralha(NOMES.filter(x => igual(x) !== igual(X.perfil.nome))).slice(0, n - 1).map((nm, i) => ({ id: 'b' + i, nome: nm, sim: SIMBOLOS.filter(s => s !== X.perfil.sim)[i], cor: CORES[(i * 5 + 2) % 6], bot: true })));
    const { r, g } = local('treino', ps, { debate: 0 }); if (X.tr.sur && (!pp || pp === 'morador' || L.possiveis(n).includes(pp))) g.elenco = { surpresa: 1 }; else if (pp && pp !== 'morador') { const c = L.sugestao(n); if (!c[pp]) { c[pp] = 1; g.elenco = c; } } L.comecar(g, Math.random, Date.now(), pp ? { eu: pp } : null); r.criar('T', g); X.eu = 'eu'; ligar(r, 'T', 'treino'); primeiro = false; },
  // sala
  zap() { window.open('https://wa.me/?text=' + encodeURIComponent('Bora jogar A Vila Dorme? A assombração já acordou. Entra aqui: ' + link()), '_blank'); }, copiar() { (navigator.clipboard ? navigator.clipboard.writeText(link()) : copiaAntiga(link())).then(() => aviso('Link copiado'), () => aviso(link())); },
  abre(e, v) { X.ui[v] = !X.ui[v]; p2(); }, sorte(e, v) { X.ui.elenco = false; minha({ elenco: v ? { surpresa: 1 } : null }); }, rg(e, v) { const [k, x] = v.split(':'); minha({ ['regras/' + k]: k === 'debate' ? +x : x }); }, rgb(e, v) { minha({ ['regras/' + v]: !L.regras(X.g)[v] }); },
  el(e, v) { const c = Object.assign({}, L.elenco(X.g)); c[v] = Math.max(0, Math.min(v === 'lobo' ? 4 : 1, (c[v] || 0) + +e.dataset.d)); if (!c[v]) delete c[v]; Som.fx('marca'); minha({ elenco: c }); }, elAuto() { minha({ elenco: null }); },
  robo() { const g = X.g, us = L.pids(g).map(p => g.j[p].nome), n = NOMES.find(x => !us.includes(x)) || 'Robô'; const i = L.pids(g).length; minha({ ['j/b' + sorteia(6)]: { nome: n, sim: SIMBOLOS.find(s => !L.pids(g).some(p => g.j[p].sim === s)) || 'pote', cor: CORES[(i * 5 + 1) % 6], ord: agora(), bot: true } }); },
  tirar(e) { minha({ ['j/' + e.dataset.p]: null }); }, comecar() { muda(g => L.comecar(g, Math.random, agora())); }, denovo() { if (X.modo === 'treino') { const t = X.tr; desligar(); X.tr = t; return A.treinar(); } muda(g => L.voltarSala(g, agora())); },
  foi(e) { const p = e.dataset.p; if (X.ui.certeza !== 'foi' + p) { X.ui.certeza = 'foi' + p; return p2(); } X.ui.certeza = ''; X.rede.transacao(X.code, g => (g && g.meta && L.foiEmbora(g, p, agora()) ? g : undefined)); },
  // partida
  decorei() { const p = quem(); minha({ ['ok/' + p]: true }); X.ui.viu = false; X.ui.aberto = null; }, souEu() { X.ui = Object.assign(X.ui, { aberto: vez(), sel: [], sel2: '', frasco: '', viu: false }); Som.fx('marca'); p2(); },
  sel(e) { const p = e.dataset.p, n = +(e.closest('.grade')?.dataset.n || 1), s = X.ui.sel; X.ui.sel = s.includes(p) ? s.filter(x => x !== p) : s.concat(p).slice(-n); Som.fx('marca'); p2(); }, sel2(e) { X.ui.sel2 = X.ui.sel2 === e.dataset.p ? '' : e.dataset.p; Som.fx('marca'); p2(); }, frasco(e, v) { X.ui.frasco = X.ui.frasco === v ? '' : v; X.ui.sel = []; Som.fx('marca'); p2(); },
  noiteOk() { const p = quem(), a = L.acaoNoite(X.g, p), u = X.ui, v = a.tipo === 'palpite' ? { s: u.sel[0] } : a.tipo === 'par' ? { a: u.sel[0], b: u.sel[1] } : a.tipo === 'frascos' ? (u.frasco ? { f: u.frasco, a: u.sel[0] } : { f: '-' }) : a.extra && u.sel2 ? { a: u.sel[0], b: u.sel2 } : { a: u.sel[0] }; Som.fx('carimbo'); X.ui.troca = false; X.ui.aberto = null; X.ui.sel = []; X.ui.sel2 = ''; X.ui.frasco = ''; minha({ [`noite/${rr()}/${p}`]: v }); },
  trocar() { X.ui.troca = true; X.ui.sel = []; X.ui.sel2 = ''; p2(); }, arrepio(e) { const p = quem(); Som.fx('arrepio'); X.ui.aberto = null; minha({ ['arr/' + p]: e.dataset.p }); if (X.modo !== 'umso') aviso('Arrepio mandado'); },
  apontar(e) { const a = X.g.ac && X.g.ac[rr()] && X.g.ac[rr()][X.eu]; Som.fx('marca'); minha({ [`ac/${rr()}/${X.eu}`]: a === e.dataset.p ? null : e.dataset.p }); }, dormir() { const d = X.g.dormir && X.g.dormir[rr()] && X.g.dormir[rr()][X.eu]; Som.fx('toque'); minha({ [`dormir/${rr()}/${X.eu}`]: d ? null : true }); },
  pronto() { minha({ ['def/t' + X.g.meta.jul]: true }); }, pular() { avancar(true); }, juri(e, v) { Som.fx('carimbo'); minha({ [`juri/t${X.g.meta.jul}/${X.eu}`]: v }); }, votar(e, v) { Som.fx('carimbo'); minha({ [`voto/${rr()}/${X.eu}`]: v || X.ui.sel[0] }); }, atirar(e, v) { Som.fx('chute'); minha({ ['tiro/' + X.g.meta.cac]: v || X.ui.sel[0] }); },
  cad(e) { X.ui.cad = X.ui.cad === e.dataset.p ? '' : e.dataset.p; p2(); },
  mesaReu(e) { const p = e.dataset.p; muda(g => { const r = L.R(g), V = L.vivos(g).filter(x => !L.mudo(g, x) && x !== p); g.ac = g.ac || {}; g.ac[r] = {}; V.slice(0, L.limiar(L.vivos(g).length)).forEach(x => { g.ac[r][x] = p; }); if (Object.values(g.ac[r]).length < L.limiar(L.vivos(g).length)) L.vivos(g).forEach(x => { g.ac[r][x] = p; }); L.avancar(g, Math.random, agora()); }); },
  mesaDorme() { avancar(true); }, mesaVoto() { avancar(true); }, mesaJuri(e, v) { muda(g => { g.juri = g.juri || {}; g.juri['t' + g.meta.jul] = Object.fromEntries(L.jurados(g).map(p => [p, v])); L.avancar(g, Math.random, agora()); }); },
  mesaVotou(e, v) { const s = X.ui.sel; muda(g => { const vs = L.votantes(g); g.voto = g.voto || {}; g.voto[L.R(g)] = Object.fromEntries(vs.map((p, i) => [p, v || s[s.length > 1 && i >= Math.ceil((vs.length + 1) / 2) ? 1 : 0]])); L.avancar(g, Math.random, agora()); }); },
  cenaMais() { if (X.ui.segura === 'seg') return; Som.calar(); maisCena(); }, fechaFesta() { X.ui.festaOn = false; p2(); }, nota(e, v) { X.ui.nota = v; Som.fx('marca'); p2(); },
  tipo(e, v) { X.tipo = v; X.erro = ''; Som.fx('marca'); p2(); }, outroRecado() { X.mandou = ''; p2(); },
  async mandarRecado() {
    const texto = document.getElementById('caixinha').value.trim().slice(0, 400), id = sorteia(16); if (texto.length < 3) { X.erro = 'Escreva o recado antes de mandar.'; return p2(); }
    LS.por('fila', LS.ler('fila', []).concat({ id, v: { nota: X.tipo, texto, origem: 'caixinha', quando: Date.now(), versao: VERSAO }, t: 0 }).slice(-20)); X.erro = ''; X.mandou = 'indo'; Som.fx('carimbo'); p2();
    const espera = () => LS.ler('fila', []).some(x => x.id === id); await Promise.race([correio(), new Promise(ok => setTimeout(ok, 9000))]); if (espera() && !levando) await correio(); X.mandou = espera() ? 'guardado' : 'foi'; p2();
  },
  opinar() {
    const g = X.g, t = document.getElementById('opiniao'), f = LS.ler('fila', []), v = { nota: X.ui.nota, texto: (t ? t.value : '').trim().slice(0, 400), n: L.pids(g).length, robos: L.pids(g).filter(p => g.j[p].bot).length, modo: X.modo, regra: L.regras(g).voto + (L.surpresa(g) ? ' surpresa' : ''), rodada: g.meta.rodada, fim: g.fim.time, dono: X.dono(), quando: Date.now(), versao: VERSAO };
    f.push({ id: sorteia(16), v, t: 0 }); LS.por('fila', f.slice(-20)); LS.por('opinou', partida()); X.ui.opinou = true; Som.fx('carimbo'); p2(); correio();
  },
  verFesta() { fx('vitoria'); festa(); },
  mandar() { X.ocupado = true; p2(); const g = X.g; cartaz(g, T.V_TIT[g.fim.time], (L.destaques(g)[0] ? `${L.destaques(g)[0].t}: ${L.nome(g, L.destaques(g)[0].p)}` : '')).then(async b => { if (N.NO_APP) return N.manda(b, T.V_TIT[g.fim.time] + ' ' + casa()); const f = new File([b], 'a-vila-dorme.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text: T.V_TIT[g.fim.time] + ' ' + casa() }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'a-vila-dorme.png'; a.click(); aviso('Folheto salvo'); } }).catch(e => { console.error(e); aviso('Não deu para fazer o folheto.'); }).finally(() => { X.ocupado = false; p2(); }); },
  // miudezas
  papel(e, v) { X.ui.papel = v; Som.fx('toque'); p2(); }, ouvir(e, v) { Som.falar('p_' + v, true); }, menu() { X.ui.menu = true; X.ui.certeza = ''; p2(); }, fecha() { X.ui.menu = false; X.ui.papel = null; Som.calar(); p2(); },
  encerrar() { if (X.ui.certeza !== 'enc') { X.ui.certeza = 'enc'; return p2(); } X.ui.menu = false; if (X.modo === 'treino') return A.sair(null, null, true); muda(g => L.voltarSala(g, agora())); },
  sair(e, v, ja) { if (!ja && X.ui.menu && X.ui.certeza !== 'sair') { X.ui.certeza = 'sair'; return p2(); } const { rede: r, code: c, g, modo } = X; if (modo === 'mesa' && g && g.meta.fase === 'sala' && g.j[eu]) { const resto = L.pids(g).filter(p => p !== eu && !g.j[p].bot); if (!resto.length) r.apagar(c); else r.mudar(c, Object.assign({ ['j/' + eu]: null }, g.meta.dono === eu ? { 'meta/dono': resto[0] } : {})); }
    else if (modo === 'mesa' && g && g.j[eu] && g.j[eu].papel) { const t = agora(), herda = L.pids(g).filter(p => p !== eu && !g.j[p].bot).sort((a, b) => !!g.j[b].on - !!g.j[a].on)[0]; r.transacao(c, x => { if (!x || !x.meta || !L.foiEmbora(x, eu, t)) return undefined; if (x.meta.dono === eu && herda && x.j[herda]) x.meta.dono = herda; return x; }); }
    desligar(); X.code = ''; X.volta = ''; LS.por('ultima', null); X.eu = eu; X.ui = nova(); X.tela = 'inicio'; history.replaceState(null, '', location.pathname + location.search); p2(); },
};
const nomes = () => { document.querySelectorAll('[data-nome]').forEach(i => { X.nomes[+i.dataset.nome] = i.value.trim(); }); };
function conf(k, v) { X.conf[k] = v; LS.por('conf', X.conf); Som.ajustar(X.conf); if (k === 'musica' && v && X.g) entrouAmb(); if (k === 'narra' && X.g) entrouAmb(); p2(); }
const entrouAmb = () => { const f = X.g.meta.fase; Som.ambiente(''); amb({ sala: 'sala', noite: 'noite', folheto: 'noite', dia: 'dia', fim: 'festa' }[f] || 'tensao'); };

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; Som.acordar(); const f = A[b.dataset.a]; if (f) f(b, b.dataset.v); });
const segura = (e, on) => { const s = on ? e.target.closest('[data-segura]')?.dataset.segura || null : null; if (s === X.ui.segura) return; if (!on && !X.ui.segura) return; X.ui.segura = s; if (s) { Som.acordar(); vibra(12); if (s === 'fol') X.ui.viu = true; } pinta(); };
document.addEventListener('pointerdown', e => segura(e, true)); ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, e => segura(e, false))); addEventListener('blur', () => { if (X.ui.segura) { X.ui.segura = null; p2(); } });
document.addEventListener('keydown', e => { if (e.repeat) return; if ((e.key === ' ' || e.key === 'Enter') && e.target.closest?.('[data-segura]')) { e.preventDefault(); segura(e, true); } if (e.key === 'Escape') A.fecha(); if (e.key === 'Enter' && e.target.id === 'cd') { if (X.tela === 'tv') A.tv(); else A.entrar(); } });
document.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') segura(e, false); });
document.addEventListener('contextmenu', e => { if (!e.target.closest?.('input,textarea')) e.preventDefault(); });
// O iPhone ignora o aviso acima: lá, só cancelar o começo do toque impede a seleção de texto, a lupa e o menu de salvar imagem.
document.addEventListener('touchstart', e => { if (e.cancelable && e.target.closest?.('[data-segura]')) e.preventDefault(); }, { passive: false });
document.addEventListener('selectstart', e => { const t = e.target.nodeType === 1 ? e.target : e.target.parentElement; if (!t || !t.closest('input,textarea')) e.preventDefault(); });
document.addEventListener('dragstart', e => e.preventDefault());
let trava; async function acordado() { if (N.NO_APP) return N.acorda(true); try { if (navigator.wakeLock && !document.hidden) trava = await navigator.wakeLock.request('screen'); } catch (e) {} } document.addEventListener('visibilitychange', () => { if (!document.hidden && X.g) acordado(); });

/** Opiniões ficam numa fila no aparelho até o servidor aceitar; sem internet, vão na próxima abertura. */
const partida = () => X.g.meta.criado + '-' + X.g.meta.partida; let levando = false;
async function correio() {
  if (levando || !LS.ler('fila', []).length) return; levando = true;
  try { const r = TESTE ? { recado: async (id, v) => { (window.__recados = window.__recados || {})[id] = v; } } : await firebaseRede();
    for (const o of LS.ler('fila', [])) { let foi = true; try { await r.recado(o.id, o.v); } catch (e) { foi = false; } LS.por('fila', LS.ler('fila', []).map(x => (x.id === o.id ? (foi || x.t > 40 ? null : Object.assign(x, { t: x.t + 1 })) : x)).filter(Boolean)); }
  } catch (e) {} levando = false;
}
setTimeout(correio, 5000);

// ---------- partida ----------
async function faxina() { const l = LS.ler('salas', []), v = l.filter(s => Date.now() - s.t > 864e5); if (!v.length || TESTE) return; try { const r = await firebaseRede(); for (const s of v) await r.apagar(s.c); LS.por('salas', l.filter(s => !v.includes(s))); } catch (e) {} }
function abre() {
  const h = new URLSearchParams(location.hash.slice(1)), cod = (h.get('r') || h.get('tv') || '').toUpperCase(), ul = LS.ler('ultima');
  if (cod.length === 4) tenta(async () => { X.tela = 'jogo'; p2(); const r = await redeMesa(`#${h.get('tv') ? 'tv' : 'r'}=${cod}`); if (!(await r.existe(cod))) { X.tela = 'entrar'; X.code = ''; X.digitado = cod; throw new Error('nada'); } if (h.get('tv')) return ligar(r, cod, 'tv'); lembra(cod); ligar(r, cod, 'mesa'); }).then(() => { if (X.erro && !X.g) { X.tela = X.tela === 'jogo' ? 'entrar' : X.tela; X.digitado = cod; p2(); } });
  else { if (ul && Date.now() - ul.t < 4 * 36e5) X.volta = ul.c; pinta(); }
}
if (N.NO_APP) {
  // Botão voltar do Android: fecha o que está por cima, depois volta de tela; no início, sai do app.
  N.ligar({ parado: () => !X.g && X.tela === 'inicio' && !X.ui.menu && !E.passando, voltar() { if (E.pula()) return true; if (X.ui.menu || X.ui.papel) A.fecha(); else if (X.tela === 'jogo' && X.g) A.menu(); else if (X.tela !== 'inicio') A.ir(null, X.g ? 'jogo' : 'inicio'); else return false; return true; } });
  N.convite().then(c => { if (c === '#criar') X.tela = 'criar'; else if (c) history.replaceState(null, '', c); const ab = c ? null : E.abertura(X.conf.som); abre(); if (ab) ab.then(() => N.emDia()); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !X.g && X.tela === 'inicio') N.emDia(); });
} else { if (!location.hash && !location.search) E.abertura(X.conf.som); abre(); }
setTimeout(faxina, 8000);
addEventListener('hashchange', () => location.reload());
if ('serviceWorker' in navigator && !TESTE && !N.NO_APP && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
