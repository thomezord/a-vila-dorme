// Aprenda a jogar: o folheto animado. Doze cenas em xilogravura, uma estrofe cada, narradas e sincronizadas verso a verso.
import { PAPEIS } from './papeis.js';
import { av, I } from './telas.js';
import * as Som from './som.js';
import { LS } from './util.js';

/** n = nome da cena, v = versos, t = segundo em que cada verso começa no áudio voz/cordel/aula<i>.mp3; o último número é a duração. */
export const ESTROFES = [
  { n: "Chegue cá", v: ["Chegue cá, sente no banco,", "que eu lhe ensino a brincadeira:", "tem lobo fingindo ovelha", "no meio da roda inteira,", "e a vila tem que achar ele", "antes que vire caveira."], t: [0.07, 1.62, 2.9, 4.57, 5.89, 7.3, 8.71] },
  { n: "A roda", v: ["De quatro até dezesseis,", "cabe gente nessa praça.", "Um abre a roda e convida", "mandando o link, que é de graça;", "ou num celular somente,", "que de mão em mão se passa."], t: [0.08, 1.86, 3.28, 4.8, 6.43, 7.55, 9.15] },
  { n: "O folheto", v: ["Cada qual abre um folheto", "com seu papel escondido:", "segure o dedo pra ver,", "solte, e já tá protegido.", "Não mostre nem pra comadre,", "nem pro compadre querido."], t: [0.08, 1.69, 2.97, 4.25, 6.1, 7.7, 9.02] },
  { n: "Os times", v: ["Papel amarelo é Vila,", "gente boa e de valor.", "Vermelho é Assombração,", "que mente e espalha pavor.", "O verde é por conta própria:", "não tem patrão nem senhor."], t: [0.08, 1.6, 3.19, 4.75, 6.6, 8.17, 9.54] },
  { n: "A noite", v: ["De noite a vila se deita", "e a assombração se levanta:", "o bando escolhe um vizinho", "e some com ele e a janta.", "De manhã, no pé da cerca,", "só tem chinelo e uma manta."], t: [0.08, 1.76, 3.51, 4.88, 6.13, 8.37, 10.04] },
  { n: "Os poderes", v: ["Quem tem poder, faça uso:", "vê, protege ou dá rasteira.", "Quem não tem, dá um palpite,", "tocando de igual maneira,", "pois, se todo mundo toca,", "ninguém ali dá bandeira."], t: [0.08, 2.14, 4.5, 6.31, 7.84, 9.65, 11.11] },
  { n: "O galo canta", v: ["Canta o galo, e a vila inteira", "descobre quem não voltou.", "Cada qual lê, em segredo,", "o que de noite apurou:", "conte a verdade, ou invente,", "que ninguém lhe confirmou."], t: [0.08, 1.68, 3.35, 4.96, 6.36, 8.02, 9.39] },
  { n: "A praça", v: ["De dia a praça é do povo:", "converse e fique ligado.", "Aponte o dedo na tela", "pra quem tá mal explicado:", "juntando um terço dos dedos,", "vai pra berlinda o coitado."], t: [0.08, 2.09, 3.69, 4.78, 6.24, 7.85, 9.63] },
  { n: "A berlinda", v: ["Na berlinda, quem foi posto", "tem um tempo pra falar.", "Depois, o resto da vila", "vota: sair ou ficar.", "Se a maioria quer fora,", "pegue a trouxa e vá rodar."], t: [0.05, 1.83, 3.31, 4.8, 6.83, 8.08, 9.83] },
  { n: "Quem sai", v: ["Quem sai não diz o que era,", "mas não fica sem recreio:", "vira alma e manda arrepio", "pra dar susto em peito alheio.", "Só não vale abrir a boca", "e acabar tudo no meio."], t: [0.08, 1.97, 3.42, 4.9, 6.59, 7.55, 8.89] },
  { n: "Quem vence", v: ["A vila vence a partida", "botando o mal pra correr;", "a assombração, quando empata", "com quem sobrou pra viver.", "E o Saci, veja que peste,", "ganha se o povo o varrer."], t: [0.08, 1.24, 3.01, 4.53, 5.87, 8.0, 9.56] },
  { n: "Boa noite", v: ["Pronto, agora você sabe", "como a história se dará.", "Treine com robô primeiro,", "ou chame o povo pra cá.", "Boa noite, minha gente,", "que a assombração já vem lá!"], t: [0.08, 1.79, 2.97, 4.37, 5.9, 6.93, 8.49] }
];

