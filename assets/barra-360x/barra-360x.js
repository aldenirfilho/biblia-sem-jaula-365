/*! Barra 360X · barra de ferramentas de leitura e destaque do Projeto 360X
 *  Modos Seleção / Frase / Parágrafo, 4 marca-textos, estrela, sublinhado, borracha, desfazer,
 *  busca na página, letra −/+, tema, índice, caderno de destaques, tela cheia e as
 *  comemorações do Agente Códice 360X. Tudo fica salvo só neste aparelho (localStorage).
 *  Uso: <script src="assets/barra-360x/barra-360x.js" defer></script>
 *  Opcional no <script>: data-titulo="Nome do site" data-conteudo="main" data-app="../../realmetaverso/codice-360x/"
 *  Apps de uma página só (SPA): data-spa="1" guarda os destaques por rota (#/…) ou pela chave que o app der em
 *  window.B360_APP.chave(); data-app-prefs="1" deixa fonte, tamanho e tema com o app (window.B360_APP.dys/menos/mais/tema).
 *  Elementos com role=button que aceitam marca-texto: atributo data-b360-ok.
 */
(function(){'use strict';
if(window.__barra360)return;window.__barra360=1;
const SCR=document.currentScript||[...document.scripts].find(s=>/barra-360x\.js/.test(s.src));
const BASE=SCR&&SCR.src?new URL('.',SCR.src).href:'';
const CFG={titulo:(SCR&&SCR.dataset.titulo)||'',conteudo:(SCR&&SCR.dataset.conteudo)||'',app:(SCR&&SCR.dataset.app)||'https://aldenirfilho.github.io/realmetaverso/codice-360x/',spa:!!(SCR&&SCR.dataset.spa),appPrefs:!!(SCR&&SCR.dataset.appPrefs)};
const APP=()=>window.B360_APP||{};
const chave=()=>{const b=location.pathname.replace(/index\.html?$/,'');if(!CFG.spa)return b;let k='';try{k=APP().chave&&APP().chave()}catch(e){}return b+'#'+(k||location.hash.replace(/^#\/?/,'').split('?')[0]||'inicio')};
const LS='barra360:';let PG=chave();
const get=(k,d)=>{try{const v=localStorage.getItem(LS+k);return v===null?d:JSON.parse(v)}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem(LS+k,JSON.stringify(v))}catch(e){}};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const CORES={am:'🟡 Amarelo',vd:'🟢 Verde',rs:'🩷 Rosa',az:'🔵 Azul',es:'⭐ Estrela',su:'U̲ Sublinhado'};

/* ---------- CSS ---------- */
const css=`
@font-face{font-family:"OpenDyslexic";src:url("${BASE}OpenDyslexic-Regular.woff2") format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"OpenDyslexic";src:url("${BASE}OpenDyslexic-Bold.woff2") format("woff2");font-weight:700;font-display:swap}
#b360{--b-f:#14182a;--b-p:#1c2238;--b-t:#ece4d0;--b-t2:#aba795;--b-o:#d9b25f;--b-l:rgba(217,178,95,.35);position:sticky;top:0;z-index:2147483000;background:var(--b-f);color:var(--b-t);border-bottom:1px solid var(--b-l);font:15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.25)}
html.b360-claro #b360{--b-f:#f3ead6;--b-p:#fbf6ea;--b-t:#2a2316;--b-t2:#685d45;--b-o:#86600f;--b-l:rgba(134,96,15,.35)}
#b360 *{box-sizing:border-box;font-family:inherit}
#b360 .l{display:flex;align-items:center;gap:.35rem;padding:.35rem .6rem;max-width:1200px;margin:0 auto}
#b360 .l2{overflow-x:auto;scrollbar-width:none;padding-top:0}#b360 .l2::-webkit-scrollbar{display:none}#b360 .l2>*{flex:0 0 auto}
#b360 button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.25rem;min-width:38px;min-height:38px;padding:0 .45rem;border-radius:11px;border:1px solid var(--b-l);background:var(--b-p);color:var(--b-t);font-size:15px;white-space:nowrap}
#b360 button:focus-visible{outline:3px solid #4fd8e8;outline-offset:2px}
#b360 .tit{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:700 14px/1.2 Georgia,"Cinzel",serif;letter-spacing:.04em;text-transform:uppercase;color:var(--b-o)}
#b360 .pag{font:13px Georgia,serif;color:var(--b-t2);white-space:nowrap}
#b360 .modos{display:inline-flex;border:1px solid var(--b-l);border-radius:11px;overflow:hidden}
#b360 .modos button{border:0;border-radius:0;background:transparent}
#b360 .modos button[aria-checked=true]{background:var(--b-o);color:#14100a;font-weight:700}
#b360 .sep{width:1px;align-self:stretch;background:var(--b-l);margin:0 .1rem}
#b360 .pena{width:40px;padding:0;font-weight:800;color:#1a1408}
#b360 .pena[data-p=am]{background:#f7dc6f}#b360 .pena[data-p=vd]{background:#a9dfb0}#b360 .pena[data-p=rs]{background:#f4b2d6}#b360 .pena[data-p=az]{background:#a9cdf5}
#b360 .pena[data-p=es]{color:#e0565b;border:2px solid #e0565b}#b360 .pena[data-p=su]{color:var(--b-t)}#b360 .pena[data-p=su] u{text-decoration-color:#e0565b;text-decoration-thickness:3px}
#b360 .pena[aria-pressed=true]{outline:3px solid var(--b-o);outline-offset:1px}
#b360 .dica{position:relative;font-size:12.5px;color:var(--b-t2);padding:0 .7rem .3rem;max-width:1200px;margin:0 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#b360 .prog{position:absolute;left:0;bottom:0;height:3px;width:0;background:var(--b-o)}
#b360.min .l2,#b360.min .dica{display:none}
@media(max-width:640px){#b360 .t{display:none}#b360 .pag{display:none}#b360 .pena{width:36px}#b360 button{min-width:34px}}
.b360-hl{border-radius:3px;color:inherit;cursor:pointer;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.b360-am{background:rgba(255,214,64,.5)}.b360-vd{background:rgba(79,207,138,.42)}.b360-rs{background:rgba(255,105,180,.38)}.b360-az{background:rgba(79,180,255,.42)}
.b360-es{background:rgba(224,86,91,.2);font-weight:700}.b360-es[data-prim]::before{content:"★ ";color:#e0565b}
.b360-su{background:transparent;text-decoration:underline;text-decoration-color:#e0565b;text-decoration-thickness:2px;text-underline-offset:3px}
mark.b360-hl[data-nota]::after{content:"📝";font-size:.7em;vertical-align:super}
.b360p-am{box-shadow:inset 4px 0 0 #ffd640;background:rgba(255,214,64,.18)!important}.b360p-vd{box-shadow:inset 4px 0 0 #4fcf8a;background:rgba(79,207,138,.16)!important}.b360p-rs{box-shadow:inset 4px 0 0 #ff69b4;background:rgba(255,105,180,.14)!important}.b360p-az{box-shadow:inset 4px 0 0 #4fb4ff;background:rgba(79,180,255,.16)!important}.b360p-es{box-shadow:inset 4px 0 0 #e0565b;background:rgba(224,86,91,.1)!important}.b360p-su{box-shadow:inset 4px 0 0 #e0565b;text-decoration:underline;text-decoration-color:#e0565b}
[class*="b360p-"]{border-radius:6px}
body.b360-frase [data-b360],body.b360-par [data-b360]{cursor:pointer}
body.b360-par [data-b360]:hover{outline:1px dashed #d9b25f;outline-offset:3px}
html.b360-dys body,html.b360-dys body *:not(#b360 *):not(code):not(pre){font-family:"OpenDyslexic",system-ui,sans-serif!important;line-height:1.7}
html.b360-esc{filter:invert(.92) hue-rotate(180deg)}html.b360-esc img,html.b360-esc video,html.b360-esc picture,html.b360-esc svg image,html.b360-esc iframe,html.b360-esc canvas{filter:invert(1) hue-rotate(180deg)}
html.b360-esc #b360,html.b360-esc #b360f,html.b360-esc #b360t,html.b360-esc #b360c{filter:invert(1) hue-rotate(180deg)}
body>*:not(#b360):not(#b360f):not(#b360t):not(#b360c):not(script){zoom:var(--b360z,1)}
#b360f{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.45);display:none;font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
#b360f.on{display:block}
#b360f .pane{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(100%,720px);max-height:82vh;overflow:auto;background:#1c2238;color:#ece4d0;border:1px solid #d9b25f;border-bottom:0;border-radius:20px 20px 0 0;padding:1rem 1.1rem 1.4rem}
#b360f h3{display:flex;justify-content:space-between;align-items:center;margin:.1rem 0 .7rem;font:700 18px Georgia,serif;color:#f2d38a}
#b360f button,#b360f a.r{font:inherit;background:#252d4a;color:#ece4d0;border:1px solid rgba(217,178,95,.35);border-radius:12px;padding:.45rem .7rem;cursor:pointer;text-decoration:none}
#b360f .r{display:block;width:100%;text-align:left;margin:.35rem 0}
#b360f .r small{display:block;color:#aba795}#b360f mark{background:rgba(255,214,64,.55);color:inherit}
#b360f input,#b360f textarea{width:100%;font:inherit;padding:.55rem .7rem;border-radius:10px;border:1px solid #d9b25f;background:#10142a;color:#ece4d0}
#b360f .it{border-left:5px solid #d9b25f;background:#252d4a;border-radius:10px;padding:.5rem .7rem;margin:.5rem 0}
#b360f .it.vd{border-color:#4fcf8a}#b360f .it.rs{border-color:#ff69b4}#b360f .it.az{border-color:#4fb4ff}#b360f .it.es,#b360f .it.su{border-color:#e0565b}
#b360f .row{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.4rem}
#b360t{position:fixed;left:50%;bottom:18px;transform:translateX(-50%) translateY(140px);background:#d9b25f;color:#14100a;padding:.55rem 1rem;border-radius:999px;font:700 15px system-ui,sans-serif;transition:.3s;z-index:2147483002;max-width:92vw}
#b360t.on{transform:translateX(-50%) translateY(0)}
#b360c{position:fixed;left:50%;top:22%;transform:translate(-50%,-20px);opacity:0;z-index:2147483003;background:#1c2238;color:#ece4d0;border:2px solid #d9b25f;border-radius:20px;padding:1rem 1.3rem;text-align:center;transition:.35s;max-width:min(92vw,420px);pointer-events:none;font:15px/1.4 system-ui,sans-serif}
#b360c.on{opacity:1;transform:translate(-50%,0)}#b360c .ic{font-size:2.6rem}#b360c b{display:block;font:700 17px Georgia,serif;color:#f2d38a;margin:.3rem 0}
.b360-flash{animation:b360fl 1.6s ease}@keyframes b360fl{0%,60%{outline:3px solid #4fd8e8;outline-offset:3px}100%{outline:3px solid transparent}}
@media print{#b360,#b360f,#b360t,#b360c{display:none!important}}
@media (prefers-reduced-motion:reduce){#b360t,#b360c{transition:none}}
`;
const st=document.createElement('style');st.id='b360css';st.textContent=css;document.head.appendChild(st);

/* ---------- estado ---------- */
const P=get('prefs',{modo:'frase',pena:'am',z:1,dys:false,tema:'',min:false});
let HL=get('hl:'+PG,[]);let PILHA=[];
const snap=()=>{PILHA.push(JSON.stringify(HL));if(PILHA.length>60)PILHA.shift()};
const salva=()=>{set('hl:'+PG,HL);const idx=get('paginas',{});if(HL.length)idx[PG]={t:document.title,n:HL.length,at:Date.now()};else delete idx[PG];set('paginas',idx);conta();checa()};

/* ---------- monta a barra ---------- */
function monta(){
const raiz=CFG.conteudo&&$(CFG.conteudo)||$('main')||document.body;
const bar=document.createElement('div');bar.id='b360';bar.setAttribute('role','region');bar.setAttribute('aria-label','Barra de leitura 360X');
const titulo=CFG.titulo||(document.title||'').split(/\s[·|—–-]\s/)[0];
bar.innerHTML=`<div class="l">
<button data-a="volta" title="Voltar" aria-label="Voltar">◀</button>
<span class="tit">${esc(titulo)}</span><span class="pag" data-a="pag"></span>
<button data-a="dys" title="Fonte OpenDyslexic" aria-label="Fonte OpenDyslexic">🔤</button>
<button data-a="indice" title="Índice da página" aria-label="Índice da página">≡</button>
<button data-a="caderno" title="Meus destaques" aria-label="Meus destaques">📑<b data-a="conta">0</b></button>
<button data-a="tela" title="Tela cheia" aria-label="Tela cheia">⛶</button>
<button data-a="min" title="Recolher ou abrir a barra" aria-label="Recolher ou abrir a barra">▴</button>
</div>
<div class="l l2" role="toolbar" aria-label="Ferramentas de destaque">
<span class="modos" role="radiogroup" aria-label="Modo"><button data-m="sel" role="radio" title="Seleção livre">✋<span class="t"> Seleção</span></button><button data-m="frase" role="radio" title="Toque numa frase">💬<span class="t"> Frase</span></button><button data-m="par" role="radio" title="Toque num parágrafo">¶<span class="t"> Parágrafo</span></button></span>
<span class="sep"></span>
<button class="pena" data-p="am" title="Marca-texto amarelo" aria-label="Marca-texto amarelo">A</button><button class="pena" data-p="vd" title="Marca-texto verde" aria-label="Marca-texto verde">A</button><button class="pena" data-p="rs" title="Marca-texto rosa" aria-label="Marca-texto rosa">A</button><button class="pena" data-p="az" title="Marca-texto azul" aria-label="Marca-texto azul">A</button><button class="pena" data-p="es" title="Estrela" aria-label="Estrela">★</button><button class="pena" data-p="su" title="Sublinhado" aria-label="Sublinhado"><u>U</u></button><button class="pena" data-p="x" title="Borracha" aria-label="Borracha">🧽</button>
<span class="sep"></span>
<button data-a="desfaz" title="Desfazer" aria-label="Desfazer">↶</button><button data-a="busca" title="Buscar na página" aria-label="Buscar na página">🔍</button><button data-a="menos" title="Diminuir letra" aria-label="Diminuir letra">−</button><button data-a="mais" title="Aumentar letra" aria-label="Aumentar letra">+</button><button data-a="tema" title="Tema claro ou escuro" aria-label="Tema claro ou escuro">🌓</button>
</div>
<div class="dica"><span data-a="dica"></span><i class="prog"></i></div>`;
document.body.insertBefore(bar,document.body.firstChild);
const f=document.createElement('div');f.id='b360f';f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.innerHTML='<div class="pane"></div>';document.body.appendChild(f);
const t=document.createElement('div');t.id='b360t';t.setAttribute('role','status');document.body.appendChild(t);
const c=document.createElement('div');c.id='b360c';c.setAttribute('role','status');c.setAttribute('aria-live','polite');document.body.appendChild(c);
/* blocos destacáveis */
const FORA='#b360,#b360f,header,nav,footer,form,button,select,textarea,input,script,style,noscript,svg,[contenteditable],[aria-hidden="true"],.b360-nao';
let i=0;const numera=()=>{if(CFG.spa){const L=$$('p,li,h1,h2,h3,h4,td,th,blockquote,figcaption,dd,dt',raiz).filter(el=>!el.closest(FORA)&&!el.querySelector('p,li,div,table,ul,ol,blockquote')&&el.textContent.trim());const S=new Set(L);let mud=0;$$('[data-b360]',raiz).forEach(el=>{if(!S.has(el)){delete el.dataset.b360;mud=1}});L.forEach((el,k)=>{if(el.dataset.b360!=='b'+k){el.dataset.b360='b'+k;mud=1}});return mud}let novos=0;$$('p,li,h1,h2,h3,h4,td,th,blockquote,figcaption,dd,dt',raiz).forEach(el=>{if(el.dataset.b360||el.closest(FORA)||el.querySelector('p,li,div,table,ul,ol,blockquote'))return;if(!el.textContent.trim())return;el.dataset.b360='b'+(i++);novos++});return novos};numera();
/* páginas que montam o texto depois (apps): numera o que chegar e reaplica os destaques */
let obT;const ob=new MutationObserver(()=>{if(pausa)return;clearTimeout(obT);obT=setTimeout(()=>{if(numera())aplicaTodos()},700)});ob.observe(raiz,{childList:true,subtree:true});
aplicaTodos();pinta();conta();prog();
if(CFG.spa)addEventListener('hashchange',()=>setTimeout(()=>{const k=chave();if(k===PG)return;PG=k;HL=get('hl:'+PG,[]);PILHA=[];numera();aplicaTodos();conta();prog()},60));
fixos=$$('body *').filter(el=>{if(el.closest('#b360,#b360f,#b360t,#b360c'))return false;const c=getComputedStyle(el);return(c.position==='sticky'||c.position==='fixed')&&parseFloat(c.top)<=4&&c.bottom!=='0px'&&el.offsetHeight<220});ajusta();addEventListener('resize',ajusta);
}
let fixos=[];function ajusta(){const b=$('#b360');if(!b)return;const h=b.offsetHeight;fixos.forEach(el=>{el.style.top=h+'px'})}
const toast=m=>{const t=$('#b360t');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)};
const DICAS={sel:'✋ Selecione um trecho com o dedo ou o mouse: ele recebe a cor escolhida.',frase:'💬 Toque numa frase da página para marcá-la inteira. Toque de novo para desmarcar.',par:'¶ Toque num parágrafo para marcá-lo inteiro. Toque de novo para desmarcar.',x:'🧽 Borracha ligada: toque num destaque para apagá-lo.'};
function pinta(){const b=document.body,h=document.documentElement;b.classList.remove('b360-sel','b360-frase','b360-par');b.classList.add('b360-'+P.modo);
 $$('#b360 [data-m]').forEach(x=>x.setAttribute('aria-checked',x.dataset.m===P.modo));$$('#b360 [data-p]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.p===P.pena));
 $('#b360 [data-a=dica]').textContent=P.pena==='x'?DICAS.x:DICAS[P.modo]+' · '+(CORES[P.pena]||'');
 if(CFG.appPrefs){h.classList.toggle('b360-dys',false);h.classList.toggle('b360-esc',false);h.style.setProperty('--b360z',1)}else{h.classList.toggle('b360-dys',!!P.dys);h.classList.toggle('b360-esc',P.tema==='esc');h.classList.toggle('b360-claro',P.tema==='claro');h.style.setProperty('--b360z',P.z)}
 $('#b360').classList.toggle('min',!!P.min);$('#b360 [data-a=min]').textContent=P.min?'▾':'▴';set('prefs',P);ajusta()}
const conta=()=>{const e=$('#b360 [data-a=conta]');if(e)e.textContent=HL.length};
function prog(){const h=document.documentElement.scrollHeight-innerHeight;const e=$('#b360 .prog');if(e)e.style.width=(h>0?Math.min(100,scrollY/h*100):100)+'%';
 const hs=$$('h2[data-b360]');const p=$('#b360 [data-a=pag]');if(p&&hs.length){let k=0;hs.forEach((x,j)=>{if(x.getBoundingClientRect().top<innerHeight*.35)k=j});p.textContent='seção '+(k+1)+'/'+hs.length}}

/* ---------- aplicar destaques ---------- */
function nos(el){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const a=[];let n;while(n=w.nextNode())a.push(n);return a}
function aplicaUm(h){const el=$(`[data-b360="${h.bid}"]`);if(!el)return;
 if(h.start<0){el.classList.add('b360p-'+h.cor);el.dataset.b360p=h.id;if(h.nota)el.title='📝 '+h.nota;return}
 const tx=el.textContent;let s=h.start;if(tx.substr(s,h.text.length)!==h.text){s=tx.indexOf(h.text);if(s<0)return}
 const fim=s+h.text.length;let pos=0,prim=true;
 for(const n of nos(el)){const a=pos,b=pos+n.length;pos=b;if(b<=s||a>=fim)continue;const s0=Math.max(s,a)-a,s1=Math.min(fim,b)-a;let alvo=n;if(s0>0)alvo=alvo.splitText(s0);if(s1-s0<alvo.length)alvo.splitText(s1-s0);
  const m=document.createElement('mark');m.className='b360-hl b360-'+h.cor;m.dataset.b360h=h.id;if(prim){m.dataset.prim='1';prim=false}if(h.nota){m.dataset.nota='1';m.title='📝 '+h.nota}alvo.parentNode.insertBefore(m,alvo);m.appendChild(alvo)}}
function limpa(){$$('mark.b360-hl').forEach(m=>{const p=m.parentNode;while(m.firstChild)p.insertBefore(m.firstChild,m);p.removeChild(m);p.normalize()});$$('[data-b360p]').forEach(el=>{el.className=el.className.replace(/\bb360p-\w+/g,'').trim();delete el.dataset.b360p;el.removeAttribute('title')})}
let pausa=false;function aplicaTodos(){pausa=true;limpa();HL.forEach(aplicaUm);setTimeout(()=>{pausa=false},0)}
const novoId=()=>'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function add(h){snap();HL.push(h);aplicaTodos();salva()}
function tira(id){snap();HL=HL.filter(h=>h.id!==id);aplicaTodos();salva()}

/* ---------- toque / seleção ---------- */
function offset(el,x,y){let r=null;if(document.caretRangeFromPoint)r=document.caretRangeFromPoint(x,y);else if(document.caretPositionFromPoint){const c=document.caretPositionFromPoint(x,y);if(c){r=document.createRange();r.setStart(c.offsetNode,c.offset)}}
 if(!r||!el.contains(r.startContainer))return -1;const pre=document.createRange();pre.selectNodeContents(el);pre.setEnd(r.startContainer,r.startOffset);return pre.toString().length}
function frase(tx,p){let a=p,b=p;const F=/[.!?…]/;while(a>0&&!(F.test(tx[a-1])&&/\s/.test(tx[a]||' ')))a--;while(b<tx.length&&!(F.test(tx[b])&&(b+1>=tx.length||/[\s"”’)]/.test(tx[b+1]))))b++;if(b<tx.length)b++;while(b<tx.length&&/["”’)]/.test(tx[b]))b++;while(a<b&&/\s/.test(tx[a]))a++;while(b>a&&/\s/.test(tx[b-1]))b--;return[a,b]}
document.addEventListener('click',e=>{
 if(!$('#b360')||e.target.closest('#b360,#b360f'))return;
 if(e.target.closest('a,button,input,textarea,select,label,summary,[role=button]:not([data-b360-ok]),[onclick]'))return;
 const mk=e.target.closest('mark.b360-hl,[data-b360p]');
 if(P.pena==='x'){if(mk){tira(mk.dataset.b360h||mk.dataset.b360p);toast('🧽 Destaque apagado')}return}
 if(P.modo==='sel'){return}
 const s=getSelection();if(s&&!s.isCollapsed)return;
 if(mk){tira(mk.dataset.b360h||mk.dataset.b360p);toast('Desmarcado');return}
 const el=e.target.closest('[data-b360]');if(!el)return;
 const h={id:novoId(),bid:el.dataset.b360,cor:P.pena,nota:'',at:Date.now()};
 if(P.modo==='par'){h.start=-1;h.text=el.textContent.replace(/\s+/g,' ').trim()}
 else{const tx=el.textContent,p=offset(el,e.clientX,e.clientY);if(p<0)return;const[a,b]=frase(tx,Math.min(p,tx.length-1));if(b-a<2)return;h.start=a;h.text=tx.slice(a,b)}
 add(h);toast((CORES[P.pena]||'').split(' ')[0]+(P.modo==='par'?' Parágrafo marcado':' Frase marcada'))});
function pegaSel(){const s=getSelection();if(!s||s.isCollapsed||!s.rangeCount)return;const r=s.getRangeAt(0);
 const no=n=>(n.nodeType===1?n:n.parentElement);const a=no(r.startContainer).closest('[data-b360]'),b=no(r.endContainer).closest('[data-b360]');if(!a||a!==b){if(a||b)toast('Selecione dentro de um mesmo parágrafo');return}
 const tx=r.toString();if(tx.trim().length<2)return;const pre=document.createRange();pre.selectNodeContents(a);pre.setEnd(r.startContainer,r.startOffset);
 add({id:novoId(),bid:a.dataset.b360,start:pre.toString().length,text:tx,cor:P.pena==='x'?'am':P.pena,nota:'',at:Date.now()});s.removeAllRanges();toast('🖍️ Trecho destacado')}
let selT;const fimSel=()=>{if(P.modo!=='sel'||P.pena==='x')return;clearTimeout(selT);selT=setTimeout(pegaSel,350)};
document.addEventListener('mouseup',e=>{if(!e.target.closest('#b360,#b360f'))fimSel()});document.addEventListener('touchend',e=>{if(!e.target.closest('#b360,#b360f'))setTimeout(fimSel,400)});

/* ---------- painel ---------- */
const abre=html=>{const f=$('#b360f');f.querySelector('.pane').innerHTML=html;f.classList.add('on');const x=f.querySelector('input,button');if(x)x.focus()};
const fecha=()=>$('#b360f').classList.remove('on');
const cab=t=>`<h3>${t}<button data-x aria-label="Fechar">✕</button></h3>`;
function indice(){const hs=$$('h1[data-b360],h2[data-b360],h3[data-b360]');
 abre(cab('≡ Índice da página')+(hs.length?hs.map(h=>`<button class="r" data-ir="${h.dataset.b360}" style="padding-left:${h.tagName==='H3'?1.6:.7}rem">${esc(h.textContent.trim().slice(0,120))}</button>`).join(''):'<p>Esta página não tem títulos.</p>')+`<div class="row"><a class="r" href="${esc(CFG.app)}">🤖 Abrir o app Códice 360X</a></div>`)}
function texto(){return '# Meus destaques · '+document.title+'\n'+location.href+'\n\n'+HL.slice().sort((a,b)=>a.at-b.at).map(h=>`- ${(CORES[h.cor]||'').split(' ')[0]} “${h.text}”${h.nota?'\n  - 📝 '+h.nota:''}`).join('\n')+'\n'}
function caderno(){const L=HL.slice().sort((a,b)=>b.at-a.at);const pags=Object.entries(get('paginas',{})).filter(([p])=>p!==PG);
 abre(cab('📑 Meus destaques nesta página ('+HL.length+')')+(L.length?L.map(h=>`<div class="it ${h.cor}"><small>${CORES[h.cor]||''} · ${new Date(h.at).toLocaleDateString('pt-BR')}${h.start<0?' · ¶':''}</small><div>“${esc(h.text.length>360?h.text.slice(0,360)+'…':h.text)}”</div>${h.nota?`<div>📝 ${esc(h.nota)}</div>`:''}<div class="row"><button data-ir="${h.bid}">↪ Ir</button><button data-nota="${h.id}">📝 Nota</button><button data-rm="${h.id}">🗑️</button></div></div>`).join(''):'<p>Nenhum destaque ainda. Escolha um modo e uma cor na barra e toque no texto. 🖍️</p>')+
 (L.length?'<div class="row"><button data-copia>📋 Copiar tudo</button><button data-baixa>⬇️ Baixar .md</button></div>':'')+
 (pags.length?'<h3 style="margin-top:1rem">🗂️ Outras páginas com destaques</h3>'+pags.map(([p,v])=>`<a class="r" href="${esc(p)}">${esc(v.t||p)}<small>${v.n} destaque(s)</small></a>`).join(''):'')+niveisHtml())}
function busca(q){const t=norm(q.trim());if(t.length<2)return'<p>Digite pelo menos 2 letras.</p>';const out=[];
 $$('[data-b360]').forEach(el=>{const tx=el.textContent.replace(/\s+/g,' ').trim(),k=norm(tx).indexOf(t);if(k<0)return;const a=Math.max(0,k-50);out.push(`<button class="r" data-ir="${el.dataset.b360}">${a?'…':''}${esc(tx.slice(a,k))}<mark>${esc(tx.slice(k,k+t.length))}</mark>${esc(tx.slice(k+t.length,k+t.length+90))}…</button>`)});
 return out.length?`<p>${out.length} resultado(s)</p>`+out.slice(0,80).join(''):'<p>Nada encontrado nesta página.</p>'}
document.addEventListener('click',e=>{const f=$('#b360f');if(!f||!f.contains(e.target))return;
 if(e.target===f||e.target.closest('[data-x]'))return fecha();
 const ir=e.target.closest('[data-ir]');if(ir){fecha();const el=$(`[data-b360="${ir.dataset.ir}"]`);if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.remove('b360-flash');void el.offsetWidth;el.classList.add('b360-flash')}return}
 const rm=e.target.closest('[data-rm]');if(rm){tira(rm.dataset.rm);caderno();return}
 const nt=e.target.closest('[data-nota]');if(nt){const h=HL.find(x=>x.id===nt.dataset.nota);if(!h)return;abre(cab('📝 Nota do destaque')+`<p>“${esc(h.text.slice(0,200))}”</p><textarea rows="4" id="b360n">${esc(h.nota||'')}</textarea><div class="row"><button data-gn="${h.id}">Guardar</button><button data-volta>Voltar</button></div>`);$('#b360n').focus();return}
 const gn=e.target.closest('[data-gn]');if(gn){const h=HL.find(x=>x.id===gn.dataset.gn);if(h){snap();h.nota=$('#b360n').value.trim();aplicaTodos();salva();toast('📝 Nota guardada')}caderno();return}
 if(e.target.closest('[data-volta]'))return caderno();
 if(e.target.closest('[data-copia]')){navigator.clipboard&&navigator.clipboard.writeText(texto()).then(()=>toast('📋 Copiado'),()=>toast('Não deu para copiar aqui'));return}
 if(e.target.closest('[data-baixa]')){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto()],{type:'text/markdown'}));a.download='destaques-'+(PG.replace(/\W+/g,'-').replace(/^-|-$/g,'')||'inicio')+'.md';document.body.appendChild(a);a.click();a.remove();return}
});
document.addEventListener('input',e=>{if(e.target.id==='b360q'){clearTimeout(busca.t);busca.t=setTimeout(()=>{$('#b360r').innerHTML=busca(e.target.value)},200)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#b360f.on'))fecha()});

/* ---------- botões da barra ---------- */
let hist=history.length;
document.addEventListener('click',e=>{const b=e.target.closest('#b360 button');if(!b)return;
 if(b.dataset.m){P.modo=b.dataset.m;if(P.pena==='x')P.pena='am';pinta();return}
 if(b.dataset.p){P.pena=b.dataset.p;pinta();toast(b.dataset.p==='x'?'🧽 Borracha':'🖍️ '+CORES[P.pena]);return}
 switch(b.dataset.a){
  case'volta':if(history.length>1&&document.referrer)history.back();else location.href=new URL('./',location.href).href;break;
  case'dys':if(CFG.appPrefs&&APP().dys){toast(APP().dys()||'🔤');break}P.dys=!P.dys;pinta();toast(P.dys?'🔤 OpenDyslexic ligada':'🔤 Fonte original');break;
  case'indice':indice();break;
  case'caderno':caderno();break;
  case'tela':{const d=document,el=d.documentElement;if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d);break}const f=el.requestFullscreen||el.webkitRequestFullscreen;if(f)Promise.resolve(f.call(el)).catch(()=>toast('Tela cheia indisponível aqui'));else toast('📱 No iPhone: Compartilhar → Adicionar à Tela de Início');break}
  case'min':P.min=!P.min;pinta();break;
  case'desfaz':if(!PILHA.length){toast('Nada para desfazer');break}HL=JSON.parse(PILHA.pop());aplicaTodos();salva();toast('↶ Desfeito');break;
  case'busca':abre(cab('🔍 Buscar nesta página')+'<input type="text" inputmode="search" id="b360q" placeholder="Digite uma palavra" autocomplete="off"><div id="b360r"></div>');break;
  case'menos':if(CFG.appPrefs&&APP().menos){toast(APP().menos()||'A−');break}P.z=Math.max(.8,Math.round((P.z-.1)*10)/10);pinta();toast('Letra '+Math.round(P.z*100)+'%');break;
  case'mais':if(CFG.appPrefs&&APP().mais){toast(APP().mais()||'A+');break}P.z=Math.min(1.8,Math.round((P.z+.1)*10)/10);pinta();toast('Letra '+Math.round(P.z*100)+'%');break;
  case'tema':if(CFG.appPrefs&&APP().tema){toast(APP().tema()||'🌓');break}P.tema=P.tema==='esc'?'claro':P.tema==='claro'?'':'esc';pinta();toast(P.tema==='esc'?'🌙 Tema escuro':P.tema==='claro'?'☀️ Barra clara':'🎨 Tema original do site');break;
 }});
addEventListener('scroll',prog,{passive:true});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='f'){e.preventDefault();$('#b360 [data-a=busca]').click()}});

