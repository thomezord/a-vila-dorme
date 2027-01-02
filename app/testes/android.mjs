// Joga no app instalado no Android virtual, junto com o site aberto no Chrome, na mesma roda de verdade.
// Uso: node testes/android.mjs <pasta das fotos>
import { execSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const ID = process.env.APP_ID || 'br.com.aviladorme.teste', LOJA = ID === 'br.com.aviladorme', // versão de loja com chave de teste: o site não a reconhece, então o convite é aberto pelo nome
  SITE = 'https://aviladorme.com.br/', FOTOS = process.argv[2] || 'fotos'; mkdirSync(FOTOS, { recursive: true });
const sh = c => execSync(c, { maxBuffer: 3e7 }).toString(), dorme = ms => new Promise(r => setTimeout(r, ms));
const linhas = []; let ruim = 0; const nota = m => { linhas.push(m); console.log(m); };
const ok = (c, m) => { nota(`${c ? 'ok   ' : 'FALHA'} ${m}`); if (!c) ruim++; return c; };
const foto = n => writeFileSync(`${FOTOS}/${n}.png`, execSync('adb exec-out screencap -p', { maxBuffer: 3e7 }));
const frente = () => /topResumedActivity=.*br\.com\.aviladorme/.test(sh('adb shell dumpsys activity activities')), pid = () => sh(`adb shell pidof ${ID} || true`).trim();
/** Conversa com uma página pelo depurador. */
async function liga(url) {
  const ws = new WebSocket(url), espera = new Map(); let n = 0; await new Promise((r, e) => { ws.onopen = r; ws.onerror = e; }); ws.onmessage = m => { const d = JSON.parse(m.data); espera.get(d.id)?.(d); };
  const cmd = (method, params = {}) => new Promise(r => { const id = ++n; espera.set(id, r); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => r({ result: {} }), 20000); });
  const js = async e => { const d = await cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true, userGesture: true }); if (d.result?.exceptionDetails) throw Error(JSON.stringify(d.result.exceptionDetails).slice(0, 400)); return d.result?.result?.value; };
  const ate = async (e, seg = 20) => { for (let i = 0; i < seg * 4; i++) { if (await js(e).catch(() => false)) return true; await dorme(250); } return false; };
  const tem = (s, seg) => ate(`!!document.querySelector(${JSON.stringify(s)})`, seg), toca = async s => { const f = await tem(s, 10); if (f) await js(`document.querySelector(${JSON.stringify(s)}).click()`); else ok(false, 'não achei ' + s); await dorme(500); };
  return { ws, cmd, js, ate, tem, toca, escreve: (s, v) => js(`(()=>{const i=document.querySelector(${JSON.stringify(s)});i.value=${JSON.stringify(v)};i.dispatchEvent(new Event('input',{bubbles:true}))})()`) };
}
async function app() {
  for (let i = 0; i < 40; i++) { await dorme(1000); const p = pid(); if (!p) continue; try { sh(`adb forward tcp:9333 localabstract:webview_devtools_remote_${p}`); const x = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(x => x.type === 'page'); if (x) { const p = await liga(x.webSocketDebuggerUrl); await dorme(1200); await p.js("document.getElementById('estudio')?.click()").catch(() => {}); return p; } } catch {} }
  throw Error('o app não abriu');
}
async function navegador(url) { const x = await (await fetch('http://127.0.0.1:9444/json/new?' + encodeURIComponent(url), { method: 'PUT' })).json(); return liga(x.webSocketDebuggerUrl); }
/** Um passo de jogador qualquer: faz o que a tela pedir. */
const PASSO = `(()=>{const X=__uivo,g=X.g,q=s=>document.querySelector(s),c=s=>{const b=q(s);if(b&&!b.disabled){b.click();return s}};if(!g)return 'sem g';if(X.ui.festaOn)return c('[data-a=fechaFesta]');if(X.ui.cena)return c('[data-a=cenaMais]')||'cena';const f=g.meta.fase;
  if(f==='folheto'){const e=q('[data-segura=fol]');if(e&&!X.ui.viu){e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));setTimeout(()=>document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true})),120)}return c('[data-a=decorei]')||f}
  if(f==='dia')return q('[data-a=dormir].on')?f:c('[data-a=dormir]')||f;if(f==='berlinda')return c('[data-a=pronto]')||f;if(f==='juri')return q('.juri .on')?f:c('[data-a=juri]')||f;
  if(f==='fim'||f==='sala')return f;if(!q('.grade .on'))c('.grade [data-a=sel]:not(.on)');return c('[data-a=noiteOk]')||c('[data-a=votar]')||c('[data-a=atirar]')||f})()`;
