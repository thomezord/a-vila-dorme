// Ponte com os apps de Android e iPhone. Na página comum, NO_APP é falso e nada daqui age. O app usa estes mesmos arquivos (ver app/LEIAME.md).
const C = window.Capacitor;
export const NO_APP = !!(C && C.isNativePlatform && C.isNativePlatform()), IPHONE = NO_APP && !!C.getPlatform && C.getPlatform() === 'ios', SITE = 'https://aviladorme.com.br/';
const chama = (peca, f, o = {}) => C.nativePromise(peca, f, o), calado = p => p.catch(() => {}), ouve = (ev, f) => C.nativeCallback('App', 'addListener', { eventName: ev }, f);
const prazo = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('tempo')), ms))]);
const codigo = u => { const m = /#(r|tv)=([a-z]{4})\b/i.exec(u || ''); return m ? `#${m[1].toLowerCase()}=${m[2].toUpperCase()}` : ''; };

/** Avisa o app de que o jogo abriu bem, liga o botão voltar e os convites. Sem este aviso, o app desfaz a última atualização. */
let livre = () => true;
export function ligar({ voltar, parado }) {
  livre = parado;
  calado(chama('Versao', 'pronto')); setTimeout(() => calado(chama('SplashScreen', 'hide')), 150);
  ouve('backButton', () => { if (!voltar()) calado(chama('App', 'minimizeApp')); });
  ouve('appUrlOpen', e => { const h = codigo(e && e.url); if (h && h !== location.hash) location.hash = h; });
}
/** Convite que abriu o app, uma vez só; ou a roda em que a pessoa ia entrar quando o jogo se atualizou. */
export async function convite() {
  try { const v = JSON.parse(localStorage.getItem('uivo2_retoma') || 'null'); localStorage.removeItem('uivo2_retoma'); if (v && Date.now() - v.t < 6e4 && v.h) return v.h; } catch (e) {}
  try { const { url } = (await prazo(chama('App', 'getLaunchUrl'), 1500)) || {}; if (!url || sessionStorage.getItem('abriu') === url) return ''; sessionStorage.setItem('abriu', url); return codigo(url); } catch (e) { return ''; }
}
/** O iPhone não tem navigator.vibrate: usa o motor de toques dele. Aceita um número ou uma sequência [vibra, pausa, vibra…]. */
export function vibra(p) { let t = 0; [].concat(p).forEach((ms, i) => { if (i % 2 === 0) setTimeout(() => calado(chama('Haptics', 'impact', { style: ms > 60 ? 'HEAVY' : ms > 25 ? 'MEDIUM' : 'LIGHT' })), t); t += ms; }); }
export const acorda = sim => calado(chama('KeepAwake', sim ? 'keepAwake' : 'allowSleep'));
export async function manda(blob, texto) {
  const data = await new Promise((ok, no) => { const l = new FileReader(); l.onload = () => ok(l.result.split(',')[1]); l.onerror = no; l.readAsDataURL(blob); });
  const { uri } = await chama('Filesystem', 'writeFile', { path: 'a-vila-dorme.png', data, directory: 'CACHE' });
  return chama('Share', 'share', { title: 'A Vila Dorme', text: texto, files: [uri] }).catch(e => { if (!/cancel/i.test((e && e.message) || '')) throw e; });
}

let indo = null, volta = '';
/**
 * Deixa o app igual ao site: compara versao.json, baixa só o que mudou, confere e recarrega. `h` é a roda para retomar depois.
 * Devolve 'igual', 'velho' (só a loja resolve) ou 'falhou' (sem internet ou download incompleto: segue com o que tem).
 */
export const emDia = (h = '') => { volta = h || volta; if (h) try { localStorage.setItem('uivo2_retoma', JSON.stringify({ h, t: Date.now() })); } catch (e) {} return indo = indo || compara().finally(() => { indo = null; volta = ''; try { localStorage.removeItem('uivo2_retoma'); } catch (e) {} }); };
async function compara() {
  try {
    const le = (u, o) => fetch(u, o).then(r => { if (!r.ok) throw new Error('versao'); return r.json(); });
    const [aqui, la, app] = await prazo(Promise.all([le('versao.json'), le(SITE + 'versao.json?t=' + Date.now(), { cache: 'no-store' }), chama('App', 'getInfo')]), 5000);
    if (la.app > +app.build) return 'velho'; if (la.v === aqui.v || la.n <= aqui.n) return 'igual';
    await prazo(chama('Versao', 'baixar', { versao: la.v, arquivos: la.arquivos }), 45000);
    if (!volta && !livre()) return 'falhou'; // no meio de outra coisa: a versão já baixada entra na próxima abertura
    await chama('Versao', 'usar', { versao: la.v }); return new Promise(() => {}); // a página recarrega aqui
  } catch (e) { console.warn('atualização', e && e.message); return 'falhou'; }
}
