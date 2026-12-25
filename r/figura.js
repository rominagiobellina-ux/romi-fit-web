// Figura 3D de Romi: esqueleto propio + superficies generadas por código. No usa modelos ni animaciones de terceros.
{
const T=window.THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), RAD=Math.PI/180;
const L={muslo:.42,pierna:.41,brazo:.27,ante:.235};
const col=c=>new T.Color(c).convertSRGBToLinear();
const mat=(c,r=.75)=>new T.MeshStandardMaterial({color:col(c),roughness:r,metalness:0,side:T.DoubleSide});

/* Superficie de anillos elípticos que se recalcula en cada fotograma */
class Tubo{
  constructor(n,m,seg=22){ this.n=n;this.s=seg;
    const g=this.g=new T.BufferGeometry(),k=n*(seg+1); this.P=new Float32Array(k*3);this.N=new Float32Array(k*3);
    g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('normal',new T.BufferAttribute(this.N,3));
    const ix=[];for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;ix.push(a,b,a+1,b,b+1,a+1)}
    g.setIndex(ix);this.m=new T.Mesh(g,m);this.m.castShadow=true;this.m.frustumCulled=false; }
  anillo(i,c,X,Z,a,b,sl=0,U){ const s=this.s;for(let j=0;j<=s;j++){const t=j/s*Math.PI*2,x=Math.cos(t),z=Math.sin(t),k=(i*(s+1)+j)*3;
    let nx=x/a,nz=z/b,l=Math.hypot(nx,nz);nx/=l;nz/=l;
    for(const [q,e] of [[0,'x'],[1,'y'],[2,'z']]){this.P[k+q]=c[e]+X[e]*x*a+Z[e]*z*b;this.N[k+q]=X[e]*nx+Z[e]*nz+(U?U[e]*sl:0)}} }
  fin(){this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=true}
}
const TORSO=[[-.105,.03,.03,0],[-.095,.09,.06,-.004],[-.07,.135,.088,-.01],[-.02,.163,.108,-.014],[.04,.158,.103,-.01],[.10,.136,.086,-.002],[.16,.119,.077,.002],[.21,.118,.078,.005],[.26,.127,.088,.01],[.31,.137,.098,.014],[.355,.143,.092,.01],[.395,.146,.078,.002],[.43,.128,.062,-.004],[.455,.092,.052,-.006]];
const at=(s,k)=>{for(let i=1;i<TORSO.length;i++)if(s<=TORSO[i][0]){const a=TORSO[i-1],b=TORSO[i],t=(s-a[0])/(b[0]-a[0]);return a[k]+(b[k]-a[k])*t}return TORSO[TORSO.length-1][k]};
const PIERNA=[.045,.084,.088,.08,.072,.062,.055,.052,.055,.058,.056,.048,.040,.034,.031], BRAZO=[.030,.046,.045,.042,.039,.036,.033,.031,.033,.035,.033,.029,.025,.022,.021];

