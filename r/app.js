{
const {EJ,FOCO,RESERVA,CALIENTA,ESTIRA,CAT,MAT,CUIDA}=ROMI, $=s=>document.querySelector(s);
const DL=['L','M','X','J','V','S','D'], DN=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const ICO={hoy:'<path d="M4 11 12 4l8 7v9H4z"/>',semana:'<path d="M4 6h16v14H4zM4 10h16M8 3v4m8-4v4"/>',ejercicios:'<path d="M3 10v4m3-7v10m12-10v10m3-7v4M6 12h12"/>',progreso:'<path d="m4 16 5-6 4 4 7-8"/><path d="M4 20h16"/>',
 der:'<path d="m10 5 7 7-7 7"/>',cerrar:'<path d="m6 6 12 12M18 6 6 18"/>',atras:'<path d="m14 5-7 7 7 7"/>',play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',pausa:'<path d="M9 5v14M15 5v14" stroke-width="4"/>',ant:'<path d="M18 6v12l-9-6zM6 6v12"/>',sig:'<path d="M6 6v12l9-6zM18 6v12"/>',voz:'<path d="M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>',mudo:'<path d="M4 10v4h4l5 4V6L8 10zM17 10l4 4m0-4-4 4"/>',cambio:'<path d="M4 9h14l-4-4M20 15H6l4 4"/>',ok:'<path d="m5 12 5 5 9-10"/>',borrar:'<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>'};
const ico=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;

/* ---------- datos guardados ---------- */
const BASE={listo:false,dias:[0,2,4],min:30,nivel:1,mat:['mancuernas','banda','bloques'],cuida:[],voz:true,ritmo:0,cambios:{},u:0};
let P={...BASE},H=[];
// La parte nativa (src/Entreno.tsx) da los datos al abrir, los guarda y los sincroniza con Supabase
const I=window.__inicio||{}, manda=(tipo,valor)=>window.ReactNativeWebView?.postMessage(JSON.stringify({tipo,valor}));
P={...BASE,...(I.perfil||{})};H=I.sesiones||[];
const guardaP=()=>{P.u=Date.now();manda('perfil',P)};
const guardaS=s=>{s.u=Date.now();const i=H.findIndex(x=>x.id==s.id);i<0?H.push(s):H[i]=s;manda('sesion',s)};
const hechas=()=>H.filter(s=>!s.borrada).sort((a,b)=>b.id-a.id);

/* ---------- fechas y plan ---------- */
const hoy=()=>{const d=new Date();d.setHours(0,0,0,0);return d}, mas=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const clave=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`, dsem=d=>(d.getDay()+6)%7, lunes=d=>mas(d,-dsem(d));
const REPARTO={1:['completo'],2:['pierna','superior'],3:['pierna','superior','completo'],4:['pierna','superior','core','completo'],5:['pierna','superior','core','completo','movilidad'],6:['pierna','superior','movilidad','completo','core','movilidad'],7:['pierna','superior','movilidad','completo','core','superior','movilidad']};
const focoDe=d=>{const ds=[...P.dias].sort(),i=ds.indexOf(dsem(d));return i<0?null:REPARTO[ds.length][i]};
const proximo=d=>{for(let i=0;i<8;i++){const f=focoDe(mas(d,i));if(f)return[mas(d,i),f]}};
const apto=id=>{const e=EJ[id];return e.nv<=P.nivel+1&&e.mat.every(m=>P.mat.includes(m))&&!e.evita.some(z=>P.cuida.includes(z))};
const TR=()=>({t:Math.max(25,Math.min(50,[30,40,45][P.nivel-1]+P.ritmo)),d:[30,20,20][P.nivel-1]});

/* Monta la sesión más larga que cabe en el tiempo elegido, sin pasarse nunca */
function sesion(foco,min=P.min){
  const {t,d}=TR(),lim=min*60,mov=foco=='movilidad',cam=P.cambios[foco]||{};
  let base=[...new Set([...FOCO[foco].l,...RESERVA])].filter(apto);
  base=[...new Set(base.map(x=>cam[x]&&apto(cam[x])?cam[x]:x))];
  const ca=CALIENTA.filter(apto).filter(x=>!mov).slice(0,min<=15?2:min<=30?3:4), es=ESTIRA.filter(apto).filter(x=>!mov);
  const nes=min<=15?1:min<=20?2:min<=30?3:4, es2=es.slice(-nes), PREP=8, tc=40,te=45;
  const fijo=(ca.length*(tc+PREP))+(es2.length*(te+PREP)); let mejor=null;
  for(let k=3;k<=Math.min(8,base.length);k++)for(let r=1;r<=6;r++){const T=fijo+r*k*(t+d)+(r-1)*30;if(T<=lim){const p=T-Math.abs(r-3)*50-Math.abs(k-6)*25;if(!mejor||p>mejor.p)mejor={k,r,T,p}}}
  const {k,r,T}=mejor,cen=base.slice(0,k),pasos=[];
  ca.forEach(id=>pasos.push({id,t:tc,d:PREP,b:'Calentamiento'}));
  for(let v=1;v<=r;v++)cen.forEach((id,i)=>pasos.push({id,t,d:i||pasos.length==0||v==1?d:d+30,b:r>1?`Vuelta ${v} de ${r}`:'Circuito'}));
  es2.forEach(id=>pasos.push({id,t:te,d:PREP,b:'Vuelta a la calma'}));
  pasos[0].d=Math.min(10,pasos[0].d);
  return{foco,ca,cen,es:es2,r,t,d,pasos,seg:pasos.reduce((a,p)=>a+p.t+p.d,0)};
}
const minu=s=>Math.max(1,Math.round(s/60));
const lleva=s=>[...new Set(s.pasos.flatMap(p=>[...EJ[p.id].mat.map(m=>MAT[m].toLowerCase()),...(EJ[p.id].prop.silla?['silla firme']:[]),...(EJ[p.id].suelo?['esterilla']:[])]))];

/* ---------- escena 3D ---------- */
let E3=null;try{E3=new Escena()}catch(e){console.warn('Sin 3D',e)}
const quieto=matchMedia('(prefers-reduced-motion:reduce)');
const fotos={};let pend=[];
function bucle(ms){requestAnimationFrame(bucle);if(!E3||document.hidden)return;
  E3.tick(ms);if(E3.viva&&E3.f){const g=E3.caj.querySelector('.gesto');if(g){const h=`${E3.f.s} <i>· ${E3.f.b}</i>`;if(g._h!=h){g._h=h;g.innerHTML=h}}}
  if(pend.length&&!(R&&!R.pausa)){const id=pend.shift();fotos[id]=fotos[id]||E3.foto(id);document.querySelectorAll(`[data-foto="${id}"]`).forEach(x=>x.outerHTML=`<img src="${fotos[id]}" alt="">`)}}
const foto=id=>fotos[id]?`<img src="${fotos[id]}" alt="">`:(pend.includes(id)||pend.push(id),`<span class="hueco" data-foto="${id}"></span>`);
const escenario=(id,op='')=>`<div class="esc" role="img" aria-label="Animación de ${EJ[id].n.toLowerCase()}. Arrastra para girarla.">${E3?'':'<p class="sin">Este navegador no puede mostrar la animación 3D. Sigue las indicaciones escritas.</p>'}<div class="gesto" ${op}></div><div class="vistas"><button data-az="0">Frente</button><button data-az="90">Perfil</button></div></div>`;
function monta(raiz,id,op){if(!E3)return;const c=raiz.querySelector('.esc');E3.montar(c,id,{pausa:quieto.matches,...op});if(quieto.matches)E3.clave();
  let x=null;c.onpointerdown=e=>{if(e.target.closest('button'))return;x=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(x!=null){E3.azT-=(e.clientX-x)*.6;x=e.clientX}};c.onpointerup=c.onpointercancel=()=>x=null;
  c.querySelectorAll('[data-az]').forEach(b=>b.onclick=()=>{const q=+b.dataset.az;E3.azT=q+360*Math.round((E3.azT-q)/360)})}

/* ---------- vistas ---------- */
const TABS={hoy:'Hoy',semana:'Semana',ejercicios:'Ejercicios',progreso:'Progreso'};let filtro={c:'',q:'',mio:false};
let pes='hoy';const tab=()=>pes, ve=t=>{pes=t;pinta();$('#vista').scrollTop=0};
function pinta(){const t=tab();$('#tabs').innerHTML=Object.keys(TABS).map(k=>`<button data-t="${k}" ${k==t?'aria-current="page"':''}>${ico(k)}${TABS[k]}</button>`).join('');E3&&E3.soltar();({hoy:vHoy,semana:vSemana,ejercicios:vEj,progreso:vProg})[t]()}
const tira=()=>{const l=lunes(hoy()),h=new Set(hechas().map(s=>s.dia));return`<div class="sem">${DL.map((n,i)=>{const d=mas(l,i),k=clave(d),si=h.has(k),pl=focoDe(d);return`<div class="${si?'hecho':pl?'plan':''} ${k==clave(hoy())?'es':''}" aria-label="${DN[i]}: ${si?'hecho':pl?'entreno previsto':'descanso'}">${n}<i>${si?ico('ok'):d.getDate()}</i></div>`}).join('')}</div>`};
function vHoy(){
  const d=hoy(),f=focoDe(d),ya=hechas().find(s=>s.dia==clave(d)),[pd,pf]=proximo(ya||!f?mas(d,1):d),foco=f&&!ya?f:pf,s=sesion(foco),v=apto(FOCO[foco].v)?FOCO[foco].v:s.cen[0];
  $('#vista').innerHTML=`<div class="hoy">${escenario(v)}<div class="info">
    <div><p class="sua">${f&&!ya?'Hoy te toca':ya?`Hoy ya has entrenado. Lo siguiente, el ${DN[dsem(pd)]}`:`Hoy descansas. Lo siguiente, el ${DN[dsem(pd)]}`}</p><h1>${FOCO[foco].n}</h1></div>
    <p>${FOCO[foco].d}</p><div class="datos"><span>${minu(s.seg)} min</span><span>${s.cen.length} ejercicios${s.r>1?`, ${s.r} vueltas`:''}</span></div>
    <div class="fila"><button class="btn" data-ir="${foco}">${ico('play')}Empezar</button><button class="btn sec" data-ver="${foco}">Ver la sesión</button></div>
    ${P.listo?'':'<div class="nota"><h3>Ajusta el plan a ti</h3><p>Elige tus días, tu material y las zonas que quieres cuidar.</p><button class="txt" id="aj2">Ajustar mi plan</button></div>'}
    ${tira()}</div></div>`;
  monta($('#vista'),v);const a=$('#aj2');if(a)a.onclick=()=>ajustes();
}
function vSemana(){const l=lunes(hoy()),hs=hechas();
  $('#vista').innerHTML=`<div class="pag"><header><h1>Tu semana</h1><p class="sua">${P.dias.length} ${P.dias.length==1?'día':'días'} de hasta ${P.min} minutos</p></header><ul class="lista">${DL.map((_,i)=>{const d=mas(l,i),f=focoDe(d),h=hs.find(s=>s.dia==clave(d)),es=clave(d)==clave(hoy())?'es':'';
    const num=`<span class="num"><small>${DN[i].slice(0,3)}</small>${d.getDate()}</span>`;
    return`<li>${f||h?`<button class="dia ${es}" data-ver="${h?h.foco:f}">${num}<span><h3>${FOCO[h?h.foco:f].n}</h3><span class="sua pq">${h?h.min+' min':minu(sesion(f).seg)+' min'}</span></span>${h?'<span class="hechoT">Hecho</span>':ico('der')}</button>`:`<div class="dia ${es}">${num}<span class="sua">Descanso</span></div>`}</li>`}).join('')}</ul>
    <div class="nota"><h3>¿Un día con poco tiempo?</h3><p>Haz una sesión suave de 15 minutos, aunque no te toque.</p><button class="txt" data-ir="movilidad" data-min="15">Empezar movilidad</button></div>
    <button class="btn sec" id="aj3">Cambiar días y tiempo</button></div>`;$('#aj3').onclick=()=>ajustes()}
const filaEj=(id,x='')=>`<button class="ej" data-ej="${id}">${foto(id)}<div><h3>${EJ[id].n}</h3><p>${x||EJ[id].zona}</p></div></button>`;
function vEj(){$('#vista').innerHTML=`<div class="pag"><header><h1>Ejercicios</h1></header><input type="search" id="busca" placeholder="Busca por nombre o zona" aria-label="Buscar ejercicio"><div class="chips" id="cats">${[['','Todos'],...Object.entries(CAT)].map(([k,n])=>`<button data-c="${k}">${n}</button>`).join('')}<button data-mio>Aptos para mí</button></div><ul class="lista" id="le"></ul></div>`;
  const nor=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,''),li=()=>{const r=Object.keys(EJ).filter(id=>(!filtro.c||EJ[id].c==filtro.c)&&(!filtro.mio||apto(id))&&nor(EJ[id].n+' '+EJ[id].zona).includes(nor(filtro.q)));$('#le').innerHTML=r.map(id=>`<li>${filaEj(id)}</li>`).join('')||'<li><p class="sua" style="padding:20px 0">No hay ejercicios con esos filtros.</p></li>';document.querySelectorAll('#cats button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mio!=null?filtro.mio:b.dataset.c==filtro.c))};
  $('#busca').value=filtro.q;$('#busca').oninput=e=>{filtro.q=e.target.value;li()};$('#cats').onclick=e=>{const b=e.target.closest('button');if(!b)return;b.dataset.mio!=null?filtro.mio=!filtro.mio:filtro.c=b.dataset.c;li()};li()}
function vProg(){const hs=hechas(),l=lunes(hoy()),sem=hs.filter(s=>s.dia>=clave(l)&&s.dia<=clave(mas(l,6))),h=hoy(),y=h.getFullYear(),m=h.getMonth(),n=new Date(y,m+1,0).getDate(),of=dsem(new Date(y,m,1)),set=new Set(hs.map(s=>s.dia)),mes=hs.filter(s=>s.dia.startsWith(clave(h).slice(0,7)));
  const SE={facil:'fácil',bien:'bien',dura:'dura'};
  $('#vista').innerHTML=`<div class="pag"><div class="cifras" style="margin-top:-24px"><div><b>${new Set(sem.map(s=>s.dia)).size}/${P.dias.length}</b><span>días esta semana</span></div><div><b>${mes.reduce((a,s)=>a+s.min,0)}</b><span>minutos este mes</span></div><div><b>${hs.length}</b><span>${hs.length==1?'sesión':'sesiones'} en total</span></div></div>
   <header><h1>${h.toLocaleDateString('es',{month:'long'}).replace(/^./,c=>c.toUpperCase())}</h1></header><div class="mes">${DL.map(d=>`<b>${d}</b>`).join('')}${'<span></span>'.repeat(of)}${Array.from({length:n},(_,i)=>{const k=clave(new Date(y,m,i+1));return`<i class="${set.has(k)?'si':''} ${k==clave(h)?'hoyd':''}">${i+1}</i>`}).join('')}</div>
   <section><h2>Sesiones</h2>${hs.length?`<ul class="lista">${hs.slice(0,60).map(s=>`<li class="con"><div class="ej" style="min-height:64px"><div><h3>${FOCO[s.foco]?.n||'Sesión'}</h3><p>${new Date(s.dia+'T12:00').toLocaleDateString('es',{weekday:'short',day:'numeric',month:'short'})}, ${s.min} min${SE[s.feel]?', te resultó '+SE[s.feel]:''}</p></div></div><button class="redondo" data-borra="${s.id}" aria-label="Borrar sesión">${ico('borrar')}</button></li>`).join('')}</ul>`:'<p class="sua" style="padding-top:8px">Cuando termines tu primera sesión, aparecerá aquí.</p>'}</section></div>`}

/* ---------- capas ---------- */
const capa=(h)=>{const c=$('#capa');c.hidden=false;c.innerHTML=h;c.scrollTop=0;$('#app').inert=true;return c};
const cierra=()=>{E3&&E3.soltar();$('#capa').hidden=true;$('#capa').innerHTML='';$('#app').inert=false;pinta()};
const barra=(t,x='')=>`<div class="barra"><button class="redondo" data-volver aria-label="Volver">${ico('atras')}</button><h2>${t}</h2>${x}</div>`;
function detalle(id,vuelve=cierra){const e=EJ[id];E3&&E3.soltar();
  const c=capa(`<div class="det">${barra(e.n)}${escenario(id)}<div class="pag">${e.bad&&E3?`<div class="seg"><button data-m="0" aria-pressed="true">Postura correcta</button><button data-m="1" aria-pressed="false">Error común</button></div><p id="mal" class="nota" hidden>${e.bad.t}</p>`:''}
   <div><p class="sua">${e.zona}${e.mat.length?', con '+e.mat.map(m=>MAT[m].toLowerCase()).join(' y '):''}</p></div>
   <section><h2 style="margin-bottom:12px">Cómo hacerlo</h2><ol>${e.cues.map(q=>`<li>${q}</li>`).join('')}</ol></section>
   <div class="dos"><section><h3>Más fácil</h3><p>${e.facil}</p></section><section><h3>Más reto</h3><p>${e.reto}</p></section></div>
   ${e.evita.length?`<p class="sua pq">No aparece en tu plan si marcas que quieres cuidar: ${e.evita.map(z=>CUIDA[z].toLowerCase()).join(', ')}.</p>`:''}<p class="sua pq">Para si notas dolor, mareo o falta de aire.</p></div></div>`);
  monta(c,id);c.querySelector('[data-volver]').onclick=vuelve;
  c.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const m=b.dataset.m=='1';c.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-pressed',x==b));$('#mal').hidden=!m;c.querySelector('.esc').classList.toggle('mal',m);E3.ejercicio(id,{mal:m});if(quieto.matches)E3.clave()})}
function previa(foco,min){E3&&E3.soltar();const s=sesion(foco,min),l=lleva(s),sec=(t,ids,x,c)=>`<section><div class="bloque"><h2>${t}</h2><span class="sua pq">${x}</span></div><ul class="lista">${ids.map(id=>`<li class="con">${filaEj(id)}${c?`<button class="redondo" data-cam="${id}" aria-label="Cambiar ${EJ[id].n}">${ico('cambio')}</button>`:''}</li>`).join('')}</ul></section>`;
  const c=capa(`${barra(FOCO[foco].n)}<div class="pag"><header><p>${FOCO[foco].d}</p><p class="datos"><span>${minu(s.seg)} min</span><span>${s.t} s de trabajo y ${s.d} s de descanso</span></p>${l.length?`<p class="sua">Ten a mano: ${l.join(', ')}.</p>`:''}</header>${s.ca.length?sec('Calentamiento',s.ca,'40 s cada uno'):''}${sec('Circuito',s.cen,s.r>1?s.r+' vueltas':'1 vuelta',1)}${s.es.length?sec('Vuelta a la calma',s.es,'45 s cada uno'):''}</div><div class="pie"><button class="btn anch" data-ya>${ico('play')}Empezar</button></div>`);
  c.querySelector('[data-volver]').onclick=cierra;c.querySelector('[data-ya]').onclick=()=>empieza(foco,min);
  c.onclick=e=>{const b=e.target.closest('[data-ej]'),k=e.target.closest('[data-cam]');if(b){const y=c.scrollTop;detalle(b.dataset.ej,()=>{previa(foco,min);$('#capa').scrollTop=y})}
    if(k){const id=k.dataset.cam,y=c.scrollTop,op=[...new Set([EJ[id].alt,...Object.keys(EJ).filter(x=>EJ[x].c==EJ[id].c),...RESERVA])].filter(x=>x&&x!=id&&apto(x)&&!s.cen.includes(x)&&!s.ca.includes(x)).slice(0,4);
      dialogo(`<h2>Cambiar ${EJ[id].n.toLowerCase()}</h2>${op.length?`<ul class="lista">${op.map(x=>`<li><button class="ej" data-por="${x}">${foto(x)}<div><h3>${EJ[x].n}</h3><p>${EJ[x].zona}</p></div></button></li>`).join('')}</ul>`:'<p>No hay otro ejercicio parecido con tu material.</p>'}<button class="btn sec" data-no>Dejarlo como está</button>`,x=>{const q=x.closest('[data-por]');if(q){const m=P.cambios[foco]={...(P.cambios[foco]||{})},or=Object.keys(m).find(z=>m[z]==id)||id;m[or]=q.dataset.por;guardaP();previa(foco,min);$('#capa').scrollTop=y}})}}}
function dialogo(h,f){const d=$('#dialogo');d.hidden=false;d.innerHTML=`<div role="dialog" aria-modal="true">${h}</div>`;const foco=document.activeElement;d.querySelector('button')?.focus();const fin=()=>{d.hidden=true;d.innerHTML='';foco?.focus?.()};d.onclick=e=>{const b=e.target.closest('button');if(b||e.target==d){fin();b&&f(b)}};d.onkeydown=e=>{if(e.key=='Escape')fin()}}
let tav;const aviso=(t,b,f)=>{const a=$('#aviso');a.innerHTML=`<span>${t}</span>${b?`<button>${b}</button>`:''}`;if(b)a.querySelector('button').onclick=()=>{a.innerHTML='';f()};clearTimeout(tav);tav=setTimeout(()=>a.innerHTML='',6000)};

function ajustes(luego){const A=JSON.parse(JSON.stringify(P));E3&&E3.soltar();
  const ch=(k,ops)=>`<div class="chips ${k=='dias'?'dias':''}" data-k="${k}">${ops.map(([v,n,l])=>`<button type="button" data-v="${v}" ${l?`aria-label="${l}"`:''}>${n}</button>`).join('')}</div>`;
  const c=capa(`${barra('Tu plan')}<div class="pag"><fieldset><legend>¿Qué días quieres entrenar?</legend>${ch('dias',DL.map((n,i)=>[i,n,DN[i]]))}</fieldset>
   <fieldset><legend>¿Cuánto tiempo, como máximo?</legend>${ch('min',[15,20,30,45,60].map(n=>[n,n+' min']))}</fieldset>
   <fieldset><legend>¿Cómo te ves ahora?</legend>${ch('nivel',[[1,'Empiezo o vuelvo'],[2,'Entreno a veces'],[3,'Entreno a menudo']])}</fieldset>
   <fieldset><legend>¿Qué tienes en casa?</legend>${ch('mat',Object.entries(MAT))}<p class="sua pq">Para algunos ejercicios usarás también una silla firme, una esterilla y una pared.</p></fieldset>
   <fieldset><legend>¿Quieres cuidar alguna zona?</legend>${ch('cuida',Object.entries(CUIDA))}<p class="sua pq">Quitamos del plan los ejercicios que más cargan esa zona.</p></fieldset>
   ${luego?'':`<section class="cuenta"><h2>Tu cuenta</h2>${I.cuenta?`<p id="cta"></p><div class="fila"><button class="btn sec" data-cta="salir">Cerrar sesión</button><button class="txt" data-cta="borrar">Borrar mi cuenta y mis datos</button></div>`:`<p>Usas Romi Fit sin cuenta. Tu progreso solo está en este dispositivo.</p><button class="btn sec" data-cta="entrar">Entrar con Google</button>`}</section>`}<div class="nota"><h3>Antes de empezar</h3><p>Romi Fit no sustituye a un profesional sanitario. Consulta antes si tienes una lesión, osteoporosis, problemas de corazón, prolapso o una operación reciente.</p></div></div><div class="pie"><button class="btn anch" data-ok>${luego?'Guardar y empezar':'Guardar mi plan'}</button></div>`);
  const m=()=>c.querySelectorAll('[data-k] button').forEach(b=>{const k=b.parentNode.dataset.k,v=isNaN(b.dataset.v)?b.dataset.v:+b.dataset.v;b.setAttribute('aria-pressed',Array.isArray(A[k])?A[k].includes(v):A[k]==v)});m();
  c.onclick=e=>{const b=e.target.closest('[data-k] button');if(b){const k=b.parentNode.dataset.k,v=isNaN(b.dataset.v)?b.dataset.v:+b.dataset.v;if(Array.isArray(A[k])){A[k]=A[k].includes(v)?A[k].filter(x=>x!=v):[...A[k],v];if(k=='dias'&&!A.dias.length){A.dias=[v];aviso('Deja al menos un día.')}}else{if(k=='nivel'&&A.nivel!=v)A.ritmo=0;A[k]=v}m()}};
  const ct=$('#cta');if(ct)ct.textContent=[I.cuenta.nombre,I.cuenta.email].filter(Boolean).join(', ');
  c.querySelectorAll('[data-cta]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.cta;if(k!='borrar')return manda(k);dialogo('<h2>¿Borrar tu cuenta?</h2><p>Se borrarán tu perfil y todas tus sesiones. No se puede deshacer.</p><button class="btn" data-no>Conservar mi cuenta</button><button class="btn sec" data-si>Borrar todo</button>',x=>{if(x.dataset.si!=null)manda('borrar')})}));
  c.querySelector('[data-volver]').onclick=cierra;c.querySelector('[data-ok]').onclick=()=>{P={...A,listo:true};guardaP();c.onclick=null;cierra();luego?luego():aviso('Plan guardado')}}

/* ---------- sesión guiada ---------- */
let R=null,ac=null;
const pit=(f,d=.12)=>{try{ac=ac||new(window.AudioContext||webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.18,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch{}};
const habla=t=>{if(P.voz)manda('hablar',t)};
const calla=()=>manda('callar');
function empieza(foco,min,desde){if(!P.listo)return ajustes(()=>empieza(foco,min));
  E3&&E3.soltar();const s=sesion(foco,min);pend=[];R={s,foco,min,i:0,fase:'d',q:s.pasos[0].d,hecho:0,pausa:false,ult:0,seg:-1};if(desde)Object.assign(R,desde,{pausa:true});
  const c=capa(`<div class="ses"><div class="barra"><button class="redondo" data-salir aria-label="Salir">${ico('cerrar')}</button><h2 id="blo"></h2><button class="redondo" data-voz aria-label="Voz"></button></div><div class="prog">${s.pasos.map(()=>'<i></i>').join('')}</div><div id="es"></div><div class="panel"><div class="cab"><div><p class="sua" id="et"></p><h2 id="nom"></h2></div><span class="num" id="rel"></span></div><p class="cue" id="cue"></p><div class="mandos"><button data-ant aria-label="Anterior">${ico('ant')}</button><button class="g" data-pp></button><button data-sig aria-label="Siguiente">${ico('sig')}</button></div></div></div>`);
  c.onclick=null;const vz=()=>{const b=c.querySelector('[data-voz]');b.innerHTML=ico(P.voz?'voz':'mudo');b.setAttribute('aria-pressed',P.voz)};vz();
  c.querySelector('[data-voz]').onclick=()=>{P.voz=!P.voz;guardaP();calla();vz()};
  c.querySelector('[data-pp]').onclick=()=>pausa(!R.pausa);c.querySelector('[data-sig]').onclick=()=>salta(1);c.querySelector('[data-ant]').onclick=()=>salta(-1);
  c.querySelector('[data-salir]').onclick=()=>{pausa(true);dialogo(`<h2>¿Lo dejas por hoy?</h2>${R.hecho>=60?'<button class="btn" data-g>Guardar lo hecho y salir</button>':''}<button class="btn ${R.hecho>=60?'sec':''}" data-s>Seguir entrenando</button><button class="btn sec" data-x>Salir sin guardar</button>`,b=>{if(b.dataset.s!=null)pausa(false);else if(b.dataset.g!=null)termina();else{para();cierra()}})};
  manda('pantalla',true);paso();pausa(R.pausa)}
function para(){R=null;calla();manda('pantalla',false)}
function pausa(v){if(!R)return;R.pausa=v;R.ult=0;const b=$('[data-pp]');b.innerHTML=ico(v?'play':'pausa');b.setAttribute('aria-label',v?'Continuar':'Pausar');if(E3)E3.pausa=v||quieto.matches;if(v)calla()}
function salta(n){let i=R.i+n;if(n<0&&R.fase=='t'&&R.s.pasos[R.i].t-R.q>4)i=R.i;if(i>=R.s.pasos.length)return termina();R.i=Math.max(0,i);R.fase='d';R.q=n>0?Math.min(8,R.s.pasos[R.i].d):8;paso()}
function paso(){const {s,i,fase}=R,p=s.pasos[i],e=EJ[p.id],de=fase=='d',c=$('#es');R.seg=-1;R.lado=0;
  if(R.vis!=p.id+i){R.vis=p.id+i;c.innerHTML=escenario(p.id);c.firstChild.style.height='100%';monta(c,p.id,{pausa:R.pausa||quieto.matches})}else if(E3&&e.lados&&E3.inv)E3.ejercicio(p.id);
  $('#blo').textContent=p.b;$('#et').textContent=de?(i?'Descansa. Ahora viene':'Prepárate para'):e.zona;$('#nom').textContent=e.n;
  $('#cue').textContent=de?(e.mat.length?`Prepara: ${e.mat.map(m=>MAT[m].toLowerCase()).join(', ')}. `:'')+e.cues[0]+'.':e.cues[0]+'.';
  if(!R.pausa)de?habla(`${i?'Descansa. Siguiente':'Empezamos con'}: ${e.n}. ${e.cues[0]}.`):habla('Vamos')}
const VUELTAS=()=>{if(!R||R.pausa){if(R)R.ult=0;return}const ms=performance.now(),dt=R.ult?Math.min(2,(ms-R.ult)/1000):0;R.ult=ms;R.q-=dt;const p=R.s.pasos[R.i],e=EJ[p.id],tr=R.fase=='t';if(tr)R.hecho+=dt;else R.hecho+=dt;
  if(R.q<=0){if(!tr){R.fase='t';R.q=p.t;pit(880,.25);paso()}else{pit(520,.35);if(R.i+1>=R.s.pasos.length)return termina();R.i++;R.fase='d';R.q=R.s.pasos[R.i].d;paso()}return}
  const s=Math.ceil(R.q);if(s!=R.seg){R.seg=s;$('#rel').textContent=s;if(s<=3)pit(660);
    const pr=document.querySelectorAll('.prog i');pr.forEach((x,j)=>x.style.setProperty('--v',j<R.i?100:j>R.i||!tr?0:(1-R.q/p.t)*100));
    if(tr){const g=p.t-s;if(e.lados&&!R.lado&&R.q<=p.t/2){R.lado=1;pit(740,.2);habla('Cambia de lado');$('#et').textContent='Ahora el otro lado';if(E3){const a=E3.azT;E3.ejercicio(p.id,{inv:true});E3.azT=a}}
      const n=Math.min(e.cues.length-1,Math.floor(g/10));if($('#cue').dataset.n!=R.i+'-'+n){$('#cue').dataset.n=R.i+'-'+n;$('#cue').textContent=e.cues[n]+'.';if(n&&!(e.lados&&Math.abs(R.q-p.t/2)<3))habla(e.cues[n])}}}};
setInterval(VUELTAS,100);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&R)pausa(true)});
function termina(){const min=Math.min(90,minu(R.hecho)),foco=R.foco,s={id:Date.now(),dia:clave(new Date()),foco,min,feel:''};const corta=R.hecho<60;para();E3&&E3.soltar();if(corta){cierra();return aviso('Sesión demasiado corta para guardarla')}
  guardaS(s);habla('Muy bien. Sesión terminada.');const c=capa(`<div class="fin"><div><h1>${min} ${min==1?'minuto hecho':'minutos hechos'}</h1><p>${FOCO[foco].n} queda apuntada. ¿Cómo te ha resultado?</p><div class="tres"><button class="btn sec" data-f="facil">Fácil</button><button class="btn sec" data-f="bien">Bien</button><button class="btn sec" data-f="dura">Dura</button></div><p id="res" class="pq">Tu respuesta ajusta los segundos de trabajo de la próxima sesión.</p><button class="btn" data-fin>Terminar</button></div></div>`),r0=P.ritmo;
  c.onclick=e=>{const b=e.target.closest('[data-f]');if(b){s.feel=b.dataset.f;P.ritmo=Math.max(-10,Math.min(15,r0+({facil:5,bien:0,dura:-5})[s.feel]));guardaS(s);guardaP();c.querySelectorAll('[data-f]').forEach(x=>x.style.cssText=x==b?'background:var(--ink);color:var(--bg)':'');$('#res').textContent=`En la próxima harás ${TR().t} segundos de trabajo por ejercicio.`}if(e.target.closest('[data-fin]')){c.onclick=null;cierra()}}}

/* ---------- arranque ---------- */
$('#ajustes').onclick=()=>ajustes();
$('#vista').addEventListener('click',e=>{const b=e.target.closest('[data-ir],[data-ver],[data-ej],[data-borra]');if(!b)return;const d=b.dataset,m=d.min?+d.min:undefined;
  if(d.ir)empieza(d.ir,m);else if(d.ver)previa(d.ver);else if(d.ej)detalle(d.ej);else if(d.borra){const s=H.find(x=>x.id==d.borra);s.borrada=true;guardaS(s);pinta();aviso('Sesión borrada','Deshacer',()=>{s.borrada=false;guardaS(s);pinta()})}});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#capa').hidden&&$('#dialogo').hidden)$('#capa [data-volver],#capa [data-salir]')?.click();if(e.key==' '&&R&&$('#dialogo').hidden&&!e.target.closest('button')){e.preventDefault();pausa(!R.pausa)}});
$('#tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b)ve(b.dataset.t)};
// Android llama aquí al pulsar Atrás: devuelve true si la app ya lo ha resuelto
window.romiAtras=()=>{if(!$('#dialogo').hidden){$('#dialogo').hidden=true;$('#dialogo').innerHTML='';return true}
  if(!$('#capa').hidden){const b=$('#capa [data-volver],#capa [data-salir],#capa [data-fin]');if(b){b.click();return true}}
  if(tab()!='hoy'){ve('hoy');return true}return false};
window.romiPausa=()=>{if(R)pausa(true)};
window.romiTema=o=>{document.documentElement.dataset.theme=o?'dark':'light'};
romiTema(!!I.oscuro);
// Datos más recientes llegados de la nube
window.romiDatos=d=>{P={...BASE,...(d.perfil||{})};H=d.sesiones||[];if($('#capa').hidden)pinta()};
window.romiAviso=t=>aviso(t);
pinta();requestAnimationFrame(bucle);
}