// ---------- peças ----------
// O palco mede 100 por 84 unidades. Cada peça entra no verso `e` e sai no verso `s`.
// m = gesto num verso ('3:pula'), p = nova posição a partir de um verso ('4:80,40'), a = jeito de entrar, d = atraso em segundos.
const E = (x, y, w, html, o = {}) => `<div class="e ${o.c || ''}" style="width:calc(var(--u)*${w})" data-x="${x}" data-y="${y}" data-e="${o.e || 0}" data-s="${o.s || 99}" data-m="${o.m || ''}" data-p="${o.p || ''}"><div class="i a-${o.a || 'pula'}"${o.d ? ` style="animation-delay:${o.d}s"` : ''}><div class="g"${o.r || o.f ? ` style="transform:${o.f ? 'scaleX(-1) ' : ''}rotate(${o.r || 0}deg)"` : ''}>${html}</div></div></div>`;
const F = (n, e = 0) => `<div class="e fu fu-${n}" data-e="${e}" data-s="99" data-m="" data-p=""></div>`;
const Pc = n => `<img src="img/aula/${n}.webp" alt="" draggable="false">`, S = n => `<img src="img/simbolos/${n}.webp" alt="" draggable="false">`;
const C = (r, t = '', troca = '') => `<div class="ct t-${PAPEIS[r].time}" data-t="${troca}" data-r="${r}"><img src="img/papeis/${r}.webp" alt="" draggable="false">${t ? `<b>${t}</b>` : ''}</div>`;
const G = [['galo', 'rosa'], ['sol', 'amarelo'], ['peixe', 'azul'], ['flor', 'creme'], ['caju', 'laranja'], ['cacto', 'verde'], ['viola', 'rosa'], ['boi', 'creme'], ['estrela', 'amarelo'], ['pipa', 'azul'], ['sanfona', 'verde'], ['chapeu', 'laranja'], ['coracao', 'creme'], ['jangada', 'rosa'], ['lua', 'azul'], ['pote', 'amarelo']];
const T = i => av({ sim: G[i][0], cor: G[i][1] });
const Cel = (h = '') => `<div class="cel">${Pc('celular')}<div class="tl">${h}</div></div>`, Bal = (t, f) => `<div class="bl ${f ? 'inv' : ''}">${Pc('balao')}<b>${t}</b></div>`;
const Car = (t, v) => `<span class="cb ${v ? 'v' : ''}">${t}</span>`, Pl = t => `<span class="pl">${t}</span>`;
const verso = `<div class="ct vs"><img src="img/cenas/logo-vila.webp" alt="" draggable="false"></div>`;
const vila = (n, o) => E(50, 73, 112, Pc(n), Object.assign({ a: 'some' }, o));