class Figura{
  constructor(){
    const g=this.g=new T.Group(),piel=mat('#c98a62'),top=mat('#d3195a'),malla=mat('#2b57c9'),pelo=mat('#d9d5dc',.6),blanco=mat('#fbf7f2'),osc=mat('#2b1233');
    this.cad=new Tubo(12,malla,30);this.tor=new Tubo(16,top,30);this.cue=new Tubo(5,piel);
    this.pi=[new Tubo(15,malla),new Tubo(15,malla)];this.br=[new Tubo(15,piel),new Tubo(15,piel)];
    const tir=[0,1].map(()=>{const m=new T.Mesh(new T.SphereGeometry(.0475,18,14),top);m.castShadow=true;return m});this.tir=tir;
    g.add(this.cad.m,this.tor.m,this.cue.m,...this.pi.map(t=>t.m),...this.br.map(t=>t.m),...tir);
    // cabeza
    const c=this.cab=new T.Group(),bola=(r,m,p,s=[1,1,1])=>{const q=new T.Mesh(new T.SphereGeometry(r,24,18),m);q.position.set(...p);q.scale.set(...s);q.castShadow=true;c.add(q);return q};
    bola(.1,piel,[0,.115,.012],[.78,1.05,.88]);bola(.1,pelo,[0,.140,-.012],[.86,1.0,.93]);bola(.045,pelo,[0,.205,-.075]);
    const cara=bola(.1,piel,[0,.105,.026],[.70,.93,.84]);cara.castShadow=false;
    bola(.012,piel,[0,.10,.112],[.8,1.1,1]);for(const x of[-1,1]){bola(.0085,osc,[x*.029,.122,.103],[1,1.25,.5]);bola(.015,piel,[x*.077,.11,0],[.6,1.2,1])}
    const b=new T.Mesh(new T.TorusGeometry(.02,.0035,8,16,Math.PI*.8),top);b.position.set(0,.082,.099);b.rotation.set(-.15,0,Math.PI*1.1);c.add(b);g.add(c);
    // zapatillas y manos
    const zap=()=>{const q=new T.Group(),h=new T.SphereGeometry(1,24,18),P=h.attributes.position;
      for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const f=(z+1)/2;P.setXYZ(i,x*(.038+.008*f),Math.max(-.06,y*(.062-.028*f)-.018-.012*f),z*.122+.048)}
      h.computeVertexNormals();const a=new T.Mesh(h,blanco);a.castShadow=true;
      const s=new T.Mesh(new T.CylinderGeometry(1,1,.016,28),top);s.scale.set(.046,1,.122);s.position.set(0,-.066,.048);s.castShadow=true;q.add(a,s);g.add(q);return q};
    this.za=[zap(),zap()];
    const mano=()=>{const q=new T.Group(),a=new T.Mesh(new T.SphereGeometry(1,18,14),piel);a.scale.set(.034,.054,.019);a.position.y=.05;a.castShadow=true;
      const p=new T.Mesh(new T.SphereGeometry(1,12,10),piel);p.scale.set(.012,.032,.013);p.position.set(.03,.036,.008);p.rotation.z=-.5;q.add(a,p);q.a=a;g.add(q);return q};
    this.ma=[mano(),mano()];
  }
  // Coloca la figura. o: postura completa; e: ejercicio; devuelve articulaciones
  poner(o,e,inv){
    const q=a=>new T.Quaternion().setFromEuler(new T.Euler(a[0]*RAD,a[1]*RAD,a[2]*RAD,'YXZ')),m=inv?-1:1;
    const gi=a=>[a[0],a[1]*m,a[2]*m],qp=q(gi(o.pr)),qc=qp.clone().multiply(q(gi(o.sp)));
    const pel=V(o.p[0]*m,o.p[1],o.p[2]),up=V(),X=V(),Z=V();
    // columna: integra la orientación de pelvis a pecho
    const D=.0125,S=[];{let p=pel.clone();for(let s=0;s<=.5;s+=D){let t=Math.min(1,Math.max(0,(s-.02)/.30));t=t*t*(3-2*t);const r=qp.clone().slerp(qc,t);S.push([p.clone(),r]);p.addScaledVector(up.set(0,1,0).applyQuaternion(r),D)}}
    const col=s=>{if(s<=0)return[pel.clone().addScaledVector(V(0,1,0).applyQuaternion(qp),s),qp];const f=s/D,i=Math.min(S.length-2,f|0);return[S[i][0].clone().lerp(S[i+1][0],f-i),S[i][1]]};
    const capa=(tb,a,b,ex)=>{for(let i=0;i<tb.n;i++){const s=a+(b-a)*i/(tb.n-1),[c,r]=col(s);X.set(1,0,0).applyQuaternion(r);Z.set(0,0,1).applyQuaternion(r);
      const re=Math.exp(-(((s-.19)/.1)**2))*o.br[0];c.addScaledVector(Z,at(s,3)+re*.011);tb.anillo(i,c,X,Z,at(s,1)+ex+re*.008,at(s,2)+ex+re*.012)}tb.fin()};
    capa(this.cad,-.105,.17,0);capa(this.tor,.115,.455,.004);
    const [nb,nq]=col(.47),qh=nq.clone().multiply(q(gi(o.hd))),qn=nq.clone().slerp(qh,.5),nu=V(0,1,0).applyQuaternion(qn);
    X.set(1,0,0).applyQuaternion(qn);Z.set(0,0,1).applyQuaternion(qn);
    [[-.045,.085,.05],[-.02,.06,.046],[.01,.042,.042],[.05,.038,.039],[.09,.04,.04]].forEach((r,i)=>this.cue.anillo(i,nb.clone().addScaledVector(nu,r[0]),X,Z,r[1],r[2]));this.cue.fin();
    this.cab.position.copy(nb).addScaledVector(nu,.026);this.cab.quaternion.copy(qh);
    const J={pel,cab:this.cab.position.clone().addScaledVector(V(0,1,0).applyQuaternion(qh),.13),rod:[],tob:[],mano:[],cod:[]};
    const ik=(a,b,l1,l2,po)=>{const d=b.clone().sub(a);let r=d.length();const R=(l1+l2)*.9985;if(r>R){d.multiplyScalar(R/r);r=R}const u=d.clone().normalize(),h=Math.min(1,Math.max(-1,(l1*l1+r*r-l2*l2)/(2*l1*r))),n=po.clone().addScaledVector(u,-po.dot(u)).normalize();
      return[a.clone().addScaledVector(u,l1*h).addScaledVector(n,l1*Math.sqrt(1-h*h)),a.clone().add(d)]};
    for(const i of[0,1]){
      const k=(i==0)!=!!inv?'L':'R',sg=i?-1:1,g=n=>o[n+k]||o[n],vs=a=>V(a[0]*sg,a[1],a[2]);
      // pierna
      const ca=V(.085*sg,0,0).applyQuaternion(qp).add(pel),[ro,to]=ik(ca,vs(g('foot')),L.muslo,L.pierna,vs(g('knee')));
      this.miembro(this.pi[i],ca,ro,to,PIERNA);const f=g('fp');this.za[i].position.copy(to);this.za[i].quaternion.setFromEuler(new T.Euler(f[0]*RAD,f[1]*RAD*sg,0,'YXZ'));J.rod.push(ro);J.tob.push(to);
      // brazo
      const [hb,hq]=col(.405),ho=V(.153*sg,0,-.004).applyQuaternion(hq).add(hb);let co,mu;const h=o['hand'+k]||o.hand;
      if(h)[co,mu]=ik(ho,vs(h),L.brazo,L.ante,vs(g('elb')));
      else{const a=g('arm'),d1=vs(a).normalize(),d2=vs(a.slice(3)).normalize();if(e.chest){d1.applyQuaternion(qc);d2.applyQuaternion(qc)}co=ho.clone().addScaledVector(d1,L.brazo);mu=co.clone().addScaledVector(d2,L.ante)}
      this.tir[i].position.copy(ho).lerp(hb,.12);this.miembro(this.br[i],ho,co,mu,BRAZO);
      const M=this.ma[i],pr=e.prop,puno=pr.db||pr.copa||pr.bandaManos||pr.bandaPies,fd=mu.clone().sub(co).normalize();M.position.copy(mu);
      M.a.scale.set(puno?.032:.034,puno?.036:.054,puno?.03:.019);M.a.position.y=puno?.034:.05;
      let dir=fd,pal=V(-sg,0,0);if(h&&!puno){if(o.hf){dir=vs(o.hf);pal=V(0,0,1)}else if(h[1]<.06){dir=V(0,0,1);pal=V(0,-1,0)}else if(h[1]>.9){dir=V(0,-.75,.66);pal=V(0,-.66,-.75)}}
      const x=dir.clone().cross(pal).normalize(),z=x.clone().cross(dir).normalize();M.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,dir.clone().normalize(),z));
      J.cod.push(co);J.mano.push(mu.clone().addScaledVector(dir.clone().normalize(),puno?.036:.05));
    }
    J.grip=[0,1].map(i=>{const k=(i==0)!=!!inv?'L':'R',a=o['grip'+k]||o.grip;return V(a[0]*(i?-1:1),a[1],a[2]).normalize()});J.pecho=qc;return J;
  }
  miembro(tb,a,b,c,rad){
    const n=tb.n,r=.11,A=a.clone().lerp(b,1-2*r),C=b.clone().lerp(c,2*r),pt=u=>u<.5-r?a.clone().lerp(b,u*2):u>.5+r?b.clone().lerp(c,u*2-1):(t=>A.clone().multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(C,t*t))((u-.5+r)/(2*r));
    let X=null;for(let i=0;i<n;i++){const u=i/(n-1),p=pt(u),t=pt(Math.min(1,u+.02)).sub(pt(Math.max(0,u-.02))).normalize();
      if(!X)X=Math.abs(t.y)>.9?V(1,0,0):V(0,1,0);X.addScaledVector(t,-X.dot(t)).normalize();tb.anillo(i,p,X,t.clone().cross(X),rad[i],rad[i])}tb.fin();
  }
}

