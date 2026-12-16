/* Simulacro de Inglés Profesional (GS). Sin dependencias: abre index.html. */
(()=>{
const D=window.ENG,PW=D.pesos,$=s=>document.querySelector(s),A=$('#app');
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const blank=s=>esc(s).replace(/_{2,}/g,'<span class="bl"></span>');
const L='abcdefghij',U='ABCD',fmt=x=>(Math.round(x*100)/100).toString().replace('.',',');
const f1=x=>(Math.round(x*10)/10).toString().replace('.',','),mmss=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
const TEMA=Object.fromEntries(D.temas.map(t=>[t.id,t])),QID=Object.fromEntries(D.preguntas.map(q=>[q.id,q]));
/* ---- azar con semilla: modelos A y B fijos ---- */
const hash=s=>{let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return h>>>0};
const rng=seed=>{let a=typeof seed==='number'?seed:hash(String(seed));return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const shuf=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* ---- almacenamiento ---- */
const store={get(k,d){try{return JSON.parse(localStorage.getItem('ing:'+k))||d}catch(e){return d}},set(k,v){try{localStorage.setItem('ing:'+k,JSON.stringify(v))}catch(e){}}};
const DB={rec:store.get('rec',[]),fail:store.get('fail',{}),topic:store.get('topic',{})},save=()=>{store.set('rec',DB.rec.slice(-300));store.set('fail',DB.fail);store.set('topic',DB.topic)};
/* ---- estado ---- */
let tab='sim',cfg={modo:'full',modelo:'A',timer:true,temas:new Set(D.temas.map(t=>t.id)),n:20},E=null,rev={sec:'mapa',q:'',pool:'A',hide:true},bank={tema:0,orig:'',q:''};
const MODOS={full:['Examen completo','90 min · 30 test + vocabulario + lectura + writing. Puntuación real: 6 + 4 puntos.',90],
 test:['Solo Parte 1: test','30 preguntas · +0,20 / −0,05 / 0 en blanco.',45],
 part2:['Solo Parte 2','Vocabulario + lectura True/False + 3 frases de writing. Sin penalización.',45],
 muestra:['Muestra oficial','La del profesor: 26 preguntas, 4 palabras, texto «A Healthy Lifestyle» y 3 frases.',60],
 practica:['Práctica por temas','Corrección al momento, con pista y explicación. Sin cronómetro.',0],
 falladas:['Más falladas','Practica solo las preguntas que has fallado o dejado en blanco.',0]};
const PROMPT={ps:'the present simple',pc:'the present continuous',gi:'a gerund or an infinitive',pp:'the present perfect',pas:'the past simple',cmp:'a comparative adjective',sup:'a superlative adjective',fut:'a present tense with future meaning',art:'articles (a / an / the)',mod:'a modal verb of obligation or prohibition',pcn:'the past continuous tense',ppf:'the past perfect',c1:'a type 1 conditional',c2:'a type 2 conditional',adj:'two or more adjectives in the correct order',rel:'a relative clause',rep:'reported speech',pas2:'the passive voice'};
/* ---- comprobador de estructura del writing (solo orientativo) ---- */
const PP='(?:\\w+ed|been|done|gone|seen|made|had|got|met|read|said|told|found|left|lost|won|bought|brought|taught|thought|heard|kept|felt|sent|spent|paid|put|set|run|come|become|begun|drunk|known|written|taken|given|eaten|broken|spoken|forgotten|worn|woken|understood|slept|drunk)';
const ADJ=[['beautiful amazing nice lovely wonderful terrible painful comfortable useful important kind','0'],['small big large tiny huge long short tall deep','1'],['new old young modern','2'],['round square flat','3'],['blue white red green black yellow brown grey gray pink','4'],['spanish english french british american','5'],['cotton plastic leather wooden metal paper','6'],['surgical sports medical','7']];
const adjRanks=s=>{const r=[];s.split(/\W+/).forEach(w=>{ADJ.forEach(([l,k])=>{if(l.split(' ').includes(w))r.push(+k)})});return r};
const CHK={ps:s=>/\b(i|you|we|they|he|she|it|\w+s)\b/.test(s)&&!/\b(am|is|are|was|were|have|has|had|will|would)\b/.test(s)&&/\b(usually|always|often|sometimes|never|every|each|\w+s)\b/.test(s),
 pc:s=>/\b(am|is|are)\s+\w+ing\b/.test(s)&&!/\b(next|tomorrow|tonight)\b/.test(s),gi:s=>/\b(like|likes|love|loves|enjoy|enjoys|hate|prefer|avoid|finish|stop|interested in|good at)\s+(\w+\s+)?\w+ing\b|\b(want|wants|need|needs|decide|hope|plan|would like|learn|advise|ask)\w*\s+(\w+\s+)?to\s+\w+/.test(s),
 pp:s=>new RegExp("\\b(have|has|'ve|’ve)\\s+(just\\s+|already\\s+|never\\s+|ever\\s+|not\\s+)?"+PP+"\\b").test(s)||/\b(haven't|hasn't)\b/.test(s),
 pas:s=>/\b(went|saw|had|did|took|made|came|ate|got|gave|wrote|told|said|felt|left|found|met|began|bought|brought|started|finished|worked|called|\w+ed)\b/.test(s)&&/\b(ago|yesterday|last|in 20\d\d|when)\b/.test(s)&&!/\b(have|has|had)\s+\w+ed\b/.test(s),
 cmp:s=>/\b(\w+er|more \w+|better|worse|less \w+)\b.*\bthan\b/.test(s),sup:s=>/\bthe\s+(\w+est|most \w+|best|worst|least \w+)\b/.test(s),
 fut:s=>/\b(am|is|are)\s+\w+ing\b/.test(s)&&/\b(next|tomorrow|tonight|on (monday|tuesday|wednesday|thursday|friday|saturday|sunday)|this (weekend|evening|week)|at \d)/.test(s)||/\b(starts|opens|leaves|begins|finishes|closes|arrives)\b.*\b(at|on)\b/.test(s),
 art:s=>/\b(a|an|the)\s+\w+/.test(s),mod:s=>/\b(must|mustn't|mustn’t|can't|can’t|cannot|can|should|shouldn't|may|might|could|have to|has to|don't have to|don’t have to)\b/.test(s),
 pcn:s=>/\b(was|were|wasn't|weren't)\s+\w+ing\b/.test(s),ppf:s=>new RegExp("\\bhad\\s+(already\\s+|just\\s+|never\\s+|not\\s+)?"+PP+"\\b").test(s)||/\bhadn't\b/.test(s),
 c1:s=>/\bif\b/.test(s)&&/\bwill|won't|can|must|should\b/.test(s)&&!/\bwould\b/.test(s),c2:s=>/\bif\b/.test(s)&&/\bwould|wouldn't|could\b/.test(s),
 adj:s=>{const r=adjRanks(s);return r.length>=2&&r.every((x,i)=>i===0||x>=r[i-1])},rel:s=>/\b(who|which|whose|where)\b/.test(s),
 rep:s=>/\b(said|told|asked|explained)\b.*\b(was|were|had|would|could|felt|\w+ed)\b/.test(s),
 pas2:s=>new RegExp("\\b(is|are|was|were|will be|has been|have been|had been|be|been)\\s+"+PP+"\\b").test(s)};
const norm=s=>s.toLowerCase().replace(/[’‘]/g,"'");
const wcount=s=>(s.trim().match(/\S+/g)||[]).length;
function wcheck(w,txt){const s=txt.trim();if(!s)return{n:0,len:false,cap:false,dot:false,st:false,sug:0};const n=wcount(s),len=n>=5&&n<=10,cap=/^[A-Z]/.test(s),dot=/[.!?]$/.test(s),st=!!CHK[w.chk](norm(s));
 return{n,len,cap,dot,st,sug:st&&len&&cap&&dot?1:st?.5:0}}
/* ---- construcción del examen ---- */
function build(c){
 const m=c.modo,pr=m==='practica'||m==='falladas',R=c.modelo==='R'||pr?rng(Math.random()*4e9|0):rng(c.modelo);
 const X={modo:m,modelo:c.modelo,practice:pr,qs:[],vocab:null,texto:null,rd:[],wr:[],iv:null,t0:Date.now()};
 const withTest=['full','test','muestra'].includes(m)||pr,withP2=['full','part2','muestra'].includes(m);
 if(m==='muestra'){X.qs=D.muestra.test.map(id=>({...QID[id]}));}
 else if(pr){let pool=m==='falladas'?D.preguntas.filter(q=>(DB.fail[q.id]||{}).f>0):D.preguntas.filter(q=>c.temas.has(q.tema));pool=shuf(pool,R);X.qs=pool.slice(0,c.n||pool.length).map(q=>({...q}))}
 else if(withTest){const idx=c.modelo==='A'?0:c.modelo==='B'?2:-1,ex=shuf(D.temas.map(t=>t.id),c.modelo==='R'?R:rng('extras')).slice(c.modelo==='B'?2:0,c.modelo==='B'?4:2);
  D.temas.forEach(t=>{const pool=shuf(D.preguntas.filter(q=>q.tema===t.id),idx<0?R:rng('pool'+t.id));const k=idx<0?0:idx;let take=pool.slice(k,k+2);
   if(ex.includes(t.id))take.push(pool[idx<0?2:(c.modelo==='A'?4:5)]);take.forEach(q=>X.qs.push({...q}))});
  if(X.qs.length>30)X.qs=X.qs.slice(0,30)}
 X.qs.forEach(q=>{q.a=null;q.f=false});
 if(withP2){
  if(m==='muestra'){const it=D.muestra.vocab.map(w=>D.vocab.find(v=>v.w===w));X.vocab=mkVocab(it,rng('mv'));X.texto=D.textos.find(t=>t.id===D.muestra.texto);X.wr=D.muestra.writing.map(id=>({w:D.writing.find(x=>x.id===id),txt:'',self:null}))}
  else{const k=c.modelo==='B'?1:0,r2=c.modelo==='R'?R:rng('v');const nur=shuf(D.vocab.filter(v=>v.pool==='A'),r2),lab=shuf(D.vocab.filter(v=>v.pool==='B'),r2),oth=shuf(D.vocab.filter(v=>v.pool==='C'),r2);
   const it=c.modelo==='R'?[...nur.slice(0,7),...lab.slice(0,2),oth[0]]:[...nur.slice(k*7,k*7+7),...lab.slice(k*2,k*2+2),oth[k]];X.vocab=mkVocab(shuf(it,R),rng('d'+c.modelo+Math.random()));
   const tx=shuf(D.textos.filter(t=>!t.muestra),c.modelo==='R'?R:rng('texts'));X.texto=tx[c.modelo==='B'?1:0];
   const ws=shuf(D.writing,c.modelo==='R'?R:rng('w'));X.wr=ws.slice(c.modelo==='B'?3:0,c.modelo==='B'?6:3).map(w=>({w,txt:'',self:null}))}
  X.rd=X.texto.fr.map(f=>({...f,a:null}))}
 return X}
function mkVocab(items,r){const defs=shuf(items.map((v,i)=>({d:v.d,i})),r);return{items:items.map((v,i)=>({w:v.w,es:v.es,d:v.d,a:null})),defs:defs.map((x,k)=>({d:x.d,i:x.i,l:L[k]}))}}
/* ---- puntuación ---- */
function score(X){const r={};const T=X.qs,ok=T.filter(q=>q.a===q.c).length,bl=T.filter(q=>q.a==null).length,ko=T.length-ok-bl;
 r.t={ok,ko,bl,pts:ok*PW.acierto-ko*PW.fallo,max:T.length*PW.acierto};
 if(X.vocab){const V=X.vocab,okv=V.items.filter((v,i)=>v.a!=null&&V.defs.find(d=>d.l===v.a).i===i).length;r.v={ok:okv,n:V.items.length,pts:okv/V.items.length*PW.vocab,max:PW.vocab};
  r.r={ok:X.rd.filter(x=>x.a===x.v).length,n:X.rd.length,pts:X.rd.filter(x=>x.a===x.v).length/X.rd.length*PW.lectura,max:PW.lectura};
  const sm=X.wr.reduce((s,w)=>s+(w.self==null?wcheck(w.w,w.txt).sug:w.self),0);r.w={sm,n:X.wr.length,pts:sm/X.wr.length*PW.writing,max:PW.writing}}
 r.pts=Math.max(0,(T.length?r.t.pts:0)+(r.v?r.v.pts+r.r.pts+r.w.pts:0));r.max=(T.length?r.t.max:0)+(r.v?PW.vocab+PW.lectura+PW.writing:0);if(!X.qs.length)r.t=null;r.nota=r.max?r.pts/r.max*10:0;return r}
const verdict=g=>g<5?'Suspenso':g<6?'Suficiente':g<7?'Bien':g<9?'Notable':'Sobresaliente';
/* ---- vistas ---- */
function cfgView(){const av=cfg.modo==='falladas'?D.preguntas.filter(q=>(DB.fail[q.id]||{}).f>0).length:D.preguntas.filter(q=>cfg.temas.has(q.tema)).length,pr=cfg.modo==='practica'||cfg.modo==='falladas',m=MODOS[cfg.modo];
 const seg=(a,cur,it)=>`<div class="seg">${it.map(([v,t])=>`<button class="${cur===v?'on':''}" data-a="${a}" data-v="${v}">${t}</button>`).join('')}</div>`,h=DB.rec;
 A.innerHTML=`<div class="card cs"><h4><b>1</b>¿Qué quieres hacer?</h4><div class="modes">${Object.entries(MODOS).map(([k,v])=>`<button class="mode${cfg.modo===k?' on':''}" data-a="modo" data-v="${k}"><b>${v[0]}</b><small>${v[1]}</small></button>`).join('')}</div></div>
${!pr&&cfg.modo!=='muestra'?`<div class="card cs"><h4><b>2</b>Modelo de examen</h4>${seg('modelo',cfg.modelo,[['A','Modelo A'],['B','Modelo B'],['R','Aleatorio nuevo']])}<p class="note">A y B son dos exámenes fijos y distintos (preguntas, palabras, texto y frases). «Aleatorio» genera uno nuevo cada vez. En el examen real marcas A o B en la hoja de respuestas.</p></div>`:''}
${pr?`<div class="card cs"><h4><b>2</b>Contenido</h4>${cfg.modo==='practica'?`<div class="row"><button class="chip" data-a="tall">Todos</button><button class="chip" data-a="tnone">Ninguno</button>${D.temas.map(t=>`<button class="chip${cfg.temas.has(t.id)?' on':''}" data-a="tema" data-v="${t.id}">${t.id}. ${esc(t.nombre)}</button>`).join('')}</div>`:`<p class="note">Se usarán tus preguntas falladas o en blanco (${av}).</p>`}<div class="lbl">Número de preguntas</div>${seg('n',cfg.n,[10,20,30,0].map(x=>[x,x||'Todas']))}</div>`:''}
${m[2]?`<div class="card cs"><h4><b>${pr?3:cfg.modo==='muestra'?2:3}</b>Cronómetro</h4>${seg('timer',cfg.timer?1:0,[[1,'Con cronómetro · '+m[2]+' min'],[0,'Sin cronómetro']])}</div>`:''}
<div class="go"><button class="b" data-a="go" ${av||!pr?'':'disabled'}>Comenzar</button><span>${pr?av+' preguntas disponibles':cfg.modo==='full'?'30 test · 6 puntos + 4 puntos de preguntas cortas':m[1]}</span></div>
<details class="card" style="margin-top:18px"><summary><b>Cómo se puntúa el examen real</b></summary><table class="t" style="margin-top:8px"><tr><th>Parte</th><th>Puntos</th><th>Penaliza</th></tr><tr><td>1. Test (30 preguntas, 4 opciones)</td><td>6 (0,20 cada acierto)</td><td>−0,05 por fallo · 0 en blanco</td></tr><tr><td>2. Vocabulario, lectura True/False, writing</td><td>4 en total</td><td>No</td></tr></table><p class="note">El reparto de los 4 puntos entre las tres partes cortas no está publicado. Aquí se usa: vocabulario 1 · lectura 1 · writing 2 (se cambia en <code>pesos</code> de data/ingles.js).</p></details>
${h.length?`<h3>Últimos intentos</h3>${h.slice(-5).reverse().map(x=>`<div class="hist"><span>${new Date(x.ts).toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</span><div class="bar"><i class="${x.nota<5?'lo':''}" style="width:${x.nota*10}%"></i></div><b>${f1(x.nota)}</b></div>`).join('')}`:''}`}
function start(){clearInterval(E&&E.iv);E=build(cfg);E.phase='run';const m=MODOS[cfg.modo];if(m[2]&&cfg.timer&&!E.practice){E.left=m[2]*60;E.iv=setInterval(()=>{E.left--;const t=$('#tm');if(t){t.textContent=mmss(E.left);t.classList.toggle('low',E.left<300)}if(E.left<=0)finish(true)},1000)}runView();window.scrollTo(0,0)}
const cardQ=(q,i)=>{const lk=E.practice&&q.a!=null,t=TEMA[q.tema];
 return`<div class="card q${q.f?' flag':''}" id="q${i}"><div class="tag"><span class="n">${i+1}</span><span class="tp">${esc(t.nombre)}</span>${E.practice?`<span class="bd ${q.origen==='extra'?'ex':'of'}">${q.origen==='extra'?'Extra':q.origen==='oficial'?'Muestra oficial':'Banco oficial'}</span>`:''}<button class="fl${q.f?' on':''}" data-a="flag" data-i="${i}">${q.f?'★ Marcada':'☆ Revisar'}</button></div><div class="qt">${blank(q.q)}</div>
${q.o.map((o,j)=>`<button class="opt${q.a===j?' sel':''}${lk&&j===q.c?' ok':''}${lk&&q.a===j&&j!==q.c?' no':''}" data-a="opt" data-i="${i}" data-v="${j}" ${lk?'disabled':''}><i>${U[j]}</i><span>${esc(o)}</span></button>`).join('')}
${E.practice&&!lk?`<div class="row" style="margin-top:10px"><button class="b g s" data-a="hint" data-i="${i}">Pista</button></div>${q.hint?`<div class="hn">${esc(TEMA[q.tema].esencial)}</div>`:''}`:''}
${lk?`<div class="fb ${q.a===q.c?'ok':'no'}"><b>${q.a===q.c?'Correcto.':'Incorrecto.'}</b> Respuesta: <b>${U[q.c]}) ${esc(q.o[q.c])}</b><br>${esc(q.exp)}</div>`:''}</div>`};
const progText=()=>{const p=[];if(E.qs.length)p.push(`Test ${E.qs.filter(q=>q.a!=null).length}/${E.qs.length}`);if(E.vocab)p.push(`Vocab ${E.vocab.items.filter(v=>v.a!=null).length}/${E.vocab.items.length}`,`Lectura ${E.rd.filter(r=>r.a!=null).length}/${E.rd.length}`,`Writing ${E.wr.filter(w=>w.txt.trim()).length}/${E.wr.length}`);return p.join(' · ')};
function runView(){const pr=E.practice,nq=E.qs.length,lab=pr?'Práctica':MODOS[E.modo][0]+(E.modo==='muestra'?'':' · Modelo '+(E.modelo==='R'?'aleatorio':E.modelo));
 A.innerHTML=`<div class="xbar"><span class="timer" id="tm">${E.left!=null?mmss(E.left):''}</span><span id="pg">${progText()}</span><span class="sp"></span>${nq?'<a href="#p1">Test</a>':''}${E.vocab?'<a href="#pv">Vocab</a><a href="#pr">Lectura</a><a href="#pw">Writing</a>':''}<button class="b s" data-a="end">${pr?'Terminar':'Entregar'}</button></div>
<p class="note">${esc(lab)}${E.left==null&&!pr?' · sin cronómetro':''}</p>
${nq?`<div class="part" id="p1">${pr?'Preguntas':'Part 1 · Test'}<small>${pr?'':'Una sola respuesta correcta. Acierto +0,20 · fallo −0,05 · en blanco 0. Pulsa otra vez para borrar tu respuesta.'}</small></div>${E.qs.map(cardQ).join('')}
${pr?'':`<details class="card sheet"><summary>Hoja de respuestas (para repasar antes de entregar)</summary><div class="sg" id="sheet">${sheetHtml()}</div></details>`}`:''}
${E.vocab?vocabHtml():''}${E.vocab?readHtml():''}${E.vocab?writeHtml():''}
<div class="go"><button class="b" data-a="end">${pr?'Terminar':'Entregar examen'}</button></div>`}
const sheetHtml=()=>E.qs.map((q,i)=>`<span class="${q.a==null?'e':''}">${i+1}<b>${q.a==null?'·':U[q.a]}</b></span>`).join('');
const vocabHtml=()=>{const V=E.vocab;return`<div class="part" id="pv">Part 2 · Vocabulario<small>Pon solo la letra de la definición. Sin penalización: no dejes nada en blanco.</small></div><div class="card"><div class="vm"><div>${V.items.map((v,i)=>`<div class="vw"><b>${i+1}. ${esc(v.w)}</b><select data-a="vsel" data-i="${i}" aria-label="Definición de ${esc(v.w)}"><option value="">—</option>${V.defs.map(d=>`<option value="${d.l}"${v.a===d.l?' selected':''}>${d.l}</option>`).join('')}</select></div>`).join('')}</div><div>${V.defs.map(d=>`<div class="vd"><i>${d.l})</i><span>${esc(d.d)}</span></div>`).join('')}</div></div></div>`};
const readHtml=()=>`<div class="part" id="pr">Part 2 · Lectura<small>True o False. Sin justificar y sin penalización.</small></div><div class="card"><div class="txt"><h4>${esc(E.texto.titulo)}</h4>${E.texto.texto.map(p=>`<p>${esc(p)}</p>`).join('')}</div>${E.rd.map((r,i)=>`<div class="st"><p>${i+1}. ${esc(r.s)}</p><div class="tf"><button class="${r.a===true?'sel':''}" data-a="tf" data-i="${i}" data-v="1">True</button><button class="${r.a===false?'sel':''}" data-a="tf" data-i="${i}" data-v="0">False</button></div></div>`).join('')}</div>`;
const writeHtml=()=>`<div class="part" id="pw">Part 2 · Writing<small>3 frases de 5 a 10 palabras. Mayúscula al empezar y punto al acabar.</small></div>${E.wr.map((w,i)=>`<div class="card wr"><p><b>${i+1}.</b> Write a sentence using <b>${PROMPT[w.w.chk]}</b>.</p><textarea rows="2" data-a="wtxt" data-i="${i}" aria-label="Frase ${i+1}" placeholder="Write your sentence here…">${esc(w.txt)}</textarea><span class="wc" id="wc${i}">${wcLabel(w)}</span></div>`).join('')}`;
const wcLabel=w=>{const n=wcount(w.txt);return n+(n===1?' palabra':' palabras')+(n?(n>=5&&n<=10?' ✓':' · deben ser entre 5 y 10'):'')};
function finish(auto){if(E.phase==='res')return;clearInterval(E.iv);E.phase='res';E.secs=Math.round((Date.now()-E.t0)/1000);E.sc=score(E);const now=Date.now();
 E.qs.forEach(q=>{if(E.practice&&q.a==null)return;const e=DB.fail[q.id]||(DB.fail[q.id]={f:0,a:0,ok:0});e.a++;if(q.a===q.c){e.ok++;if(E.modo==='falladas'&&e.f>0)e.f--}else e.f++;const t=DB.topic[q.tema]||(DB.topic[q.tema]={a:0,ok:0});t.a++;if(q.a===q.c)t.ok++});
 E.rec={ts:now,modo:E.modo,modelo:E.modelo,nota:E.sc.nota,pts:E.sc.pts,max:E.sc.max,secs:E.secs,n:E.qs.length,practice:E.practice};DB.rec.push(E.rec);save();resView();window.scrollTo(0,0);if(auto)alert('Se acabó el tiempo: el examen se ha entregado.')}
function resView(){const s=E.sc,g=s.nota,pass=g>=5,pr=E.practice,gen=(a,b)=>`<tr><td>${a}</td><td class="r">${b}</td></tr>`,by={};
 E.qs.forEach(q=>{const v=by[q.tema]||(by[q.tema]=[0,0]);v[1]++;if(q.a===q.c)v[0]++});
 const lost=s.t?s.t.ko*PW.fallo:0;
 A.innerHTML=`<div class="card" style="text-align:center"><div class="score ${pass?'p':'f'}">${f1(g)}<small style="font-size:24px;color:var(--mute)"> / 10</small></div><p style="font-size:19px;font-weight:700;margin:8px 0 2px">${verdict(g)}</p><p class="note">${fmt(s.pts)} puntos de ${fmt(s.max)} posibles · Tiempo: <b>${mmss(E.secs)}</b>${E.modo!=='full'&&!pr?' · nota reescalada a 10':''}</p>
<table class="t" style="margin-top:10px">${s.t?gen(`Test: ${s.t.ok} aciertos · ${s.t.ko} fallos · ${s.t.bl} en blanco`,`<b>${fmt(Math.max(0,s.t.pts))}</b> / ${fmt(s.t.max)}`):''}${s.v?gen(`Vocabulario: ${s.v.ok}/${s.v.n}`,`<b>${fmt(s.v.pts)}</b> / ${s.v.max}`)+gen(`Lectura: ${s.r.ok}/${s.r.n}`,`<b>${fmt(s.r.pts)}</b> / ${s.r.max}`)+gen(`Writing: ${fmt(s.w.sm)}/${s.w.n} (autocorrección)`,`<b>${fmt(s.w.pts)}</b> / ${s.w.max}`):''}</table>
${s.t&&s.t.ko?`<p class="note">Los ${s.t.ko} fallos te han costado ${fmt(lost)} puntos. Recuerda: si descartas 2 opciones compensa responder; si no tienes ni idea, mejor en blanco.</p>`:''}
<div class="row" style="justify-content:center;margin-top:12px"><button class="b" data-a="again">Otro simulacro</button>${E.qs.some(q=>q.a!==q.c)?'<button class="b g" data-a="wrong">Practicar mis fallos</button>':''}<button class="b g" data-a="cfg">Configurar</button></div></div>
${E.qs.length?`<h3>Resultado por tema</h3>${Object.entries(by).map(([t,x])=>`<div class="rw"><span>${esc(TEMA[t].nombre)}</span><div class="bar"><i class="${x[0]/x[1]<.5?'lo':''}" style="width:${x[0]/x[1]*100}%"></i></div><b>${x[0]}/${x[1]}</b></div>`).join('')}`:''}
${E.vocab?vocabRes()+readRes()+writeRes():''}
${E.qs.length?`<h3>Corrección del test</h3>${E.qs.map((q,i)=>`<div class="rev ${q.a==null?'sk':q.a===q.c?'k':''}"><div class="m">${i+1} · ${esc(TEMA[q.tema].nombre)}</div><b>${blank(q.q)}</b><p>Tu respuesta: ${q.a==null?'<i>en blanco (0)</i>':'<b>'+U[q.a]+') '+esc(q.o[q.a])+'</b> ('+(q.a===q.c?'+0,20':'−0,05')+')'}<br>Correcta: <b>${U[q.c]}) ${esc(q.o[q.c])}</b></p><p class="m">${esc(q.exp)}</p></div>`).join('')}`:''}`}
const vocabRes=()=>{const V=E.vocab;return`<h3>Vocabulario</h3><div class="card">${V.items.map((v,i)=>{const d=V.defs.find(x=>x.l===v.a),ok=d&&d.i===i,c=V.defs.find(x=>x.i===i);return`<div class="vw ${ok?'ok':'no'}"><div><b>${esc(v.w)}</b> <span class="note">${esc(v.es)}</span><br><small>${ok?'✓ '+c.l+') ':'Tu respuesta: '+(v.a||'en blanco')+' · Correcta: '+c.l+') '}${esc(v.d)}</small></div></div>`}).join('')}</div>`};
const readRes=()=>`<h3>Lectura · ${esc(E.texto.titulo)}</h3><div class="card">${E.rd.map((r,i)=>`<div class="rev ${r.a===r.v?'k':r.a==null?'sk':''}"><b>${i+1}. ${esc(r.s)}</b><p>Tu respuesta: <b>${r.a==null?'en blanco':r.a?'True':'False'}</b> · Correcta: <b>${r.v?'True':'False'}</b></p><p class="m">${esc(r.e)}</p></div>`).join('')}</div>`;
const writeRes=()=>`<h3>Writing · corrige tú</h3><p class="note">El simulacro comprueba longitud, mayúscula, punto y estructura, pero la gramática la juzgas tú comparando con la frase modelo. El profesor da medio punto si hay un error pequeño.</p>${E.wr.map((w,i)=>{const c=wcheck(w.w,w.txt),v=w.self==null?c.sug:w.self;return`<div class="rev ${v===1?'k':v===.5?'':'sk'}"><b>${i+1}. ${esc(PROMPT[w.w.chk])}</b><p>Tu frase: <b>${w.txt.trim()?esc(w.txt):'<i>en blanco</i>'}</b></p><p class="m">${c.n} palabras ${c.len?'✓':'✗ (5-10)'} · mayúscula ${c.cap?'✓':'✗'} · punto ${c.dot?'✓':'✗'} · estructura detectada ${c.st?'✓':'✗'}</p><p class="m">Modelo: <b>${esc(w.w.modelo)}</b>${w.w.alt?' · otra válida: '+esc(w.w.alt):''}</p><div class="sf" role="group" aria-label="Tu nota">${[[1,'Correcta · 1'],[.5,'Error pequeño · ½'],[0,'Incorrecta · 0']].map(([x,t])=>`<button class="${v===x?'sel':''}" data-a="self" data-i="${i}" data-v="${x}">${t}</button>`).join('')}</div></div>`}).join('')}`;
/* ---- banco con soluciones ---- */
function bankView(){const qs=D.preguntas.filter(q=>(!bank.tema||q.tema===bank.tema)&&(!bank.orig||q.origen===bank.orig)&&(!bank.q||(q.q+' '+q.o.join(' ')).toLowerCase().includes(bank.q.toLowerCase())));
 A.innerHTML=`<input class="in" id="bs" placeholder="Buscar en las preguntas…" value="${esc(bank.q)}" aria-label="Buscar"><div class="row" style="margin-bottom:8px"><button class="chip${!bank.tema?' on':''}" data-a="bt" data-v="0">Todos los temas</button>${D.temas.map(t=>`<button class="chip${bank.tema===t.id?' on':''}" data-a="bt" data-v="${t.id}">${t.id}. ${esc(t.nombre)}</button>`).join('')}</div><div class="row"><button class="chip${!bank.orig?' on':''}" data-a="bo" data-v="">Todas</button><button class="chip${bank.orig==='guia'?' on':''}" data-a="bo" data-v="guia">Banco oficial (70)</button><button class="chip${bank.orig==='oficial'?' on':''}" data-a="bo" data-v="oficial">Muestra oficial (26)</button><button class="chip${bank.orig==='extra'?' on':''}" data-a="bo" data-v="extra">Extra (28)</button></div><p class="note">${qs.length} preguntas</p>
 ${qs.map(q=>`<div class="bq"><div class="tag"><span class="tp">${esc(TEMA[q.tema].nombre)}</span><span class="bd ${q.origen==='extra'?'ex':'of'}">${q.origen==='extra'?'Extra':q.origen==='oficial'?'Muestra oficial':'Banco oficial'}</span></div><div class="qt">${blank(q.q)}</div>${q.o.map((o,j)=>`<div class="${j===q.c?'good':''}" style="padding:3px 12px"><b>${U[j]})</b> ${esc(o)}</div>`).join('')}<p class="m">${esc(q.exp)}</p></div>`).join('')}`;
 const b=$('#bs');b.oninput=()=>{bank.q=b.value;const p=b.selectionStart;bankView();const n=$('#bs');n.focus();n.setSelectionRange(p,p)}}
/* ---- repaso ---- */
function revView(){const S=[['mapa','Mapa de temas'],['verbos','Verbos irregulares'],['voc','Glosario'],['wri','Writing'],['exa','Estrategia']];let h='';
 if(rev.sec==='mapa')h=`<p class="note">Una línea por tema: lo esencial para decidir. Pulsa «Practicar» para hacer solo ese tema.</p>${D.temas.map(t=>`<div class="bq"><b>${t.id}. ${esc(t.nombre)}</b><p class="m" style="margin-top:4px">${esc(t.esencial)}</p><button class="b g s" data-a="ptema" data-v="${t.id}" style="margin-top:8px">Practicar este tema</button></div>`).join('')}`;
 else if(rev.sec==='verbos')h=`<p class="note">Pasado (2.ª columna) para past simple; participio (3.ª) para perfect y pasiva. «read» se escribe igual, pero el pasado suena /red/.</p><div class="irr">${D.irregulares.map(r=>`<div><b>${esc(r[0])}</b> · ${esc(r[1])} · ${esc(r[2])}</div>`).join('')}</div>`;
 else if(rev.sec==='voc'){const v=D.vocab.filter(x=>(rev.pool==='T'||x.pool===rev.pool)&&(!rev.q||(x.w+' '+x.es+' '+x.d).toLowerCase().includes(rev.q.toLowerCase())));h=`<div class="seg" style="margin-bottom:10px">${[['A','Nursing assistants (prioridad)'],['B','Laboratorio'],['C','Muestra'],['T','Todo']].map(([k,t])=>`<button class="${rev.pool===k?'on':''}" data-a="vpool" data-v="${k}">${t}</button>`).join('')}</div><input class="in" id="vq" placeholder="Buscar…" value="${esc(rev.q)}" aria-label="Buscar en el glosario"><div class="row" style="margin-bottom:10px"><button class="chip${rev.hide?' on':''}" data-a="vhide">Tapar definiciones (estudio activo)</button></div>${v.map(x=>`<div class="gl"><b>${esc(x.w)}</b><span>${esc(x.es)}</span><p class="${rev.hide?'hide':''}" data-a="reveal">${esc(x.d)}</p></div>`).join('')}`}
 else if(rev.sec==='wri')h=`<div class="card"><b>Reglas de oro:</b> entre 5 y 10 palabras · empieza con mayúscula y acaba con punto · usa vocabulario que ya sepas · una frase puede servir para dos temas.</div>${D.writing.map(w=>`<div class="gl"><b>${esc(w.etiqueta)}</b><p>${esc(w.modelo)}${w.alt?' · '+esc(w.alt):''}</p></div>`).join('')}`;
 else{const ev=k=>{const p=1/(4-k);return p*PW.acierto-(1-p)*PW.fallo};h=`<div class="card"><h4>¿Contesto o dejo en blanco? (solo en el test)</h4><p class="note">4 fallos quitan lo que gana 1 acierto (0,20 ÷ 0,05). Valor medio de una respuesta al azar:</p><table class="t"><tr><th>Opciones descartadas</th><th class="r">Prob. de acertar</th><th class="r">Puntos de media</th></tr>${[0,1,2].map(k=>`<tr><td>${k}</td><td class="r">1 de ${4-k}</td><td class="r"><b>${ev(k)>0?'+':''}${fmt(ev(k))}</b></td></tr>`).join('')}</table><p class="note">Regla práctica: descarta lo imposible y responde. En blanco solo si no tienes ni idea. En vocabulario, lectura y writing no hay penalización: no dejes nada sin contestar.</p></div><div class="card"><h4>Hoja de respuestas</h4><p class="note">Nombre arriba · marca Modelo A o B (key version) · bloques de 10 (1–10, 11–20, 21–30) · la columna E queda en blanco · pinta el círculo entero · si te equivocas, tacha o usa Tipp-Ex · revisa que cada respuesta pasada a la hoja es la que elegiste en el cuadernillo.</p></div>`}
 A.innerHTML=`<div class="seg" style="margin-bottom:14px">${S.map(([k,t])=>`<button class="${rev.sec===k?'on':''}" data-a="rsec" data-v="${k}">${t}</button>`).join('')}</div>${h}`;
 const q=$('#vq');if(q)q.oninput=()=>{rev.q=q.value;const p=q.selectionStart;revView();const n=$('#vq');n.focus();n.setSelectionRange(p,p)}}
/* ---- progreso ---- */
function dashView(){const h=DB.rec,fails=Object.entries(DB.fail).filter(([k,e])=>e.f>0&&QID[k]).sort((a,b)=>b[1].f-a[1].f).slice(0,10),ex=h.filter(x=>!x.practice);
 A.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><div><b>${h.length}</b> intentos · <b>${ex.length}</b> simulacros${ex.length?` · media ${f1(ex.reduce((s,x)=>s+x.nota,0)/ex.length)} · mejor ${f1(Math.max(...ex.map(x=>x.nota)))}`:''}</div><div class="row"><button class="b g s" data-a="exp">Exportar</button><button class="b g s" data-a="imp">Importar</button><button class="b g s" data-a="rst">Borrar todo</button></div></div><input type="file" id="fi" accept=".json" hidden></div>
 <h3>Precisión por tema</h3>${D.temas.map(t=>{const x=DB.topic[t.id];return`<div class="rw"><span>${t.id}. ${esc(t.nombre)}</span><div class="bar"><i class="${x&&x.ok/x.a<.5?'lo':''}" style="width:${x?x.ok/x.a*100:0}%"></i></div><b>${x?Math.round(x.ok/x.a*100)+'%':'—'}</b></div>`}).join('')}
 <h3>Más falladas</h3>${fails.length?fails.map(([k,e])=>{const q=QID[k];return`<div class="bq"><div class="tag"><span class="tp">${esc(TEMA[q.tema].nombre)}</span><span class="bd">${e.f} fallo(s) en ${e.a}</span></div><div class="qt" style="font-size:16px">${blank(q.q)}</div><div class="good">${U[q.c]}) ${esc(q.o[q.c])}</div><p class="m">${esc(q.exp)}</p></div>`}).join('')+`<div class="go"><button class="b" data-a="pfalladas">Practicar mis falladas</button></div>`:'<p class="note">Aún no hay fallos registrados.</p>'}
 ${h.length?`<h3>Historial</h3>${h.slice(-15).reverse().map(x=>`<div class="hist"><span>${new Date(x.ts).toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</span><div class="bar"><i class="${x.nota<5?'lo':''}" style="width:${x.nota*10}%"></i></div><b>${f1(x.nota)}</b></div>`).join('')}`:''}`;
 const fi=$('#fi');fi.onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const o=JSON.parse(t);if(!Array.isArray(o.rec)||typeof o.fail!=='object')throw 0;DB.rec=o.rec;DB.fail=o.fail;DB.topic=o.topic||{};save();dashView()}catch(x){alert('El archivo no es un progreso válido.')}})}}
/* ---- eventos ---- */
const show=()=>{document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));tab==='bank'?bankView():tab==='rev'?revView():tab==='dash'?dashView():E?(E.phase==='run'?runView():resView()):cfgView()};
const upd=i=>{const el=$('#q'+i);if(el)el.outerHTML=cardQ(E.qs[i],i);const p=$('#pg');if(p)p.textContent=progText();const s=$('#sheet');if(s)s.innerHTML=sheetHtml()};
A.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v,i=+b.dataset.i;
 if(a==='opt'){const q=E.qs[i];if(E.practice&&q.a!=null)return;q.a=q.a===+v?null:+v;return upd(i)}
 if(a==='flag'){E.qs[i].f=!E.qs[i].f;return upd(i)}
 if(a==='hint'){E.qs[i].hint=1;return upd(i)}
 if(a==='tf'){E.rd[i].a=E.rd[i].a===(v==='1')?null:v==='1';b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('sel',E.rd[i].a===(x.dataset.v==='1')));const p=$('#pg');if(p)p.textContent=progText();return}
 if(a==='self'){E.wr[i].self=+v;E.sc=score(E);E.rec.nota=E.sc.nota;E.rec.pts=E.sc.pts;save();return resView()}
 if(a==='modo'){cfg.modo=v}else if(a==='modelo')cfg.modelo=v;else if(a==='timer')cfg.timer=v==='1';else if(a==='n')cfg.n=+v;
 else if(a==='tema'){const t=+v;cfg.temas.has(t)?cfg.temas.size>1&&cfg.temas.delete(t):cfg.temas.add(t)}else if(a==='tall')cfg.temas=new Set(D.temas.map(t=>t.id));else if(a==='tnone')cfg.temas=new Set([D.temas[0].id]);
 else if(a==='go'||a==='again'){return start()}
 else if(a==='wrong'){const ids=new Set(E.qs.filter(q=>q.a!==q.c).map(q=>q.id));cfg.modo='practica';cfg.n=0;cfg.temas=new Set(D.temas.map(t=>t.id));const sv=D.preguntas;D.preguntas=sv.filter(q=>ids.has(q.id));E=build(cfg);D.preguntas=sv;E.phase='run';runView();window.scrollTo(0,0);return}
 else if(a==='cfg'){clearInterval(E.iv);E=null}
 else if(a==='end'){const u=(E.qs.filter(q=>q.a==null).length)+(E.vocab?E.vocab.items.filter(x=>x.a==null).length+E.rd.filter(x=>x.a==null).length+E.wr.filter(x=>!x.txt.trim()).length:0);if(confirm(u?`Te quedan ${u} apartados sin contestar. ¿Entregar?`:'¿Entregar el examen?'))return finish();return}
 else if(a==='bt'){bank.tema=+v;return bankView()}else if(a==='bo'){bank.orig=v;return bankView()}
 else if(a==='rsec'){rev.sec=v;return revView()}else if(a==='vpool'){rev.pool=v;return revView()}else if(a==='vhide'){rev.hide=!rev.hide;return revView()}else if(a==='reveal'){b.classList.remove('hide');return}
 else if(a==='ptema'){cfg.modo='practica';cfg.temas=new Set([+v]);cfg.n=0;E=null;tab='sim'}
 else if(a==='pfalladas'){cfg.modo='falladas';cfg.n=0;E=null;tab='sim';return start(),show()}
 else if(a==='exp'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify({rec:DB.rec,fail:DB.fail,topic:DB.topic})],{type:'application/json'}));l.download='progreso_ingles.json';l.click();return}
 else if(a==='imp')return $('#fi').click();else if(a==='rst'){if(!confirm('¿Borrar todo tu progreso?'))return;DB.rec=[];DB.fail={};DB.topic={};save()}
 show()});
A.addEventListener('change',e=>{const t=e.target;if(t.dataset.a==='vsel'){E.vocab.items[+t.dataset.i].a=t.value||null;const p=$('#pg');if(p)p.textContent=progText()}});
A.addEventListener('input',e=>{const t=e.target;if(t.dataset.a==='wtxt'){const i=+t.dataset.i,w=E.wr[i];w.txt=t.value;const c=$('#wc'+i),n=wcount(w.txt);c.textContent=wcLabel(w);c.className='wc '+(n?(n>=5&&n<=10?'ok':'no'):'');const p=$('#pg');if(p)p.textContent=progText()}});
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;show()});
$('#th').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('ing:tema',t)}catch(e){}};
try{const t=localStorage.getItem('ing:tema');if(t)document.documentElement.dataset.theme=t}catch(e){}
show();
})();