/* ---------- comemorações do Agente Códice 360X ---------- */
const EST=get('estado',{ganhas:{},dias:[]});
const total=()=>Object.values(get('paginas',{})).reduce((s,v)=>s+v.n,0);
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function seq(){const s=new Set(EST.dias);let n=0;const d=new Date();while(s.has(d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate())){n++;d.setDate(d.getDate()-1)}return n}
const CONQ=[['primeiro','🖍️','Primeiro destaque','O primeiro traço do marca-texto é o primeiro tijolo da Construção Humana.',()=>total()>=1],
 ['dez','✨','Marcador dourado','Dez frases guardadas: o seu Códice já tem a sua letra.',()=>total()>=10],
 ['cinquenta','📜','Escriba do Códice','Cinquenta destaques! Escribas guardaram a memória do mundo; hoje é você.',()=>total()>=50],
 ['nota','📝','Comentarista','Quem anota pensa duas vezes. Clareza é coragem que se escreve.',()=>HL.some(h=>h.nota)],
 ['estrela','⭐','Estrela-guia','Você marcou o que mais importa. A estrela aponta o caminho.',()=>HL.some(h=>h.cor==='es')],
 ['paginas','🧭','Explorador','Destaques em 3 páginas diferentes: o mapa está se abrindo.',()=>Object.keys(get('paginas',{})).length>=3],
 ['seq3','🔥','Coragem em sequência','Três dias seguidos de leitura: a constância é a magia que funciona.',()=>seq()>=3],
 ['seq7','🌟','Sete dias de honra','Uma semana inteira. A mensagem virou hábito.',()=>seq()>=7]];
