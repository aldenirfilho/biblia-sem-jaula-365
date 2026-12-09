// Teste da sincronização "ao vivo" (v5): vários aparelhos e abas abertos ao mesmo tempo, sem clicar em nada.
// ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X
// Sirva uma pasta com /biblia-sem-jaula-365 e /realmetaverso (ex.: links simbólicos) e rode:
//   BASE=http://localhost:8822 node tools/test_ao_vivo.js
const { chromium } = require('playwright');
const crypto = require('crypto');
const BASE = process.env.BASE || 'http://localhost:8822';
const APP = BASE + '/biblia-sem-jaula-365/';
const PORTAL = BASE + '/realmetaverso/biblia365/';
const TOKEN = 'ghp_' + 'a'.repeat(36);
const gists = {}; let seq = 0; const log = [];
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept, X-GitHub-Api-Version, If-None-Match', 'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS', 'Access-Control-Expose-Headers': 'ETag, x-ratelimit-remaining' };
const etagDe = g => '"' + crypto.createHash('sha1').update(JSON.stringify(g.files) + g.description).digest('hex') + '"';

async function apiFalsa(route) {
  const req = route.request(), url = new URL(req.url()), m = req.method();
  if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
  const json = (status, body, extra = {}) => route.fulfill({ status, headers: Object.assign({ 'Content-Type': 'application/json' }, CORS, extra), body: body == null ? '' : JSON.stringify(body) });
  if ((req.headers()['authorization'] || '') !== 'Bearer ' + TOKEN) return json(401, { message: 'Bad credentials' });
  if (url.pathname === '/gists' && m === 'GET') { log.push('LIST'); return json(200, Object.values(gists).map(g => ({ id: g.id, files: Object.fromEntries(Object.keys(g.files).map(k => [k, { filename: k }])) }))); }
  if (url.pathname === '/gists' && m === 'POST') { const b = JSON.parse(req.postData()); const id = 'g' + (++seq); gists[id] = { id, description: b.description, files: b.files }; log.push('POST'); return json(201, gists[id]); }
  const mm = /^\/gists\/(\w+)$/.exec(url.pathname);
  if (mm && gists[mm[1]]) {
    const g = gists[mm[1]], et = etagDe(g);
    if (m === 'GET') {
      if (req.headers()['if-none-match'] === et) { log.push('GET 304'); return route.fulfill({ status: 304, headers: Object.assign({ ETag: et }, CORS) }); }
      log.push('GET 200');
      return json(200, { id: g.id, files: Object.fromEntries(Object.entries(g.files).map(([k, v]) => [k, { filename: k, content: v.content, truncated: false }])) }, { ETag: et });
    }
    if (m === 'PATCH') { const b = JSON.parse(req.postData()); for (const [k, v] of Object.entries(b.files)) g.files[k] = v; if (b.description) g.description = b.description; log.push('PATCH'); return json(200, g); }
  }
  return json(404, { message: 'Not Found' });
}

const falhas = []; const ok = (c, msg) => { console.log((c ? '✅ ' : '❌ ') + msg); if (!c) falhas.push(msg); };
const espera = ms => new Promise(r => setTimeout(r, ms));
const estado = p => p.evaluate(() => JSON.parse(localStorage.getItem('bsj365.codice.v1') || '{}'));
const feito = (e, k) => (+((e.feitos || {})[k]) || 0) > 0;
async function ate(cond, limite = 25000, passo = 250) { const t0 = Date.now(); while (Date.now() - t0 < limite) { if (await cond()) return Date.now() - t0; await espera(passo); } return -1; }