export const CENAS = [
  { amb: 'noite', h: F('noite') + E(76, 22, 34, Pc('lua'), { a: 'sobe', m: '6:pulsa' }) + vila('noite') + ['morador', 'benzedeira', 'cacador', 'fulozinha', 'boto'].map((r, i) => E(12 + i * 19, 52, 17, C(r, '', i === 2 ? '3:lobo,4:cacador,6:lobo' : ''), { e: 1, d: i * .16, a: 'cai', m: i === 2 ? '3:treme,6:bote' : '4:dança', c: i === 2 ? 'z' : '' })).join('') + E(35, 32, 24, Pc('mao'), { e: 5, r: 48, a: 'esq', c: 'z' }) + E(65, 32, 24, Pc('mao'), { e: 5, r: 48, f: 1, a: 'dir', d: .25, c: 'z' }) },
  { amb: 'dia', h: F('dia') + E(82, 17, 30, Pc('sol'), { a: 'sobe', m: '1:roda' }) + vila('dia') + G.map((_, i) => E(9 + (i % 8) * 11.7, 33 + Math.floor(i / 8) * 13.5, 10.4, T(i), { e: 1, s: 3, d: i < 4 ? i * .1 : .7 + i * .07 })).join('')
    + E(50, 40, 25, Cel('<small>Código</small><b>XOTE</b>'), { e: 3, s: 5, a: 'sobe', m: '3:treme' }) + [[13, 28], [87, 44], [13, 58]].map(([x, y], i) => E(50, 40, 13, S('pipa'), { e: 4, s: 5, d: i * .18, p: `4:${x + (x < 50 ? 13 : -13)},${y - 9}` }) + E(x, y, 14, T(i + 1), { e: 3, s: 5, d: .3 + i * .15 })).join('')
    + [20, 50, 80].map((x, i) => E(x, 62, 15, T(i + 4), { e: 5, d: i * .15 })).join('') + E(50, 34, 20, Cel('<b>?</b>'), { e: 5, a: 'cai', m: '6:passa', c: 'z' }) },
  { amb: 'noite', h: F('roxo') + E(50, 42, 42, verso, { e: 1, s: 3, a: 'cai', m: '2:dança' }) + E(50, 42, 42, C('cartomante', 'Cartomante'), { e: 3, s: 4, a: 'vira' }) + E(50, 42, 42, verso, { e: 4, a: 'vira' }) + E(70, 68, 28, Pc('mao'), { e: 2, s: 4, r: -118, a: 'sobe', m: '3:toca', c: 'z' })
    + E(13, 48, 21, C('fulozinha'), { e: 5, a: 'esq', r: 8 }) + E(87, 48, 21, C('cacador'), { e: 6, a: 'dir', r: -8 }) + E(50, 44, 52, Car('Segredo!'), { e: 5, a: 'bate', c: 'z' }) },
  { amb: 'noite', h: F('roxo') + [[18, 1, 'benzedeira', 'Vila', ['cartomante', 'morador'], 'dança'], [50, 3, 'lobo', 'Assombração', ['cuca', 'seco'], 'treme'], [82, 5, 'saci', 'Por conta própria', ['saco'], 'roda']].map(([x, e, r, n, l, m]) => l.map((q, i) => E(x + (i ? 6 : -5), 27 - i * 2, 21, C(q), { e: e + 1, d: i * .2, a: 'sobe', r: i ? 9 : -9 })).join('') + E(x, 46, 28, C(r, n), { e, a: 'cai', m: `${e + 1}:${m}`, c: 'z' })).join('') },
  { amb: 'noite', h: F('noite') + E(80, 18, 28, Pc('lua'), { e: 1, s: 5, a: 'sobe' }) + vila('noite', { s: 5 }) + F('dia', 5) + E(80, 20, 30, Pc('sol'), { e: 5, a: 'sobe', m: '5:roda' }) + vila('dia', { e: 5 }) + E(23, 52, 38, Pc('casa'), { e: 0, a: 'some' }) + E(23, 20, 20, '<span class="zz">z<i>z</i><u>z</u></span>', { e: 1, s: 3, a: 'some' })
    + ['seco', 'lobo', 'cuca'].map((r, i) => E(56 + i * 17, 55 - (i === 1 ? 5 : 0), 18, C(r), { e: 2, s: 5, d: i * .2, a: 'sobe', m: '4:pula' })).join('') + E(23, 66, 13, T(0), { e: 1, s: 5, p: '4:76,112', m: '3:treme', c: 'z' }) + E(40, 46, 22, Pc('mao'), { e: 3, s: 4, f: 1, r: 40, a: 'dir', c: 'z' })
    + E(54, 66, 24, Pc('chinelo'), { e: 5, d: .9, a: 'cai', c: 'z' }) + E(80, 65, 30, Pc('manta'), { e: 6, d: .5, a: 'cai', c: 'z' }) },
  { amb: 'noite', h: F('noite') + E(86, 13, 18, Pc('lua'), { a: 'some' }) + vila('noite') + [['cartomante', 'Vê'], ['benzedeira', 'Protege'], ['perna', 'Dá rasteira']].map(([r, t], i) => E(17 + i * 31.5, 38, 27, C(r), { e: 1, s: 3, d: i * .2, a: 'cai' }) + E(17 + i * 31.5, 60, 30, Pl(t), { e: 2, s: 3, d: .05 + i * .7, c: 'z' })).join('')
    + E(26, 42, 34, C('morador'), { e: 3, s: 5, a: 'esq' }) + E(70, 42, 36, Cel(`<small>De quem você desconfia?</small><span class="qt">${[1, 2, 4, 5].map(T).join('')}</span>`), { e: 3, s: 5, a: 'dir' }) + E(84, 64, 22, Pc('mao'), { e: 4, s: 5, r: -125, a: 'toca', c: 'z' })
    + [0, 1, 2, 3, 4, 5].map(i => E(10 + i * 16, 38, 15, Cel('<b>?</b>'), { e: 5, d: i * .09, a: 'sobe' }) + E(13 + i * 16, 51, 11, Pc('mao'), { e: 5, r: -112, d: i * .09, a: 'toca', c: 'z' })).join('') },
  { amb: 'dia', fx: { 1: 'galo' }, h: F('dia') + E(75, 25, 38, Pc('sol'), { a: 'sobe', m: '1:roda' }) + vila('dia') + E(26, 40, 40, S('galo'), { e: 1, s: 2, a: 'canta' }) + [0, 1, 2, 3, 4].map(i => E(12 + i * 19, 42, 16, T(i), { e: 2, s: 3, d: i * .08, a: 'cai', m: i === 2 ? '2:foi' : '' })).join('') + E(50, 43, 34, Car('Sumiu!'), { e: 2, s: 3, d: .9, a: 'bate', c: 'z' })
    + E(50, 42, 40, Cel(`<small>Só você vê</small><div class="sg">${T(4)}</div>`), { e: 3, s: 5, a: 'sobe' }) + E(50, 53, 29, Pl('É assombração!'), { e: 4, s: 5, d: .5, c: 'z pq' })
    + E(21, 58, 18, T(1), { e: 5, a: 'esq' }) + E(36, 28, 44, Bal('Eu vi o lobo!'), { e: 5, d: .15, c: 'z' }) + E(82, 60, 18, T(3), { e: 5, a: 'dir', d: .8 }) + E(68, 46, 38, Bal('Viu nada!', 1), { e: 5, d: 1, c: 'z' }) + E(50, 68, 16, '<b class="qq">?</b>', { e: 6, a: 'bate', m: '6:dança', c: 'z' }) },
  { amb: 'dia', h: F('dia') + E(84, 14, 24, Pc('sol'), { a: 'some', s: 6 }) + vila('dia', { s: 6 }) + F('praca', 6) + [[13, 40], [30, 58], [70, 58], [87, 40]].map(([x, y], i) => E(x, y, 15, T([0, 1, 2, 5][i]), { e: 1, s: 6, d: i * .1, m: '2:dança' })).join('') + E(50, 46, 20, T(4), { e: 1, s: 6, d: .4, m: '4:treme,5:treme' }) + E(50, 42, 34, T(4), { e: 6, a: 'bote' })
    + E(28, 20, 30, Bal('Foi ele!'), { e: 2, s: 3, d: .2, c: 'z' }) + E(70, 23, 30, Bal('Eu, não!', 1), { e: 2, s: 3, d: .8, c: 'z' }) + E(29, 36, 26, Pc('mao'), { e: 3, s: 6, r: 16, a: 'esq', c: 'z' }) + E(71, 36, 26, Pc('mao'), { e: 5, s: 6, r: 16, f: 1, a: 'dir', c: 'z' }) + E(50, 13, 50, Pl('2 de 6 dedos'), { e: 5, s: 6, d: .5, c: 'z' }) + E(50, 68, 60, Car('Berlinda!'), { e: 6, d: .6, a: 'bate', c: 'z' }) },
  { amb: 'tensao', fx: { 6: 'carimbo' }, h: F('praca') + E(50, 38, 30, T(4), { a: 'some', m: '1:treme', p: '6:128,38', c: 'lento' }) + E(64, 36, 30, Pc('trouxa'), { e: 6, a: 'some', p: '6:142,36', c: 'lento z' }) + E(74, 18, 46, Bal('Sou gente boa!'), { e: 2, s: 3, c: 'z' }) + E(18, 20, 26, '<span class="rl">0:40</span>', { e: 2, s: 3, d: .2, m: '2:pulsa', c: 'z' })
    + [0, 1, 2, 3, 5].map((t, i) => E(14 + i * 18, 73, 13, T(t), { e: 3, d: i * .1, a: 'sobe', c: 'z' })).join('') + E(17, 38, 28, '<span class="vt fo">Fora<b class="n">4</b></span>', { e: 4, d: .55, m: '5:pulsa', c: 'z n5' }) + E(83, 38, 28, '<span class="vt fi">Fica<b class="n">1</b></span>', { e: 4, d: 1.1, s: 6, c: 'z n5' }) },
  { amb: 'noite', h: F('alem') + vila('noite') + E(28, 46, 28, `<div class="ct vs q"><b>?</b></div>`, { e: 1, s: 2, a: 'vira' }) + E(75, 50, 20, T(1), { a: 'some', m: '4:treme,5:treme' }) + E(27, 40, 33, Pc('alma'), { e: 2, a: 'sobe', m: '2:boia,3:boia,4:boia,5:boia,6:boia' }) + E(46, 42, 24, Pc('redemoinho'), { e: 3, s: 5, a: 'gira', p: '4:75,40' }) + E(75, 50, 40, Pc('susto'), { e: 4, s: 6, a: 'bote' })
    + E(53, 17, 42, Bal('O lobo é…'), { e: 5, c: 'z' }) + E(54, 15, 42, Car('Psiu!'), { e: 5, d: .8, a: 'bate', c: 'z' }) },
  { amb: 'dia', h: F('dia') + vila('dia', { s: 3 }) + ['cartomante', 'cacador', 'benzedeira'].map((r, i) => E(14 + i * 20, 48, 19, C(r), { e: 1, s: 3, d: i * .1, a: 'cai', m: '2:pula' })).join('') + E(82, 50, 22, C('lobo'), { e: 1, s: 3, a: 'dir', p: '2:135,50' }) + E(50, 16, 74, Pl('A vila vence'), { e: 2, s: 3, d: .7, c: 'z' })
    + F('noite', 3) + vila('noite', { e: 3 }) + ['lobo', 'cuca'].map((r, i) => E(14 + i * 19, 48, 18, C(r), { e: 3, s: 5, d: i * .1, a: 'esq', m: '4:bote' })).join('') + E(50, 48, 14, '<b class="qq">=</b>', { e: 3, s: 5, d: .6, a: 'bate', c: 'z' }) + ['morador', 'fulozinha'].map((r, i) => E(67 + i * 19, 48, 18, C(r), { e: 3, s: 5, d: .3 + i * .1, a: 'dir', m: '4:treme' })).join('') + E(50, 16, 92, Pl('Assombração vence'), { e: 4, s: 5, d: .6, c: 'z' })
    + F('verde', 5) + E(50, 46, 66, Pc('redemoinho'), { e: 5, a: 'gira' }) + E(50, 42, 38, C('saci'), { e: 5, a: 'gira', m: '6:dança', c: 'z' }) + E(50, 56, 52, Car('Expulso!'), { e: 6, d: .5, a: 'bate', c: 'z' }) + E(50, 10, 62, Pl('O Saci vence'), { e: 6, d: 1.1, c: 'z' }) },
  { amb: 'noite', fim: 'uivo', h: F('noite') + E(80, 49, 29, Pc('lua'), { a: 'some', m: '5:pulsa' }) + vila('noite') + E(50, 17, 62, '<img src="img/cenas/logo-vila.webp" alt="A Vila Dorme">', { e: 1, a: 'bote', c: 'z' }) + ['saco', 'matinta', 'curupira', 'coveiro', 'perna'].map((r, i) => E(13 + i * 18.5, 53, 17, C(r), { e: 1, s: 3, d: .3 + i * .14, a: 'sobe', m: '2:dança' })).join('')
    + E(30, 52, 27, Cel('<small>Treinar</small><b>com robôs</b>'), { e: 3, s: 5, a: 'sobe' }) + [[58, 44], [76, 44], [94, 44], [58, 61], [76, 61], [94, 61]].map(([x, y], i) => E(x - 2, y, 14, T(i + 6), { e: 4, s: 5, d: i * .12 })).join('') + E(33, 51, 36, Pc('lobo'), { e: 5, a: 'sobe', m: '6:uiva' }) },
];