const NIVEIS=[[0,'🌱 Aprendiz'],[10,'🛡️ Escudeiro da Coragem'],[30,'⚔️ Cavaleiro da Clareza'],[80,'🛶 Guardião da Arca'],[200,'🏛️ Arquiteto da Nova Era'],[500,'♾️ Humanidade Infinita']];
const nivel=()=>NIVEIS.filter(n=>total()>=n[0]).pop();
function niveisHtml(){const nv=nivel(),i=NIVEIS.indexOf(nv),pr=NIVEIS[i+1];return `<h3 style="margin-top:1rem">🏅 ${nv[1]}</h3><p>${total()} destaque(s) no total · ${seq()} dia(s) seguidos${pr?` · faltam ${pr[0]-total()} para ${pr[1]}`:''}</p><div class="row">${CONQ.map(([k,ic,t])=>`<span title="${esc(t)}" style="font-size:1.6rem;${EST.ganhas[k]?'':'filter:grayscale(1);opacity:.35'}">${ic}</span>`).join('')}</div>`}
let fila=[],ocupado=false;
function festa(ic,t,txt){fila.push([ic,t,txt]);if(!ocupado)prox()}
function prox(){const f=fila.shift();if(!f){ocupado=false;return}ocupado=true;const c=$('#b360c');c.innerHTML=`<div class="ic">${f[0]}</div><b>${esc(f[1])}</b><div>🤖 <i>${esc(f[2])}</i></div><small>Agente Códice 360X</small>`;c.classList.add('on');confete();setTimeout(()=>{c.classList.remove('on');setTimeout(prox,450)},3200)}
function confete(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483002';cv.width=innerWidth;cv.height=innerHeight;document.body.appendChild(cv);const x=cv.getContext('2d');const C=['#d9b25f','#f2d38a','#4fcf8a','#4fd8e8','#e0565b','#ff69b4'];const Q=Array.from({length:110},()=>({x:innerWidth/2,y:innerHeight*.3,vx:(Math.random()-.5)*12,vy:-Math.random()*11-3,r:Math.random()*6+3,c:C[Math.random()*6|0]}));let n=0;(function q(){x.clearRect(0,0,cv.width,cv.height);Q.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;x.fillStyle=p.c;x.fillRect(p.x,p.y,p.r,p.r*.6)});if(++n<110)requestAnimationFrame(q);else cv.remove()})()}
let nvAnt=null;
function checa(){let m=false;CONQ.forEach(([k,ic,t,txt,f])=>{if(!EST.ganhas[k]&&f()){EST.ganhas[k]=Date.now();m=true;festa(ic,'Conquista: '+t,txt)}});const nv=nivel()[1];if(nvAnt&&nv!==nvAnt)festa('🎉','Novo nível: '+nv,'Sua honra cresceu. A próxima porta já está aberta.');nvAnt=nv;if(m)set('estado',EST)}
if(!EST.dias.includes(hoje())){EST.dias.push(hoje());set('estado',EST)}

const inicia=()=>{monta();nvAnt=nivel()[1];setTimeout(checa,1500)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inicia);else inicia();
})();