(async () => {
  const br = await chromium.launch();
  const erros = [];
  const contexto = async (ua, w, h) => {
    const ctx = await br.newContext({ userAgent: ua, viewport: { width: w, height: h } });
    await ctx.route('https://api.github.com/**', apiFalsa);
    return ctx;
  };
  const pagina = async (ctx, url, sel) => {
    const p = await ctx.newPage();
    p.on('pageerror', e => erros.push('pageerror ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) erros.push('console ' + m.text()); });
    await p.goto(url); if (sel) await p.waitForSelector(sel);
    return p;
  };
  const ligar = async p => {
    await p.goto(APP + '#/caderno'); await p.waitForSelector('#sync-token');
    await p.fill('#sync-token', TOKEN); await p.click('#sync-form button'); await espera(900);
  };
  const ctxA = await contexto('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1', 390, 844);
  const ctxB = await contexto('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15', 1280, 860);

  // 1) liga nos dois e deixa os dois abertos no "Hoje"
  const a = await pagina(ctxA, APP + '#/hoje', '#titulo-dia'); await ligar(a);
  const b = await pagina(ctxB, APP + '#/hoje', '#titulo-dia'); await ligar(b);
  ok(Object.keys(gists).length === 1, 'iPhone e Mac ligados no mesmo Gist');
  await a.goto(APP + '#/hoje'); await a.waitForSelector('#titulo-dia');
  await b.goto(APP + '#/hoje'); await b.waitForSelector('#titulo-dia');

  // 2) iPhone conclui o Dia 1; o Mac, aberto e parado, segue sozinho para o Dia 2
  await a.click('[data-acao="concluir"]');
  const t1 = await ate(async () => (await b.textContent('.medalha b')).trim() === '2' && feito(await estado(b), 1));
  ok(t1 >= 0 && t1 <= 18000, `Mac parado no Dia 1 foi sozinho para o Dia 2 em ${(t1 / 1000).toFixed(1)} s (limite 18 s), sem clicar em nada`);

  // 3) Mac escreve a nota do Dia 2; o iPhone, aberto no Dia 2, mostra a nota sozinho
  await b.fill('#nota', 'Nota escrita no Mac, ao vivo');
  await a.goto(APP + '#/dia/2'); await a.waitForSelector('#nota');
  const t2 = await ate(async () => (await a.inputValue('#nota')) === 'Nota escrita no Mac, ao vivo');
  ok(t2 >= 0 && t2 <= 18000, `Nota do Mac apareceu no iPhone em ${(t2 / 1000).toFixed(1)} s`);

  // 4) duas abas no mesmo aparelho: mudança numa aparece na outra na hora
  const a2 = await pagina(ctxA, APP + '#/dia/2', '#titulo-dia');
  await a.click('[data-acao="concluir"]');
  const t3 = await ate(async () => a2.url().endsWith('#/dia/3') && feito(await estado(a2), 2), 5000, 100);
  ok(t3 >= 0 && t3 <= 2500, `Segunda aba do iPhone acompanhou na hora (${t3} ms): Dia 2 lido, foi para o Dia 3`);
  await a2.close();

  // 5) portal no Realmetaverso, num aparelho que só abriu o portal (só a chave, sem progresso local)
  const ctxC = await contexto('Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1', 820, 1180);
  const c = await ctxC.newPage();
  c.on('pageerror', e => erros.push('pageerror ' + e.message));
  await c.goto(PORTAL); await c.evaluate(([tk, g]) => localStorage.setItem('bsj365.sync.v1', JSON.stringify({ token: tk, gist: g, ultimo: 0 })), [TOKEN, Object.keys(gists)[0]]);
  const naNuvem = await ate(async () => { const g = Object.values(gists)[0]; const e = JSON.parse(g.files['bsj365-progresso.json'].content).estado; return e.atual === 3 && (+e.feitos['2'] || 0) > 0; }, 10000, 100);
  ok(naNuvem >= 0 && naNuvem <= 4000, `iPhone enviou o Dia 2 para a nuvem em ${(naNuvem / 1000).toFixed(1)} s depois de concluir`);
  await c.reload(); await c.waitForSelector('#p-atual');
  const t4 = await ate(async () => (await c.textContent('#p-feitos')) === '2' && (await c.textContent('#p-atual')) === '3');
  ok(t4 >= 0 && t4 <= 3000 && (await c.textContent('#p-nuvem')).includes('Ao vivo'), `Portal num 3º aparelho mostra o progresso da nuvem: Dia 3, 2 dias lidos (${(t4 / 1000).toFixed(1)} s) · "${(await c.textContent('#p-nuvem')).slice(0, 60)}…"`);
  ok(!(await c.content()).includes(TOKEN), 'Portal não exibe a chave');
  ok(await c.evaluate(() => localStorage.getItem('bsj365.codice.v1')) === null, 'Portal não grava progresso (só lê)');
  await a.goto(APP + '#/dia/3'); await a.waitForSelector('#titulo-dia'); await a.click('[data-acao="concluir"]');
  const t5 = await ate(async () => (await c.textContent('#p-feitos')) === '3' && (await c.textContent('#dia h3')).startsWith('Dia 4'));
  ok(t5 >= 0 && t5 <= 20000, `Portal aberto atualizou sozinho depois que o iPhone leu o Dia 3 (${(t5 / 1000).toFixed(1)} s): 3 dias lidos, card do Dia 4`);

  // 6) consulta econômica: parado, o GitHub responde 304 (nada baixado)
  await espera(6000); // deixa assentar: depois de cada envio, a 1ª conferência baixa a versão nova uma vez
  const n0 = log.length; await espera(20000);
  const parado = log.slice(n0);
  const r304 = parado.filter(x => x === 'GET 304').length, r200 = parado.filter(x => x === 'GET 200').length, rPatch = parado.filter(x => x === 'PATCH').length;
  ok(r304 >= 3 && r200 === 0 && rPatch === 0, `Em 20 s parados: ${r304} consultas 304 (sem baixar nada), ${r200} downloads, ${rPatch} envios`);

  ok(erros.length === 0, 'Sem erros de JavaScript' + (erros.length ? ': ' + erros.join(' | ') : ''));
  const tot = log.reduce((m, x) => (m[x] = (m[x] || 0) + 1, m), {});
  console.log('\nChamadas ao GitHub falso:', JSON.stringify(tot));
  console.log(falhas.length ? `\n❌ ${falhas.length} falha(s)` : '\n🏆 Todos os testes passaram');
  await br.close(); process.exit(falhas.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