// ---------- exibição ----------
let raiz = null, n = 0, passo = -1, t0 = 0, parado = 0, tocando = false, acabou = false, som = null, vez = 0, quadro = 0, aoAmb = () => {}, obs = null, tProx = 0, temSom = true;
const PAUSA = '<path d="M5 4h5v16H5zM14 4h5v16h-5z"/>', TOCA = '<path d="M6 3l14 9-14 9z"/>', DE_NOVO = '<path d="M19 12a7 7 0 1 1-2.2-5.1" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 2v7h-7z"/>';
const svg = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${d}</svg>`;
const $ = s => raiz.querySelector(s), agora = () => performance.now() / 1000;
/** Segundos dentro da estrofe. Sem voz, o relógio anda um pouco mais devagar, para dar tempo de ler. */
const tempo = () => (som ? som.agora() : parado + (tocando ? (agora() - t0) * .8 : 0));

/** Monta o folheto dentro de `el` e começa. `amb` troca a música de fundo. Chamar de novo com o mesmo elemento não faz nada. */
export function monta(el, { amb, ligado }) {
  if (raiz === el) return; para(); raiz = el; aoAmb = amb; n = 0; temSom = ligado;
  el.innerHTML = `<nav class="au-pt" aria-label="Partes">${ESTROFES.map((x, i) => `<button data-i="${i}" aria-label="Parte ${i + 1}: ${x.n}"><i></i></button>`).join('')}</nav><div class="au-q"><div class="au-pal" aria-hidden="true"></div><div class="au-lado"><p class="au-nm"></p><div class="au-vs"></div><div class="au-ct"><button data-c="ant" aria-label="Parte anterior">${I('volta')}</button><button data-c="pausa" class="gr-b"></button><button data-c="prox" aria-label="Próxima parte"><span class="inv">${I('volta')}</span></button></div><div class="au-fim" hidden></div></div></div>`;
  el.onclick = e => { const b = e.target.closest('[data-i],[data-c]'); if (!b) return; if (b.dataset.i) return cena(+b.dataset.i); if (b.dataset.c === 'ant') cena(tempo() > 2.5 && passo > 1 ? n : Math.max(0, n - 1)); else if (b.dataset.c === 'prox') (n < CENAS.length - 1 ? cena(n + 1) : termina()); else if (acabou) cena(0); else if (tocando) pausa(); else segue(); };
  const mede = () => { const p = $('.au-pal'); if (p) p.style.setProperty('--u', p.clientWidth / 100 + 'px'); }; obs = new ResizeObserver(mede); obs.observe($('.au-pal')); mede(); cena(0);
}
/** O som foi ligado ou desligado no meio: recomeça a voz do ponto em que está. */
export function volume(on) { if (!raiz || temSom === on) return; const t = tempo(); temSom = on; if (som) { som.para(); som = null; } parado = t; if (tocando) { tocando = false; segue(); } }
export function para() { if (!raiz) return; vez++; cancelAnimationFrame(quadro); clearTimeout(tProx); if (som) som.para(); som = null; tocando = false; if (obs) obs.disconnect(); raiz.onclick = null; raiz = null; }
export const ativa = () => !!raiz;
export const amb = () => { if (raiz) aoAmb(CENAS[n].amb); };
function botao() { const b = $('[data-c=pausa]'), k = acabou ? 'Ver de novo' : tocando ? 'Pausar' : 'Continuar'; b.innerHTML = svg(acabou ? DE_NOVO : tocando ? PAUSA : TOCA) + `<span>${k}</span>`; }
function cena(i) {
  vez++; clearTimeout(tProx); cancelAnimationFrame(quadro); if (som) som.para(); som = null; n = i; passo = -1; parado = 0; acabou = false; tocando = false;
  raiz.classList.remove('acabou'); $('.au-fim').hidden = true; $('.au-pal').innerHTML = CENAS[n].h; $('.au-nm').textContent = `${n + 1}. ${ESTROFES[n].n}`; $('.au-vs').innerHTML = ESTROFES[n].v.map(x => `<p>${x}</p>`).join('');
  raiz.querySelectorAll('.au-pt button').forEach((b, k) => { b.className = k < n ? 'foi' : k === n ? 'on' : ''; if (k === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  aoVerso(0); aoAmb(CENAS[n].amb); Som.aquecerAula(n); Som.aquecerAula(n + 1); segue();
}
async function segue() {
  const v = ++vez; tocando = true; botao(); t0 = agora();
  if (temSom) { t0 = Infinity; const s = await Som.recita('aula' + n, parado); if (v !== vez) { if (s) s.para(); return; } som = s; t0 = agora(); }
  cancelAnimationFrame(quadro); anda(v);
}
export function pausa() { if (!raiz || !tocando) return; parado = Math.max(0, tempo()); vez++; cancelAnimationFrame(quadro); clearTimeout(tProx); tocando = false; if (som) som.para(); som = null; botao(); }
function anda(v) {
  if (v !== vez) return; const x = ESTROFES[n].t, t = tempo(); let k = 0; while (k < 6 && t >= x[k] - .12) k++; if (k !== passo) aoVerso(k);
  const i = raiz.querySelector('.au-pt .on i'); if (i) i.style.transform = `scaleX(${Math.min(1, t / x[6])})`;
  if (t >= x[6]) { if (som) som.para(); som = null; parado = x[6]; if (CENAS[n].fim) Som.fx(CENAS[n].fim); tProx = setTimeout(() => { if (v === vez) { if (n < CENAS.length - 1) cena(n + 1); else termina(); } }, n < CENAS.length - 1 ? 650 : 2200); return; }
  quadro = requestAnimationFrame(() => anda(v));
}
function termina() { vez++; clearTimeout(tProx); cancelAnimationFrame(quadro); if (som) som.para(); som = null; tocando = false; acabou = true; if (n !== CENAS.length - 1) return; aoVerso(6); $('.au-pt .on i').style.transform = 'none'; LS.por('aula', 1); raiz.classList.add('acabou'); $('.au-fim').hidden = false; $('.au-fim').innerHTML = raiz.dataset.fim; botao(); }
const valor = (txt, k, exato) => { let r = ''; for (const m of (txt || '').matchAll(/(\d):([^:]+?)(?=,\d:|$)/g)) if (exato ? +m[1] === k : +m[1] <= k) r = m[2]; return r; };
/** Leva o palco ao verso k: quem entra, quem sai, quem se mexe. */
function aoVerso(k) {
  const antes = passo; passo = k; raiz.querySelectorAll('.au-vs p').forEach((p, i) => { p.className = i === k - 1 ? 'on' : i < k - 1 ? 'foi' : ''; });
  raiz.querySelectorAll('.au-pal .e').forEach(e => {
    const d = e.dataset, on = k >= +d.e && k < +d.s; e.classList.toggle('on', on); if (e.classList.contains('fu')) return;
    const p = valor(d.p, k), [x, y] = (p || d.x + ',' + d.y).split(','); e.style.transform = `translate(calc(var(--u)*${x}),calc(var(--u)*${y})) translate(-50%,-50%)`;
    const m = valor(d.m, k, true), g = e.querySelector('.g'); g.className = 'g' + (on && m ? ' m-' + m.replace('ç', 'c') : ''); e.classList.toggle('v5', k >= 5);
    const c = e.querySelector('[data-t]'); if (c && c.dataset.t) { const r = valor(c.dataset.t, k) || c.dataset.r; if (c.dataset.vale !== r) { c.dataset.vale = r; c.className = `ct t-${PAPEIS[r].time}${k ? ' virou' : ''}`; c.querySelector('img').src = `img/papeis/${r}.webp`; } }
  });
  const f = CENAS[n].fx; if (f && f[k] && k > antes && temSom) Som.fx(f[k]);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });
