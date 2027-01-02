// Robô do teste no iPhone virtual: joga o treino e uma roda de verdade, e escreve cada passo em Documents/teste.txt.
// O fluxo iphone.yml coloca este arquivo só na cópia de teste; ele nunca vai para a loja.
(async () => {
  const $ = s => document.querySelector(s), dorme = ms => new Promise(r => setTimeout(r, ms)), C = window.Capacitor; let t = '';
  const linha = async l => { t += l + '\n'; await C.nativePromise('Filesystem', 'writeFile', { path: 'teste.txt', data: t, directory: 'DOCUMENTS', encoding: 'utf8' }); };
  const ok = (c, m) => linha((c ? 'ok    ' : 'FALHA ') + m), ate = async (f, seg = 15) => { for (let i = 0; i < seg * 5; i++) { try { if (typeof f === 'string' ? $(f) : f()) return true; } catch (e) {} await dorme(200); } return false; };
  const toca = async s => { await ate(s, 10); const b = $(s); if (!b || b.disabled) await ok(false, 'toca ' + s); b?.click(); await dorme(600); };
  const foto = async n => { await dorme(300); await linha('FOTO ' + n); await dorme(4000); };
  const passo = () => { const X = __uivo, g = X.g, c = s => { const b = $(s); if (b && !b.disabled) { b.click(); return true; } }; if (!g || X.ui.festaOn && c('[data-a=fechaFesta]')) return; if (X.ui.cena) return c('[data-a=cenaMais]'); const f = g.meta.fase;
    if (f === 'folheto') { const e = $('[data-segura=fol]'); if (e && !X.ui.viu) { e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); setTimeout(() => document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })), 120); } return c('[data-a=decorei]'); }
    if (f === 'dia') return $('[data-a=dormir].verde') || c('[data-a=dormir]'); if (f === 'berlinda') return c('[data-a=pronto]'); if (f === 'juri') return c('[data-a=juri]'); if (f === 'fim' || f === 'sala') return; if (!$('.grade .on')) c('.grade [data-a=sel]:not(.on)'); c('[data-a=noiteOk]') || c('[data-a=votar]') || c('[data-a=atirar]'); };
  addEventListener('error', e => linha('FALHA erro na página: ' + e.message)); addEventListener('unhandledrejection', e => linha('FALHA promessa: ' + (e.reason?.message || e.reason)));
  try {
    await linha('margens e navegador: ' + innerWidth + 'x' + innerHeight + ' ' + navigator.userAgent);
    const abriu = await ate('#estudio video', 6), v = $('#estudio video'); await ok(abriu && await ate(() => v.currentTime > .4, 6), 'abertura da Thomezord toca' + (v ? ' (muda: ' + v.muted + ')' : '')); await ate(() => v.currentTime > 3.9, 8); await linha('FOTO 1-estudio');
    await ok(await ate(() => !$('#estudio'), 12), 'abertura termina sozinha'); await ok(await ate('[data-a=ir][data-v=criar]'), 'início'); await foto('2-inicio');
    const c = new AudioContext(), b = await c.decodeAudioData(await (await fetch('voz/cordel/noite0.mp3')).arrayBuffer()); c.close(); await ok(b.duration > 1, 'voz do narrador abre'); await linha('sessão de áudio: ' + (navigator.audioSession ? navigator.audioSession.type : 'não existe'));
    for (const [p, f, o] of [['Versao', 'pronto', {}], ['Haptics', 'impact', { style: 'LIGHT' }], ['KeepAwake', 'keepAwake', {}], ['App', 'getInfo', {}]]) await C.nativePromise(p, f, o).then(() => ok(true, 'peça ' + p), e => ok(false, `peça ${p}: ${e.message}`));
    await toca('[data-a=ir][data-v=treino]'); await toca('[data-a=treinar]'); await ok(await ate(() => __uivo.g.meta.fase === 'folheto'), 'treino começa'); await foto('3-folheto'); for (let i = 0; i < 30 && __uivo.g.meta.fase === 'folheto'; i++) { passo(); await dorme(400); } await ok(__uivo.g.meta.fase === 'noite', 'treino chega à noite'); await foto('4-noite');
    await toca('[data-a=menu]'); await toca('[data-a=sair]'); if (__uivo.tela !== 'inicio') await toca('[data-a=sair]'); await ok(await ate(() => __uivo.tela === 'inicio', 5), 'sair da partida');
    await toca('[data-a=ir][data-v=criar]'); $('#nm').value = 'iPhone'; $('#nm').dispatchEvent(new Event('input', { bubbles: true })); const t0 = Date.now(); await toca('[data-a=criar]'); const criou = await ate('.codao', 30); await ok(criou, criou ? `roda de verdade criada em ${Math.round((Date.now() - t0) / 100) / 10}s` : 'roda de verdade: ' + (__uivo.erro || 'nada apareceu')); await foto('5-roda');
    if (criou) {
      for (let i = 0; i < 5; i++) { await toca('[data-a=robo]'); } await toca('[data-a=sorte][data-v="1"]'); await foto('6-surpresa'); await toca('[data-a=comecar]'); const fases = new Set();
      for (const q = Date.now(); Date.now() - q < 300000 && !(__uivo.g.meta.fase === 'fim' && !__uivo.ui.cena && !__uivo.ui.festaOn);) { passo(); const f = __uivo.g.meta.fase; if (!fases.has(f)) { fases.add(f); if (f === 'dia') await foto('7-dia'); } await dorme(450); }
      await ok(fases.has('fim'), 'partida inteira pela internet: ' + [...fases].join(', ')); await foto('8-fim'); await __uivo.rede.apagar(__uivo.code).catch?.(() => {});
    }
  } catch (e) { await linha('FALHA ' + e.message); }
  await linha('FIM');
})();
