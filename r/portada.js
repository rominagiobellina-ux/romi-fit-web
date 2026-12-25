{
const {EJ}=ROMI,$=s=>document.querySelector(s),caja=$('#escena'),quieto=matchMedia('(prefers-reduced-motion:reduce)');
let E=null;try{E=new Escena()}catch{caja.style.display='none'}
const ids=['goblet','rdl','plancha','remo','zancada'].filter(i=>EJ[i]&&EJ[i].bad).slice(0,4);
let id=ids[0],mal=false;
// La figura se muda a la sección de postura cuando esta entra en pantalla
const sitio=document.createElement('div');sitio.className='esc';sitio.id='escena2';$('.postura .dos').children[0].append(sitio);
sitio.setAttribute('role','img');
const pinta=()=>{document.querySelectorAll('#ejes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.e==id));document.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.m=='1')==mal));
  $('#pista').textContent=mal?EJ[id].bad.t:EJ[id].cues.slice(0,2).join('. ')+'.';sitio.classList.toggle('mal',mal);sitio.setAttribute('aria-label',`Figura 3D: ${EJ[id].n}, ${mal?'error común':'postura correcta'}`);
  if(E&&dentro){E.ejercicio(id,{mal});if(quieto.matches)E.clave()}};
let dentro=false;
// Solo hay una figura viva; en el otro hueco queda una imagen fija
const fija=(c,i)=>{c.style.background=i?`url(${E.foto(i,700,700)}) center/contain no-repeat ${getComputedStyle(c).backgroundColor}`:''};
const pon=v=>{if(!E)return;dentro=v;E.soltar();fija(v?sitio:caja,'');fija(v?caja:sitio,v?'goblet':id);E.montar(v?sitio:caja,v?id:'goblet',{pausa:quieto.matches,...(v?{mal}:{})});if(quieto.matches)E.clave()};
$('#ejes').innerHTML=ids.map(i=>`<button data-e="${i}">${EJ[i].n}</button>`).join('');
$('#ejes').onclick=e=>{const b=e.target.closest('button');if(b){id=b.dataset.e;mal=false;pinta()}};
$('.seg').onclick=e=>{const b=e.target.closest('button');if(b){mal=b.dataset.m=='1';pinta()}};
for(const c of[caja,sitio]){let x=null;c.onpointerdown=e=>{x=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(x!=null&&E){E.azT-=(e.clientX-x)*.6;x=e.clientX}};c.onpointerup=c.onpointercancel=()=>x=null}
let ve={a:true,b:false};
if(E){pon(false);const o=new IntersectionObserver(es=>{for(const e of es)ve[e.target==caja?'a':'b']=e.intersectionRatio>.35;if(ve.b&&!dentro)pon(true);else if(ve.a&&!ve.b&&dentro)pon(false)},{threshold:[0,.35,.7]});o.observe(caja);o.observe(sitio);
  const b=ms=>{requestAnimationFrame(b);if(!document.hidden&&(ve.a||ve.b))E.tick(ms)};requestAnimationFrame(b)}else sitio.style.display='none';
pinta();
}
