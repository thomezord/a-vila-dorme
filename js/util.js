export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const LS = { ler(k, p = null) { try { const v = localStorage.getItem('uivo2_' + k); return v == null ? p : JSON.parse(v); } catch (e) { return p; } }, por(k, v) { try { localStorage.setItem('uivo2_' + k, JSON.stringify(v)); } catch (e) {} } };
export const sorteia = (n, a = 'abcdefghjkmnpqrstuvwxyz23456789') => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => a[x % a.length]).join('');
export const lista = l => l.length < 2 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
export const um = a => a[Math.floor(Math.random() * a.length)];

// Atualiza a tela trocando só o que mudou, para não piscar imagem nem perder foco.
function mudarNo(x, y) {
  if (x.nodeType === 3) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; return; }
  if (x.nodeType !== 1 || (x.hasAttribute('data-fixo') && y.hasAttribute('data-fixo') && x.id === y.id)) return;
  for (const a of [...x.attributes]) if (!y.hasAttribute(a.name) && a.name !== 'data-vivo') x.removeAttribute(a.name);
  for (const a of y.attributes) if (x.getAttribute(a.name) !== a.value) x.setAttribute(a.name, a.value);
  if (x.tagName === 'INPUT') { if (x.type === 'checkbox') x.checked = y.hasAttribute('checked'); return; }
  filhos(x, y);
}
function filhos(a, b) {
  const chaves = new Map(); for (const n of a.children) if (n.dataset && n.dataset.k) chaves.set(n.dataset.k, n);
  let cur = a.firstChild;
  for (const y of [...b.childNodes]) {
    const k = y.nodeType === 1 && y.dataset.k; let x = k ? chaves.get(k) : cur;
    if (!k) while (x && x.nodeType === 1 && x.dataset.k) x = x.nextSibling;
    if (x && x.nodeType === y.nodeType && x.nodeName === y.nodeName) { if (x !== cur) a.insertBefore(x, cur); else cur = cur.nextSibling; mudarNo(x, y); chaves.delete(k); }
    else a.insertBefore(y.cloneNode(true), cur);
  }
  while (cur) { const n = cur.nextSibling; cur.remove(); cur = n; }
}
export function pintar(alvo, html) { const t = document.createElement('template'); t.innerHTML = html; filhos(alvo, t.content); }
