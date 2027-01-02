// Abertura da Thomezord Games em xilogravura, com a voz do Cego: "Tenha medo não, visse? É da Thomezord Games." Um toque pula. Se o vídeo falhar ou demorar, o jogo segue do mesmo jeito.
import { LS } from './util.js';
import { NO_APP } from './nativo.js';
const MADEIRA = '#241811', PAPEL = '#e9d9b0', BATE = 1.95, FORMATOS = [['alta', 720 / 1560], ['em-pe', 720 / 1280], ['deitada', 1280 / 720]];
export let passando = false;
/** Na primeira vez passa inteira; depois começa na pausa antes de "É da Thomezord Games", com o papel já impresso. No navegador, só uma vez por dia. Devolve uma promessa que termina com ela. */
export function abertura(comSom) {
  const hoje = new Date().toDateString(), vista = LS.ler('estudio', '');
  try { if (sessionStorage.getItem('estudio')) return Promise.resolve(); sessionStorage.setItem('estudio', 1); } catch (e) { /* sem armazenamento */ }
  if ((!NO_APP && vista === hoje) || matchMedia('(prefers-reduced-motion:reduce)').matches) return Promise.resolve();
  LS.por('estudio', hoje); passando = true;
  return new Promise(pronto => {
    const tela = innerWidth / innerHeight, dist = r => Math.abs(Math.log(r / tela)), [nome, razao] = FORMATOS.reduce((a, b) => (dist(b[1]) < dist(a[1]) ? b : a));
    const cx = document.createElement('div'), v = document.createElement('video'), aviso = document.createElement('p');
    cx.id = 'estudio'; cx.tabIndex = 0; cx.setAttribute('role', 'button'); cx.setAttribute('aria-label', 'Thomezord Games. Toque para pular.');
    cx.style.cssText = `position:fixed;inset:0;z-index:1000;background:${vista ? PAPEL : MADEIRA};overflow:hidden;outline:none;cursor:pointer;transition:opacity .35s linear;touch-action:manipulation;-webkit-tap-highlight-color:transparent`;
    v.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;object-fit:${dist(razao) < .08 ? 'cover' : 'contain'}`;
    aviso.textContent = 'Toque para começar'; aviso.hidden = true;
    aviso.style.cssText = `position:absolute;left:0;right:0;top:50%;margin:-.6em 0 0;text-align:center;font:30px/1.2 "Londrina Solid",sans-serif;color:${vista ? '#241811' : '#f0e0b8'};pointer-events:none`;
    v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.disablePictureInPicture = true; v.muted = !comSom;
    let estado = 'abre', vigia, quadro, desde = 0; const limite = (ms, f) => { clearTimeout(vigia); vigia = setTimeout(f, ms); };
    function sai() {
      if (estado === 'fim') return; estado = 'fim'; passando = false; clearTimeout(vigia); cancelAnimationFrame(quadro); removeEventListener('keydown', tecla, true); document.removeEventListener('visibilitychange', escondeu);
      cx.style.opacity = '0'; cx.style.pointerEvents = 'none'; const g = v.volume; let n = 0; const baixa = setInterval(() => { try { v.volume = Math.max(0, g * (1 - ++n / 8)); } catch (e) { /* o iPhone não deixa */ } if (n >= 8) clearInterval(baixa); }, 40);
      setTimeout(() => { v.pause(); v.removeAttribute('src'); v.load(); cx.remove(); }, 380); pronto();
    }
    function pede() { estado = 'espera'; clearTimeout(vigia); aviso.hidden = false; cx.setAttribute('aria-label', 'Toque para começar'); }
    function comeca() {
      estado = 'toca'; desde = performance.now(); aviso.hidden = true; cx.setAttribute('aria-label', 'Thomezord Games. Toque para pular.'); limite(5000, sai);
      const p = v.play(); if (p) p.catch(e => { if (estado !== 'toca') return; if (e.name === 'NotAllowedError' && !v.muted) pede(); else sai(); });
    }
    const toque = e => { e.preventDefault(); if (estado === 'espera') comeca(); else if (performance.now() - desde > 500) { e.stopPropagation(); sai(); } };
    const tecla = e => { if (!e.repeat && ['Enter', ' ', 'Escape'].includes(e.key)) { e.stopPropagation(); toque(e); } };
    const escondeu = () => { if (document.hidden && estado === 'toca') sai(); };
    const cor = () => { if (v.currentTime >= BATE) cx.style.background = PAPEL; else quadro = requestAnimationFrame(cor); };
    cx.addEventListener('click', toque); addEventListener('keydown', tecla, true); document.addEventListener('visibilitychange', escondeu);
    v.addEventListener('playing', () => { limite(9000, sai); cancelAnimationFrame(quadro); cor(); }); v.addEventListener('ended', sai); v.addEventListener('error', sai);
    cx.append(v, aviso); document.body.append(cx); v.src = `estudio/${nome}.mp4${vista ? '#t=2.35' : ''}`; comeca();
  });
}
/** Botão voltar do Android durante a abertura. */
export const pula = () => { const c = document.getElementById('estudio'); if (!c || !passando) return false; c.click(); return true; };