class Escena{
  constructor(){
    this.r=new T.WebGLRenderer({antialias:true,alpha:true});this.r.outputEncoding=T.sRGBEncoding;this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFSoftShadowMap;this.r.setClearColor(0,0);
    this.el=this.r.domElement;const s=this.s=new T.Scene();this.cam=new T.PerspectiveCamera(24,1,.1,30);
    s.add(new T.HemisphereLight(0xfff4e6,0x8a6a86,.85));const l=new T.DirectionalLight(0xffffff,.95);l.position.set(1.6,3.2,2.2);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.radius=5;l.shadow.bias=-.0006;l.shadow.normalBias=.012;Object.assign(l.shadow.camera,{left:-1.6,right:1.6,top:1.9,bottom:-1.3,near:.5,far:8});s.add(l);
    const l2=new T.DirectionalLight(0xffe2c0,.3);l2.position.set(-2,1.5,-1.5);s.add(l2);
    const su=new T.Mesh(new T.PlaneGeometry(9,9),new T.ShadowMaterial({opacity:.26}));su.rotation.x=-Math.PI/2;su.receiveShadow=true;s.add(su);
    this.fig=new Figura();s.add(this.fig.g);this.pg=new T.Group();s.add(this.pg);
    this.az=40;this.azT=40;this.t=0;this.vel=1;
    const caja=(w,h,d,m)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.castShadow=q.receiveShadow=true;return q};this.caja=caja;
    this.M={mad:mat('#a8683a'),met:mat('#2b1233',.4),mat:mat('#7a3f98'),bl:mat('#fbf7f2'),ban:mat('#13a89e',.5),par:mat('#fff6e2')};
  }
  ejercicio(id,{mal=false,inv=false}={}){
    const e=ROMI.EJ[id];this.e=e;this.inv=inv;this.mal=mal&&!!e.bad;this.k=e.f.map((f,i)=>this.mal?{...f,...e.bad.k[i]}:f);
    // iguala claves entre fotogramas para poder interpolar
    const ks=new Set(this.k.flatMap(Object.keys));this.k=this.k.map(f=>{const o={...f};for(const n of ks)if(!(n in o)){const b=n.replace(/[LR]$/,'');if(b in o)o[n]=o[b];else delete o[n]}return o});
    this.dur=this.k.reduce((a,f)=>a+f.t+(f.h||0),0);this.t=this.k[0].t; this.props();
    this.pts=[];for(const f of this.k){const J=this.fig.poner(f,e,inv);for(const p of[J.pel,J.cab,...J.rod,...J.tob,...J.mano,...J.cod])this.pts.push([p,.11])}
    const s=e.prop.silla;if(s)for(const x of[-.2,.2])for(const y of[0,.92])for(const z of[-.2,.2])this.pts.push([V(s[0]*(inv?-1:1)+x,y,s[1]+z),.02]);
    if(e.prop.pared)this.pts.push([V(0,1.7,e.prop.pared),.02]);
    this.azT=this.mal&&e.bad.az!=null?e.bad.az:e.az;
  }
  props(){
    const g=this.pg,M=this.M,p=this.e.prop,c=this.caja;for(const o of g.children)o.traverse(q=>q.geometry&&q.geometry.dispose());g.clear();this.din={};
    if(this.e.suelo){const z=this.k.flatMap(f=>[f.p[2],f.pr[0]<-45?-.75:f.pr[0]>45?.75:0,...[f.foot,f.footL,f.footR].filter(Boolean).map(a=>a[2])]),a=Math.min(...z)-.14,b=Math.max(...z)+.14,m=c(.72,.014,b-a,M.mat);m.position.set(0,-.004,(a+b)/2);m.castShadow=false;g.add(m)}
    if(p.silla){const q=new T.Group(),as=c(.42,.035,.40,M.mad);as.position.y=.435;q.add(as);for(const x of[-.18,.18]){const d=c(.035,.42,.035,M.mad);d.position.set(x,.21,.17);const t=c(.035,.92,.035,M.mad);t.position.set(x,.46,-.18);q.add(d,t)}for(const y of[.62,.75,.88]){const r=c(.36,.07,.02,M.mad);r.position.set(0,y,-.18);q.add(r)}{const s=this.inv?-1:1;q.position.set(p.silla[0]*s,0,p.silla[1]);q.rotation.y=p.silla[2]*RAD*s}g.add(q)}
    if(p.pared){const m=c(1.5,2,.05,M.par);m.position.set(0,1,p.pared+.025);m.castShadow=false;g.add(m)}
    if(p.bloques)for(const x of[-1,1]){const m=c(.13,.2,.09,M.bl);m.position.set(x*p.bloques[0],.1,p.bloques[1]);g.add(m)}
    if(p.entre){this.din.entre=c(.1,.15,.2,M.bl);g.add(this.din.entre)}
    const mk=()=>{const q=new T.Group(),b=new T.Mesh(new T.CylinderGeometry(.013,.013,.14,12),M.bl);q.add(b);for(const s of[-1,1]){const d=new T.Mesh(new T.CylinderGeometry(.043,.043,.05,6),M.met);d.position.y=s*.083;d.castShadow=true;q.add(d)}g.add(q);return q};
    if(p.db)this.din.db=[mk(),mk()];if(p.copa){this.din.copa=mk();this.din.copa.scale.setScalar(1.15)}
    if(p.bandaTob||p.bandaManos||p.bandaPies){this.din.ban=[0,1].map(()=>{const t=new Tubo(2,M.ban,10);g.add(t.m);return t})}
  }
  tira(t,a,b){const d=b.clone().sub(a).normalize(),x=Math.abs(d.y)>.9?V(1,0,0):V(0,1,0);x.addScaledVector(d,-x.dot(d)).normalize();const z=d.clone().cross(x);t.anillo(0,a,x,z,.011,.006);t.anillo(1,b,x,z,.011,.006);t.fin()}
  fase(t){t%=this.dur;for(let i=0;i<this.k.length;i++){const f=this.k[i],d=f.t+(f.h||0);if(t<d)return[i,Math.min(1,t/f.t)];t-=d}return[0,1]}
  cuadro(){
    const [i,u]=this.fase(this.t),b=this.k[i],a=this.k[(i+this.k.length-1)%this.k.length],w=u*u*(3-2*u),o={};
    for(const n in b)if(Array.isArray(b[n]))o[n]=b[n].map((v,j)=>a[n][j]+(v-a[n][j])*w);
    const J=this.fig.poner(o,this.e,this.inv),D=this.din,p=this.e.prop,Y=V(0,1,0);this.f=b;
    if(D.db)D.db.forEach((m,q)=>{m.position.copy(J.mano[q]);m.quaternion.setFromUnitVectors(Y,J.grip[q])});
    if(D.copa){D.copa.position.copy(J.mano[0]).lerp(J.mano[1],.5);D.copa.quaternion.copy(J.pecho)}
    if(D.entre){D.entre.position.copy(J.rod[0]).lerp(J.rod[1],.5);D.entre.rotation.x=.2}
    if(D.ban){if(p.bandaTob){const y=V(0,.05,.036),y2=V(0,.05,-.036);this.tira(D.ban[0],J.tob[0].clone().add(y),J.tob[1].clone().add(y));this.tira(D.ban[1],J.tob[0].clone().add(y2),J.tob[1].clone().add(y2))}
      else if(p.bandaManos){this.tira(D.ban[0],J.mano[0],J.mano[1]);D.ban[1].m.visible=false}
      else for(const q of[0,1])this.tira(D.ban[q],J.mano[q],J.tob[q].clone().add(V(0,.10,.075)))}
  }
  encuadre(az,asp){const el=9*RAD,a=az*RAD,R=V(Math.cos(a),0,-Math.sin(a)),F=V(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el)),U=F.clone().cross(R);let x0=9,x1=-9,y0=9,y1=-9,z1=-9;
    for(const[p,m]of this.pts){const x=p.dot(R),y=p.dot(U),z=p.dot(F);x0=Math.min(x0,x-m);x1=Math.max(x1,x+m);y0=Math.min(y0,y-m);y1=Math.max(y1,y+m);z1=Math.max(z1,z)}
    const t=Math.tan(12*RAD),d=Math.max((y1-y0)/2/t,(x1-x0)/2/t/asp)*1.06+z1;return{c:R.multiplyScalar((x0+x1)/2).addScaledVector(U,(y0+y1)/2),F,d}}
  pintar(w,h,az,mg=0){const q=this.encuadre(az,w/(h-mg)),c=this.cam;q.d*=h/(h-mg);c.aspect=w/h;c.updateProjectionMatrix();c.position.copy(q.c).addScaledVector(q.F,q.d);c.lookAt(q.c);this.r.render(this.s,c)}
  // vista viva dentro de un contenedor
  montar(caja,id,op={}){this.caj=caja;caja.prepend(this.el);this.ejercicio(id,op);if(op.az!=null)this.azT=op.az;this.az=this.azT;this.w=0;this.viva=true;this.ult=0;this.pausa=!!op.pausa}
  soltar(){this.viva=false;this.el.remove()}
  tick(ms){
    if(!this.viva||!this.caj.isConnected)return;const w=this.caj.clientWidth,h=this.caj.clientHeight;if(!w||!h)return;
    if(w!=this.w||h!=this.h){this.w=w;this.h=h;this.r.setPixelRatio(Math.min(2,devicePixelRatio||1));this.r.setSize(w,h,false)}
    const dt=Math.min(.05,(ms-(this.ult||ms))/1000);this.ult=ms;if(!this.pausa)this.t+=dt*this.vel;
    this.az+=(this.azT-this.az)*Math.min(1,dt*9);this.cuadro();this.pintar(w,h,this.az,Math.min(100,h*.3));
  }
  clave(){const n=this.e.foto||1;this.t=-.001+this.k[n].t;for(let i=0;i<n;i++)this.t+=this.k[i].t+(this.k[i].h||0)}
  // miniatura fija en la postura más representativa
  foto(id,w=220,h=220){const g=[this.e&&this.e.id,this.mal,this.inv,this.t,this.azT];this.ejercicio(id);this.clave();this.cuadro();this.r.setPixelRatio(1);this.r.setSize(w,h,false);this.pintar(w,h,this.azT);const u=this.el.toDataURL('image/png');
    this.w=0;if(g[0]){this.ejercicio(g[0],{mal:g[1],inv:g[2]});this.t=g[3];this.azT=g[4]}return u}
}
window.Escena=Escena;
}