const abre = (extra = '') => sh(`adb shell am start -W ${extra || `-n ${ID}/br.com.aviladorme.MainActivity`}`);
const voltar = () => sh('adb shell input keyevent 4');
let A;
try {
  sh('adb logcat -G 8M');
  // 1. Sem internet: o jogo inteiro vem dentro do app
  sh('adb shell cmd connectivity airplane-mode enable'); abre(); for (const [n, s] of [['01-abertura', 1200], ['01-estudio', 2600], ['01-nome', 1500]]) { await dorme(s); foto(n); } A = await app();
  ok(await A.tem('[data-a=ir][data-v=criar]', 30), 'início abre sem internet'); await dorme(1500); foto('02-inicio');
  const velha = await A.js("fetch('versao.json').then(r=>r.json()).then(v=>v.v)"); nota('versão de dentro do app: ' + velha);
  nota('margens e navegador: ' + await A.js("(()=>{const d=document.createElement('i');d.style.cssText='position:fixed;height:env(safe-area-inset-top);width:env(safe-area-inset-bottom)';document.body.append(d);const q=d.getBoundingClientRect();d.remove();return q.height+' '+q.width+' '+innerWidth+'x'+innerHeight+' '+navigator.userAgent})()"));
  await A.toca('[data-a=ir][data-v=treino]'); await dorme(500); foto('03-treino'); await A.toca('[data-a=treinar]'); await dorme(2500); foto('04-folheto');
  ok(await A.js('__uivo.g.meta.fase') === 'folheto', 'treino começa sem internet');
  ok(await A.js("fetch('voz/cordel/noite0.mp3').then(r=>r.ok)"), 'voz do narrador dentro do app');
  for (let i = 0; i < 25 && await A.js('__uivo.g.meta.fase') === 'folheto'; i++) { await A.js(PASSO); await dorme(500); } ok(await A.js('__uivo.g.meta.fase') !== 'folheto', 'treino anda até a noite'); await dorme(800); foto('05-noite');
  ok(sh('adb shell dumpsys window').split('\n').some(l => /mHoldScreenWindow=Window/.test(l) && /aviladorme/.test(l)), 'tela fica acesa na partida');
  voltar(); ok(await A.ate('!!__uivo.ui.menu', 8), 'voltar do Android abre o menu da partida'); await dorme(400); foto('06-menu');
  voltar(); ok(await A.ate('!__uivo.ui.menu', 8), 'voltar de novo fecha o menu'); voltar(); await A.ate('!!__uivo.ui.menu', 8); await A.toca('[data-a=sair]'); await A.js("document.querySelector('[data-a=sair]')?.click()"); ok(await A.ate("__uivo.tela==='inicio'", 8), 'sair da partida');
  // 2. O app se iguala ao site sozinho
  const certa = JSON.parse(readFileSync('../versao.json', 'utf8')).v; A.ws.close(); sh(`adb shell am force-stop ${ID}`); sh('adb shell cmd connectivity airplane-mode disable'); await dorme(15000);
  abre(); A = await app(); let v = '';
  for (let i = 0; i < 60 && v !== certa; i++) { await dorme(1000); v = await A.js("fetch('versao.json').then(r=>r.json()).then(v=>v.v)").catch(() => ''); }
  ok(velha !== certa && v === certa, `app saiu da versão ${velha} e ficou igual ao site (${v})`); ok(await A.tem('[data-a=ir][data-v=criar]'), 'início depois de atualizar');
  ok(!(await A.js("getComputedStyle(document.documentElement).getPropertyValue('--versao-velha')")), 'estilo novo em uso'); foto('07-atualizado'); await dorme(1500);
  A.ws.close(); sh(`adb shell am force-stop ${ID}`); await dorme(1000); abre(); A = await app(); await A.tem('[data-a=ir][data-v=criar]'); ok(await A.js("fetch('versao.json').then(r=>r.json()).then(v=>v.v)") === certa, 'continua atualizado depois de fechar e abrir');
  // 3. App e site na mesma roda, de verdade
  const cr = spawn('google-chrome', ['--headless=new', '--remote-debugging-port=9444', '--remote-allow-origins=*', '--no-first-run', '--mute-audio', '--window-size=390,844', '--user-data-dir=/tmp/cr', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' }); for (let i = 0; i < 60; i++) { await dorme(1000); if (await fetch('http://127.0.0.1:9444/json/version').then(() => 1, () => 0)) break; }
  await A.toca('[data-a=ir][data-v=criar]'); await A.escreve('#nm', 'App'); await A.toca('[data-a=criar]'); ok(await A.tem('.codao', 30), 'app abre uma roda'); const cod = await A.js('__uivo.code'); await dorme(1500); foto('08-roda');
  const S = await navegador(`${SITE}#r=${cod}`); ok(await S.tem('#nm', 30), 'site abre o convite da roda'); await S.escreve('#nm', 'Site'); await S.toca('[data-a=entrar]');
  ok(await A.ate("Object.values(__uivo.g.j).some(j=>j.nome==='Site')", 20), 'quem entrou pelo site aparece no app'); ok(await S.ate("Object.values(__uivo.g?.j||{}).some(j=>j.nome==='App')", 20), 'quem está no app aparece no site');
  for (let i = 0; i < 4; i++) { await A.js(`__uivo.rede.mudar(__uivo.code,{['j/bteste'+${i}]:{nome:['Zefa','Tonho','Biu','Nena'][${i}],sim:['sol','galo','boi','lua'][${i}],cor:__uivo.g.j[__uivo.eu].cor,ord:Date.now()+${i},bot:true}})`); } await dorme(1200); foto('09-roda-cheia');
  await A.toca('[data-a=comecar]'); const fases = new Set(); let iguais = 0, vezes = 0;
  for (const t = Date.now(); Date.now() - t < 420000;) { await A.js(PASSO).catch(() => {}); await S.js(PASSO).catch(() => {}); await dorme(500); const [a, s] = await Promise.all([A, S].map(p => p.js("__uivo.g&&__uivo.g.meta.fase+__uivo.g.meta.seq").catch(() => ''))); const f = String(a).replace(/\d+$/, ''); if (!fases.has(f)) { fases.add(f); await dorme(500); foto('10-' + fases.size + '-' + f); } vezes++; if (a === s) iguais++; if (f === 'fim' && a === s) break; }
  nota('fases vistas: ' + [...fases].join(', ') + ` | telas iguais em ${iguais} de ${vezes} olhadas`);
  ok(fases.has('fim'), 'partida até o fim com app e site juntos'); ok(await A.js('JSON.stringify(__uivo.g.fim)') === await S.js('JSON.stringify(__uivo.g.fim)'), 'mesmo resultado nos dois');
  for (let i = 0; i < 20 && !(await A.js("!!document.querySelector('[data-a=mandar]')&&!__uivo.ui.festaOn&&!__uivo.ui.cena")); i++) { await A.js(PASSO); await dorme(700); }
  await A.toca('[data-a=mandar]'); let fora = false; for (let i = 0; i < 20 && !fora; i++) { await dorme(1000); fora = /ChooserActivity|ResolverActivity|intentresolver/i.test(sh('adb shell dumpsys activity activities').match(/topResumedActivity=.*/)?.[0] || ''); } ok(fora, 'folheto abre a folha de compartilhar'); foto('11-compartilhar'); voltar(); await dorme(1500);
  // 4. Convite do WhatsApp cai no app, dentro da roda
  await A.js("__uivo.rede.apagar(__uivo.code)"); await dorme(1500); A.ws.close(); sh(`adb shell am force-stop ${ID}`);
  await S.js("sessionStorage.setItem('estudio',1);location.hash=''"); await dorme(4000); await S.tem('[data-a=ir][data-v=criar]'); await S.toca('[data-a=ir][data-v=criar]'); await S.toca('[data-a=criar]'); ok(await S.tem('.codao', 30), 'site abre outra roda'); const c2 = await S.js('__uivo.code');
  sh(`adb shell pm verify-app-links --re-verify ${ID}`); await dorme(12000); nota(sh(`adb shell pm get-app-links ${ID}`).trim());
  if (!LOJA) { sh(`adb shell "am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d '${SITE}#r=${c2}'"`); await dorme(3000); } ok(LOJA || frente(), 'convite abre o app, não o navegador'); if (!frente()) sh(`adb shell "am start -W -a android.intent.action.VIEW -d '${SITE}#r=${c2}' ${ID}"`);
  A = await app(); ok(await A.ate(`__uivo.code==='${c2}'&&!!__uivo.g`, 30), 'convite leva para a roda certa'); await dorme(1200); foto('12-convite'); await A.toca('[data-a=entrar]'); ok(await S.ate("Object.values(__uivo.g.j).some(j=>j.nome==='App')", 20), 'entrou na roda aberta pelo site');
  await S.js('__uivo.rede.apagar(__uivo.code)'); await dorme(1500); cr.kill();
  for (let i = 0; i < 5 && frente(); i++) { voltar(); await dorme(1500); } ok(!frente(), 'voltar no início sai do app');
} catch (e) { ok(false, 'erro: ' + e.message); try { foto('erro'); } catch {} }
if (ruim) try { writeFileSync(`${FOTOS}/logcat.txt`, sh('adb logcat -d -t 6000').split('\n').filter(l => /Capacitor|chromium|AndroidRuntime|aviladorme/i.test(l)).join('\n')); } catch {}
writeFileSync(`${FOTOS}/resultado.txt`, linhas.join('\n') + `\n${ruim} falhas\n`); process.exit(ruim ? 1 : 0);
