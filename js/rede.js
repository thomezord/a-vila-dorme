// Onde a partida mora: Firebase (mesa), memória (treino e um celular só) ou canal local (testes).
const CFG = { apiKey: 'AIzaSyCY53YutGLdDvgX1mA7BN1WGbJvbAcHbFc', authDomain: 'uivo-48d9d.firebaseapp.com', databaseURL: 'https://uivo-48d9d-default-rtdb.firebaseio.com', projectId: 'uivo-48d9d', appId: '1:217608875079:web:5fe09526bfd550b4c79562' };
const RAIZ = c => 'vila/' + c, EMU = location.hostname === 'localhost' && new URLSearchParams(location.search).get('rede') === 'emu';
const copia = o => (o == null ? null : JSON.parse(JSON.stringify(o)));
function por(o, path, v) { const k = path.split('/'); let x = o; k.slice(0, -1).forEach(a => { if (x[a] == null || typeof x[a] !== 'object') x[a] = {}; x = x[a]; }); if (v == null) delete x[k.at(-1)]; else x[k.at(-1)] = copia(v); }

export function memoria() {
  let g = null; const s = new Set(); const avisa = () => { const c = copia(g); queueMicrotask(() => s.forEach(f => f(c))); };
  return { tipo: 'memoria', existe: async () => !!g, criar: async (c, v) => { g = copia(v); avisa(); }, assinar(c, f) { s.add(f); avisa(); return () => s.delete(f); },
    async mudar(c, m) { if (!g) return; Object.entries(m).forEach(([p, v]) => por(g, p, v)); avisa(); }, async transacao(c, f) { const n = f(copia(g)); if (n !== undefined) { g = copia(n); avisa(); } }, agora: () => Date.now(), presenca() { return () => {}; }, apagar: async () => { g = null; }, conexao: f => f(true) };
}
export function canal() { // só para testes com várias abas no mesmo navegador
  const bc = new BroadcastChannel('uivo'), s = {}, K = c => 'uivo_canal_' + c, ler = c => JSON.parse(localStorage.getItem(K(c)) || 'null');
  const avisa = (c, g = ler(c)) => (s[c] || []).forEach(f => f(copia(g))), grava = (c, g) => { localStorage.setItem(K(c), JSON.stringify(g)); bc.postMessage([c, copia(g)]); queueMicrotask(() => avisa(c)); };
  bc.onmessage = e => avisa(e.data[0], e.data[1]);
  return { tipo: 'canal', sente: true, existe: async c => !!ler(c), criar: async (c, v) => grava(c, v), assinar(c, f) { (s[c] = s[c] || []).push(f); queueMicrotask(() => f(ler(c))); return () => { s[c] = s[c].filter(x => x !== f); }; },
    async mudar(c, m) { const g = ler(c); if (!g) return; Object.entries(m).forEach(([p, v]) => por(g, p, v)); grava(c, g); }, async transacao(c, f) { const n = f(ler(c)); if (n !== undefined && n) grava(c, n); }, agora: () => Date.now(), presenca(c, p, v = true) { const poe = x => { const g = ler(c); if (g) { por(g, p, x); grava(c, g); } }, sai = () => poe(null); poe(v); addEventListener('pagehide', sai); return () => { removeEventListener('pagehide', sai); sai(); }; }, apagar: async c => localStorage.removeItem(K(c)), conexao: f => f(true) };
}
const script = src => new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => no(new Error('rede')); document.head.append(e); });
let fb;
/** Cada celular ganha uma identidade anônima (`uid`), sem cadastro. Só quem está em `q` lê e altera a sala; as regras ficam em banco/. */
export function firebaseRede() {
  return fb = fb || (async () => {
    if (!window.firebase) await script('lib/firebase-app-compat.js');
    await Promise.all([!window.firebase.database && script('lib/firebase-database-compat.js'), !window.firebase.auth && script('lib/firebase-auth-compat.js')]);
    if (!firebase.apps.length) { firebase.initializeApp(CFG); if (EMU) { firebase.auth().useEmulator('http://localhost:9099'); firebase.database().useEmulator('localhost', 9000); } }
    const db = firebase.database(), au = firebase.auth(); let dif = 0;
    db.ref('.info/serverTimeOffset').on('value', s => { dif = s.val() || 0; });
    const prazo = (p, ms = 12000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('tempo')), ms))]);
    const antes = await prazo(new Promise(ok => { const s = au.onAuthStateChanged(u => { ok(u); queueMicrotask(() => s()); }); }));
    const uid = (antes || (await prazo(au.signInAnonymously())).user).uid, quieto = e => console.warn('rede', e && (e.code || e.message));
    return { tipo: 'firebase', sente: true,
      existe: async c => (await prazo(db.ref(RAIZ(c) + '/meta').get())).exists(),
      criar(c, v) { const g = copia(v); g.meta.criado = firebase.database.ServerValue.TIMESTAMP; g.q = { [uid]: g.meta.dono }; return prazo(db.ref(RAIZ(c)).set(g)); },
      /** Entra pela porta e acompanha a sala. Com a partida em andamento, espera do lado de fora (fase 'fora') até a próxima. */
      assinar(c, f, pid) {
        const r = db.ref(RAIZ(c)), eu = r.child('q/' + uid), m = r.child('meta'); let fim = false, solta = () => {};
        const ouve = (x, g) => { const h = x.on('value', g, () => { if (!fim) f(null); }); solta = () => x.off('value', h); };
        const dentro = () => { if (!fim) ouve(r, s => f(s.val())); };
        const fora = () => { if (fim) return; let indo = false; ouve(m, s => { const v = s.val(); if (indo) return; if (!v) return f(null); if (v.fase !== 'sala') return f({ meta: { fase: 'fora', seq: -2, dono: '' }, j: {} }); indo = true; queueMicrotask(() => { solta(); eu.set(pid).then(dentro, () => setTimeout(fora, 800)); }); }); };
        eu.once('value').then(s => (s.exists() ? dentro() : fora()), () => { if (!fim) f(null); });
        return () => { fim = true; solta(); };
      },
      mudar: (c, m) => db.ref(RAIZ(c)).update(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v === undefined ? null : v]))).catch(quieto),
      transacao: (c, f) => db.ref(RAIZ(c)).transaction(g => { if (g === null) return g; const n = f(copia(g)); return n === undefined ? undefined : copia(n); }, null, false).catch(quieto),
      agora: () => Date.now() + dif,
      presenca(c, path, v = true) { const r = db.ref(RAIZ(c) + '/' + path), i = db.ref('.info/connected'), h = i.on('value', s => { if (s.val()) { r.onDisconnect().remove().catch(quieto); r.set(v).catch(quieto); } }); return () => { i.off('value', h); r.onDisconnect().cancel().catch(quieto); r.remove().catch(quieto); }; },
      recado: (id, v) => prazo(db.ref('feedback/' + id).set(v)),
      apagar: c => db.ref(RAIZ(c)).remove().catch(quieto), conexao: f => db.ref('.info/connected').on('value', s => f(!!s.val())) };
  })().catch(e => { fb = null; throw e; });
}
