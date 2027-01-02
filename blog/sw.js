/* Service worker · Mensagens que Importam (site) · ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X
   - páginas: rede primeiro; sem internet, a cópia guardada daquela página;
   - PDFs: guardados por inteiro quando abertos; sem internet, um PDF nunca aberto mostra um aviso, nunca outra página;
   - nunca guarda respostas parciais (Range, 206), de erro ou redirecionadas sem limpar. */
const VERSAO = "mqi-8093955119";
const NUCLEO = ["./", "assets/site.css?v=8523d8e1", "assets/site.js?v=dd86033b", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
const PAGINAS = ["ancoras/", "biblioteca/", "busca/", "casas/", "codice/", "codice/001-o-rito-sem-a-pratica-e-casca/", "codice/002-uma-vida-um-mundo-inteiro/", "codice/003-forte-e-quem-se-governa/", "codice/004-a-porta-de-volta-fica-aberta/", "codice/005-a-regra-de-ouro-tres-vezes/", "codice/006-fe-que-nao-vira-gesto-nao-chegou/", "codice/007-o-coracao-e-o-que-conta/", "codice/008-o-doente-a-sua-frente/", "codice/009-a-lingua-leme-pequeno-navio-grande/", "codice/010-reconciliar-antes-de-rezar/", "codice/011-o-estrangeiro-e-o-teste/", "codice/012-se-nao-agora-quando/", "codice/013-toda-pessoa-carrega-dignidade/", "codice/014-honrar-quem-nos-trouxe/", "codice/015-rico-e-quem-se-contenta/", "codice/016-depois-do-aperto-vem-a-folga/", "codice/017-justica-sem-torcida/", "codice/018-plante-mesmo-sem-ver-a-sombra/", "codice/019-diferentes-para-se-conhecerem/", "codice/020-responder-ao-mal-com-o-bem/", "codice/021-quem-cuida-da-criacao/", "codice/022-setenta-vezes-sete/", "codice/023-a-mao-esquerda-nao-precisa-saber/", "codice/024-examine-tudo-guarde-o-bom/", "codice/025-nao-julgue-antes-de-estar-no-lugar/", "codice/026-escolhe-a-vida/", "codice/027-ninive-a-cidade-da-segunda-chance/", "codice/028-paz-se-persegue/", "codice/029-balanca-justa/", "codice/030-paciencia-e-forca-em-camera-lenta/", "codice/031-competir-so-no-bem/", "diario/", "estudos/", "estudos/2026-10-24-marcos-2-27-3-5/", "estudos/2026-10-24-rute-1/", "estudos/2026-10-24-rute-2/", "estudos/2026-10-26-rute-3/", "estudos/2026-10-27-livro-de-mormon-s01-portal/", "estudos/2026-10-27-rute-4/", "estudos/2026-10-28-livro-de-mormon-s02-1-nefi-1-2/", "estudos/2026-11-02-1-samuel-1/", "estudos/2026-11-03-1-samuel-3/", "estudos/2026-11-04-alcorao-2-124-129-ibrahim-e-ismail/", "estudos/2026-11-04-kama-sutra-sessao-1/", "estudos/2026-11-04-livro-de-mormon-s03-1-nefi-3-5/", "estudos/2026-11-04-tora-chayei-sara-genesis-23-25/", "estudos/2026-11-05-mp1-vozes-do-oriente/", "estudos/2026-11-08-1-samuel-4-7/", "estudos/2026-11-10-1-nefi-6-9/", "estudos/2026-11-11-alcorao-3-103-14-24-12-92/", "estudos/2026-11-17-1-samuel-8/", "estudos/2026-11-17-alcorao-2-246-251/", "estudos/2026-12-09-tiago-2-17/", "estudos/2026-12-10-proverbios-4-18/", "estudos/2026-12-11-proverbios-28-13/", "estudos/2026-12-12-salmos-103-14/", "estudos/2026-12-13-1-corintios-6-12/", "estudos/2026-12-14-joao-7-24/", "estudos/2026-12-15-atos-20-35/", "estudos/2026-12-16-salmos-118-24/", "estudos/2026-12-17-samyutta-nikaya-56-11/", "estudos/2026-12-18-kant-o-que-e-esclarecimento/", "estudos/2026-12-20-proverbios-4-18/", "estudos/2026-12-21-proverbios-28-13/", "estudos/2026-12-22-salmos-103-14/", "estudos/2026-12-23-1-corintios-6-12/", "estudos/2026-12-24-joao-7-24/", "estudos/2026-12-25-atos-20-35/", "estudos/2026-12-26-salmos-118-24/", "estudos/2026-12-27-samyutta-nikaya-56-11/", "estudos/2026-12-28-kant-o-que-e-esclarecimento/", "estudos/2026-12-29-tiago-2-17/", "estudos/2026-12-30-proverbios-4-18/", "estudos/2026-12-31-proverbios-28-13/", "estudos/2027-01-01-salmos-103-14/", "estudos/2027-01-02-1-corintios-6-12/", "manifesto/", "neurodiversos/", "perguntas/", "realmetaverso/", "universo/", "assets/busca.json"];
const fresco = (u) => new Request(u, { cache: "reload" });   /* na instalação, nada de cópia velha do navegador */
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(NUCLEO.map(fresco)).then(() =>
    /* o resto do site entra aos poucos: se uma página falhar, as outras seguem */
    Promise.all(PAGINAS.map((u) => c.add(fresco(u)).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("mqi-") && k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
const ePdf = (url) => /\.pdf$/i.test(url.pathname);
/* chave da cópia: sem #, sem ?; "pasta/index.html" e "pasta/" são a mesma página */
function chave(url) {
  const u = new URL(url); u.hash = ""; u.search = "";
  if (u.pathname.endsWith("/index.html")) u.pathname = u.pathname.slice(0, -10);
  return u.href;
}
/* resposta redirecionada não pode servir a uma navegação: guarda-se uma cópia limpa */
const limpa = async (r) => (r.redirected ? new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }) : r);
function guardar(e, k, resp) {
  if (resp && resp.status === 200 && (resp.type === "basic" || resp.type === "cors")) {
    const copia = resp.clone();
    e.waitUntil(limpa(copia).then((r) => caches.open(VERSAO).then((c) => c.put(k, r))).catch(() => {}));
  }
  return resp;
}
function pdfSemCopia(url) {
  const nome = decodeURIComponent(url.pathname.split("/").pop());
  const h = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>PDF sem cópia · Mensagens que Importam</title><style>body{margin:0;background:#24272c;color:#efe6d2;font:17px/1.6 system-ui,sans-serif}' +
    'main{max-width:34rem;margin:14vh auto 0;padding:0 22px}h1{font:700 1.5rem/1.25 Georgia,serif;color:#e6c37a}a{color:#9fd8e0}code{word-break:break-all}</style></head>' +
    '<body><main><h1>Este PDF ainda não está guardado</h1><p>Sem internet agora. O PDF <code></code> nunca foi aberto neste aparelho, então não há cópia dele.</p>' +
    '<p>Com internet, abra-o uma vez: depois ele fica guardado e abre offline.</p><p><a href="' + chave(self.registration.scope) + '">Voltar ao blog</a> · ' +
    '<a href="javascript:location.reload()">Tentar de novo</a></p></main></body></html>';
  return new Response(h.replace("<code></code>", "<code>" + nome.replace(/[<>&"]/g, "") + "</code>"),
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;   /* pedaços de PDF: direto ao servidor */
  const url = new URL(req.url);
  const fonte = url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com");
  if (fonte) { e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => guardar(e, req, r)))); return; }
  if (url.origin !== location.origin) return;
  const k = chave(req.url);
  if (req.mode === "navigate" || ePdf(url)) {
    /* páginas e PDFs: rede primeiro (conteúdo novo), cópia guardada se estiver sem internet */
    e.respondWith(fetch(req).then((r) => guardar(e, k, r)).catch(() =>
      caches.match(k, { ignoreSearch: true }).then((hit) => hit || (ePdf(url) ? pdfSemCopia(url) :
        caches.match(chave(self.registration.scope)).then((r) => r || Response.error())))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => guardar(e, req, r))));
});
