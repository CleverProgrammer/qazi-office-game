{
const $=i=>document.getElementById(i), T=window.THREE, PI=Math.PI;
const rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R;
try{ R=new T.WebGLRenderer({canvas:$('c'),powerPreference:'high-performance'}); }
catch(e){ $('load').textContent=T?'This browser has 3D graphics turned off, so the office cannot open here.':'The 3D library did not load. Check the connection and reload.'; $('start').hidden=true; }
if(R) boot();

function boot(){
R.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.5:1.75));
R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(), cam=new T.PerspectiveCamera(52,1,.12,70); S.background=new T.Color('#0c0a09');

/* ---------- light. Ceiling strips are worked out in the shader, each one kept inside its own room, so 20+ lamps stay cheap and never leak through a wall ---------- */
const BR=[-13,-4.5,-9,-2],MT=[-4.5,4,-9,-2],BO=[4,13,-9,-2],HA=[-14.8,13,-2,1.4],OP=[-13,6,-2,9],BU=[-13,6,1.4,9],CO=[6,13,1.4,9];
const FX=[]; const lamp=(x,y,z,b,c,day,night,fl=0)=>{const f={x,y,z,b,c:new T.Color(c),day,night,fl,k:1};FX.push(f);return f};
const WARM='#ffe2b4';
const strips=[[-10,-.3,OP,.05],[-5,-.3,OP,.5],[0,-.3,OP,.2],[5,-.3,HA,.05],[10,-.3,HA,.5],[-9.7,5.6,OP,.04],[-4.2,5.6,OP,.04],[3,5.6,OP,.04],[-10.8,-5.4,BR,.05],[-6.6,-5.4,BR,.05],[-2.2,-5.4,MT,.05],[1.6,-5.4,MT,.05],[8.5,-5.2,BO,.05],[9.5,5.2,CO,.5,1]].map(([x,z,b,n,fl])=>({x,z,f:lamp(x,2.95,z,b,WARM,1,n,fl)}));
lamp(5,2.95,-.3,BU,WARM,.8,.04);
lamp(-12,1.4,-5.3,BR,'#9fd0ff',.1,.8);lamp(-12.4,2.4,-.3,OP,'#ff5a3a',.03,.13);lamp(-.4,1.7,-8.3,MT,'#8fb8ff',.12,.6);lamp(9.6,1.3,-6.6,BO,'#ffcd94',.25,.8);
lamp(-9,1.9,8.3,OP,'#7f9dff',.12,.5);lamp(-2.5,1.9,8.3,OP,'#7f9dff',.12,.5);lamp(3.6,1.9,8.3,OP,'#7f9dff',.12,.5);lamp(-3.1,1.25,5.15,OP,'#ffb45e',.12,.95);lamp(-10.7,1.25,6.85,OP,'#ffb45e',.12,.9);lamp(4,1.25,5.15,OP,'#ffb45e',.12,.95);lamp(-8.8,1.2,4.9,OP,'#a8d4ff',.05,.3);lamp(2,1.2,7.1,OP,'#a8d4ff',.05,.32);lamp(4.75,1.85,-3.2,BO,'#ffc78f',.2,.95);lamp(-6.5,1.75,-4.7,BR,'#ffbe6b',.15,.75);lamp(-13.9,2.6,-.3,[-14.8,-12.9,-1.4,.9],'#fff1d6',1,1);
const NF=FX.length, uni={uP:{value:FX.map(f=>new T.Vector3(f.x,f.y,f.z))},uC:{value:FX.map(()=>new T.Color(0,0,0))},uB:{value:FX.map(f=>new T.Vector4(...f.b))}};
const patch=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW; uniform vec3 uP[${NF}]; uniform vec3 uC[${NF}]; uniform vec4 uB[${NF}];
float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 fxL(vec3 p,vec3 n){vec3 s=vec3(0.);for(int i=0;i<${NF};i++){vec4 b=uB[i];if(p.x<b.x||p.x>b.y||p.z<b.z||p.z>b.w)continue;vec3 L=uP[i]-p;float d=dot(L,L);s+=uC[i]*max(0.,(dot(n,L)*inversesqrt(d)+.28)/1.28)/(1.+d*.26);}return s;}`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{vec3 wn=inverseTransformDirection(normal,viewMatrix);float ao=mix(.55,1.,smoothstep(0.,.55,vW.y+step(.7,wn.y)))*mix(1.,.72,smoothstep(2.5,3.3,vW.y));
float g=.9+.2*ns(vW*vec3(2.3,2.3,2.3))*.6+.12*ns(vW*21.)*.6;
reflectedLight.indirectDiffuse=(reflectedLight.indirectDiffuse+fxL(vW,wn)*diffuseColor.rgb)*ao*g;}`)};return m};
const hemi=new T.HemisphereLight('#ffe9cc','#6a5442',.5), sun=new T.DirectionalLight('#ffe6c4',.9), torch=new T.SpotLight('#fff0c4',0,11,.56,.45,1.4);
sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.0005; sun.shadow.normalBias=.03; Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:24});
torch.castShadow=true; torch.shadow.mapSize.set(1024,1024); torch.shadow.bias=-.002; torch.shadow.camera.near=.3;
S.add(hemi,sun,sun.target,torch,torch.target);

/* ---------- materials: flat colours get baked into one mesh with vertex colours ---------- */
const cc={}; const C=c=>cc[c]??=Object.assign(patch(new T.MeshLambertMaterial({color:c})),{userData:{solid:1}});
const LM=(o)=>patch(new T.MeshLambertMaterial(o)), GL=(c,k=1,o={})=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),...o});
const vcM=LM({vertexColors:true}), vcP=LM({vertexColors:true,side:2});
const WALL='#c9bba2',WOOD='#3a281e',WOOD2='#6a4a33',DESK='#c2b092',METAL='#8d8a83',DARK='#26231f',FAB='#6b7378',CREAM='#ddd0b8',BLK='#1b1a19',PAPER='#eee8da';

/* ---------- shape helpers ---------- */
function smooth(g,deg=50){ g=g.index?g.toNonIndexed():g; const p=g.attributes.position,n=p.count,f=new Float32Array(n*3),map=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),cos=Math.cos(deg*PI/180),key=i=>Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);
  for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);b.sub(a);c.sub(a);b.cross(c);if(b.lengthSq()<1e-16)b.set(0,0,0);else b.normalize();for(let k=0;k<3;k++){f.set([b.x,b.y,b.z],(i+k)*3);const q=key(i+k);let l=map.get(q);if(!l)map.set(q,l=[]);l.push(i+k)}}
  const N=new Float32Array(n*3);for(const l of map.values())for(const i of l){let x=0,y=0,z=0;for(const j of l){const d=f[i*3]*f[j*3]+f[i*3+1]*f[j*3+1]+f[i*3+2]*f[j*3+2];if(d>cos){x+=f[j*3];y+=f[j*3+1];z+=f[j*3+2]}}const L=Math.hypot(x,y,z)||1;N[i*3]=x/L;N[i*3+1]=y/L;N[i*3+2]=z/L}
  g.setAttribute('normal',new T.BufferAttribute(N,3)); return g; }
function puff(w,h,d,r=.08){ r=Math.min(r,h/2-.001,w/2-.01,d/2-.01); const s=new T.Shape(),W=w/2-r,D=d/2-r,q=Math.max(.01,Math.min(r*1.4,W,D));
  s.moveTo(-W+q,-D);s.lineTo(W-q,-D);s.quadraticCurveTo(W,-D,W,-D+q);s.lineTo(W,D-q);s.quadraticCurveTo(W,D,W-q,D);s.lineTo(-W+q,D);s.quadraticCurveTo(-W,D,-W,D-q);s.lineTo(-W,-D+q);s.quadraticCurveTo(-W,-D,-W+q,-D);
  const g=new T.ExtrudeGeometry(s,{depth:h-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:3}); g.translate(0,0,r); g.rotateX(-PI/2); return smooth(g); }
const mat=m=>typeof m==='string'?C(m):m;
const mesh=(g,m,x=0,y=0,z=0,p=S)=>{const o=new T.Mesh(g,mat(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const B1=new T.BoxGeometry(1,1,1), bx=(m,x,y,z,w,h,d,p)=>{const o=mesh(B1,m,x,y+h/2,z,p);o.scale.set(w,h,d);return o}; // base at y
const SG=new T.SphereGeometry(1,22,15),SM=new T.SphereGeometry(1,14,10),SS=new T.SphereGeometry(1,8,6), ball=(m,x,y,z,sx,sy=sx,sz=sx,p=S)=>{const q=Math.max(sx,sy,sz),o=mesh(q<.07?SS:q<.2?SM:SG,m,x,y,z,p);o.scale.set(sx,sy,sz);return o};
const cap=(m,r,l,x,y,z,p=S)=>mesh(new T.CapsuleGeometry(r,l,r<.05?3:5,r<.05?8:12),m,x,y,z,p);
const tor=(m,r,t,x,y,z,p=S,arc=PI*2)=>mesh(new T.TorusGeometry(r,t,8,24,arc),m,x,y,z,p);
const cyl=(m,a,b,h,x,y,z,p=S,n=20)=>mesh(new T.CylinderGeometry(a,b,h,n),m,x,y+h/2,z,p); // base at y
const grp=(x,y,z,ry=0,p=S)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g};
const lathe=(pts,m,p,x=0,y=0,z=0)=>mesh(new T.LatheGeometry(new T.SplineCurve(pts.map(a=>new T.Vector2(...a))).getPoints(26),28),m,x,y,z,p);
const O3=new T.Object3D();
function tex(w,h,fn,rx){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rx){t.wrapS=t.wrapT=T.RepeatWrapping}return t}
const plane=(m,x,y,z,w,h,ry=0,p=S)=>{const o=mesh(new T.PlaneGeometry(w,h),m,x,y,z,p);o.rotation.y=ry;o.castShadow=false;return o};
// merge every flat-colour mesh in a list into one
function merge(list,inv,m){ let nv=0,ni=0;for(const o of list){const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),K=new Float32Array(nv*3),I=new Uint32Array(ni),v=new T.Vector3(),M4=new T.Matrix4(),N3=new T.Matrix3();let a=0,b=0;
  for(const o of list){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,c=o.material.color;M4.multiplyMatrices(inv,o.matrixWorld);N3.getNormalMatrix(M4);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M4).toArray(P,(a+i)*3);v.fromBufferAttribute(n,i).applyMatrix3(N3).normalize().toArray(N,(a+i)*3);K[(a+i)*3]=c.r;K[(a+i)*3+1]=c.g;K[(a+i)*3+2]=c.b}
    if(g.index)for(let i=0;i<g.index.count;i++)I[b++]=g.index.getX(i)+a;else for(let i=0;i<p.count;i++)I[b++]=a+i;a+=p.count}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(K,3));g.setIndex(new T.BufferAttribute(I,1));const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o }
const solidM=o=>o.isMesh&&o.material.userData.solid&&!o.userData.keep;
function bakeAll(root,m=vcM){root.updateWorldMatrix(true,true);const l=[];root.traverse(o=>{if(solidM(o))l.push(o)});if(!l.length)return;const r=merge(l,root.matrixWorld.clone().invert(),m);l.forEach(o=>o.removeFromParent());root.add(r);return r}
function bakeTree(root,m=vcP){root.updateWorldMatrix(true,true);const go=g=>{const l=g.children.filter(solidM);[...g.children].forEach(c=>{if(c.isGroup)go(c)});if(l.length){const r=merge(l,g.matrixWorld.clone().invert(),m);l.forEach(o=>o.removeFromParent());g.add(r);g.userData.skin=r}};go(root)}

/* ---------- colliders, sight blockers, things you can use ---------- */
const cols=[],see=[]; // see = boxes the guard cannot look through
const box=(x,z,w,d,y1,o={})=>{const c={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:0,y1,...o};cols.push(c);if(y1>1.6&&!o.glass&&!c.y0)see.push(c);return c};
const round=(x,z,r,y1,o={})=>{const c={x,z,r,y0:0,y1,...o};cols.push(c);return c};
const hits=(c,x,z,r)=>c.r?Math.hypot(x-c.x,z-c.z)<c.r+r:x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r;
const uses=[]; const use=(x,z,r,label,fn)=>{const u={x,z,r,label,fn};uses.push(u);return u};
// distance along a flat ray to the first blocker
function ray(x,z,dx,dz,max,list=see){let m=max;for(const k of list){let a=0,b=m;if(Math.abs(dx)<1e-6){if(x<k.x0||x>k.x1)continue}else{let p=(k.x0-x)/dx,q=(k.x1-x)/dx;if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q)}if(Math.abs(dz)<1e-6){if(z<k.z0||z>k.z1)continue}else{let p=(k.z0-z)/dz,q=(k.z1-z)/dz;if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q)}if(a<b&&a<m)m=a}return m}
const los=(x,z,u,v)=>{const dx=u-x,dz=v-z,d=Math.hypot(dx,dz)||1;return ray(x,z,dx/d,dz/d,d)>=d-.02};
const wob=[], shaky=g=>{const s={g,y:0,v:0};wob.push(s);return s};

/* ---------- the building ---------- */
const St=grp(0,0,0), CH=3.3;
const carpet=LM({map:tex(512,512,(x,w)=>{x.fillStyle='#4a4038';x.fillRect(0,0,w,w);for(let i=0;i<2600;i++){x.fillStyle=['#3f362f','#564b41','#352d27','#5e5246'][i%4];x.fillRect(rnd(0,w),rnd(0,w),rnd(4,22),rnd(2,4))}x.strokeStyle='#332b25';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,w);x.moveTo(0,i*128);x.lineTo(w,i*128);x.stroke()}},1)});
const lino=LM({map:tex(256,256,(x,w)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#a59a86':'#8b8270';x.fillRect(i*64,j*64,64,64)}for(let i=0;i<500;i++){x.fillStyle=i%2?'#7d745f55':'#c0b59f55';x.fillRect(rnd(0,w),rnd(0,w),3,3)}},1)});
const tile=LM({map:tex(256,256,(x,w)=>{x.fillStyle='#b5aa97';x.fillRect(0,0,w,w);for(let i=0;i<900;i++){x.fillStyle=i%2?'#9d927f':'#c4baa7';x.fillRect(rnd(0,w),rnd(0,w),2,2)}x.strokeStyle='#7d7363';x.lineWidth=5;x.strokeRect(0,0,w,w)},1)});
const slab=(m,x0,x1,z0,z1,y,s,up=1)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(x1-x0)/s,u.getY(i)*(z1-z0)/s);const o=mesh(g,m,(x0+x1)/2,y,(z0+z1)/2);o.rotation.x=-PI/2*up;o.castShadow=false;return o};
slab(carpet,-14.8,13,-2,9,0,2.4);slab(carpet,-4.5,13,-9,-2,0,2.4);slab(lino,-13,-4.5,-9,-2,0,2.4);
slab(tile,-14.8,13,-9,9,CH,1.2,-1);
function run(ax,f,a,b,holes=[]){ // ax 'x' = wall runs along x at z=f
  const put=(p,q,y0,h,t,m)=>ax==='x'?bx(m,(p+q)/2,y0,f,q-p,h,t,St):bx(m,f,y0,(p+q)/2,t,h,q-p,St), col=(p,q,o)=>ax==='x'?box((p+q)/2,f,q-p,.24,CH,o):box(f,(p+q)/2,.24,q-p,CH,o);
  const full=(p,q)=>{if(q-p<.02)return;put(p,q,0,CH,.24,WALL);put(p,q,0,.13,.29,WOOD);col(p,q)};let c=a;
  for(const[p,q,t]of holes){full(c,p);c=q;if(t==='glass'){put(p,q,0,.4,.24,WALL);put(p,q,0,.13,.29,WOOD);put(p,q,2.55,CH-2.55,.24,WALL);put(p,q,.4,.06,.3,BLK);put(p,q,2.5,.06,.3,BLK);const n=Math.round((q-p)/1.4);for(let i=0;i<=n;i++){const e=clamp(p+(q-p)*i/n,p+.03,q-.03);put(e-.03,e+.03,.4,2.15,.12,BLK)}
      const g=ax==='x'?bx(glassM,(p+q)/2,.4,f,q-p,2.1,.03):bx(glassM,f,.4,(p+q)/2,.03,2.1,q-p);g.castShadow=g.receiveShadow=false;col(p,q,{glass:1})}
    else{put(p,q,2.3,CH-2.3,.24,WALL);for(const e of[p,q])put(e-.05,e+.05,0,2.36,.32,WOOD);put(p,q,2.3,.09,.32,WOOD);col(p,q,{y0:2.3})}}
  full(c,b) }
const glassM=new T.MeshBasicMaterial({color:'#b9c9c4',transparent:true,opacity:.1,depthWrite:false});
run('x',-9,-13,13);run('x',9,-13,13);run('z',13,-9,9);run('z',-13,-9,9,[[-1.15,.55]]);
run('x',-2,-13,13,[[-9.3,-7.7],[2.2,3.7],[4.5,8.7,'glass'],[9.2,10.8]]);
run('z',-4.5,-9,-2,[[-7.7,-6.1]]);run('z',4,-9,-2,[[-7.7,-6.1]]);
run('x',1.4,6,13,[[10.5,12]]);run('z',6,1.4,9,[[6.2,7.8]]);

/* strip lights */
const stripM=strips.map(s=>{const m=GL('#fff3da',1);const hall=Math.abs(s.z+.3)<.1,w=hall?1.9:1.7,d=hall?.26:.5,y=hall?2.93:CH-.07;bx(BLK,s.x,y,s.z,w+.1,.08,d+.08,St);const o=bx(m,s.x,y-.015,s.z,w,.06,d);o.castShadow=o.receiveShadow=false;return m});
/* hall: slatted ceiling, slatted walls, rough stone panels, planters */
for(let x=-12.8;x<13;x+=.27)bx(WOOD,x,3.04,-.3,.09,.2,3.3,St);
for(const x of[-12.9,-6.9,5.9,12.9])bx(WALL,x,2.98,-.3,.5,.32,3.4,St);
const slats=(x0,x1,z,h=CH-.02)=>{bx(DARK,(x0+x1)/2,0,z,x1-x0,h,.03,St);for(let x=x0+.06;x<x1;x+=.19)bx(WOOD2,x,0,z+.05,.085,h,.09,St)};
slats(-7.4,-4.6,-1.86);slats(1.75,2.12,-1.86,2.98);{ // free-standing slat screens between hall and cubicles
  for(const[a,b]of[[-12.88,-10.6],[-6.9,-5.3]]){bx(WOOD,(a+b)/2,0,1.4,b-a,.1,.16,St);bx(WOOD,(a+b)/2,2.95,1.4,b-a,.12,.16,St);for(let x=a+.05;x<b;x+=.2)bx(WOOD2,x,.1,1.4,.07,2.9,.13,St);box((a+b)/2,1.4,b-a,.16,CH)} }
bx(WALL,-7.1,0,1.4,.5,CH,.5,St);bx(WOOD,-7.1,0,1.4,.56,.13,.56,St);box(-7.1,1.4,.5,.5,CH);
function stone(x,y,z,w,h,ry=0){const nx=Math.round(w*2.6),ny=Math.round(h*2.6),g=new T.PlaneGeometry(w,h,nx,ny),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=i%(nx+1),b=i/(nx+1)|0,e=!a||a===nx||!b||b===ny;p.setZ(i,e?.02:rnd(.03,.27));if(!e){p.setX(i,p.getX(i)+rnd(-.12,.12));p.setY(i,p.getY(i)+rnd(-.12,.12))}}const f=g.toNonIndexed();f.computeVertexNormals();const q=grp(x,y,z,ry,St);mesh(f,'#57493d',0,0,0,q);for(const s of[-1,1]){bx(BLK,s*(w/2+.03),-h/2-.06,.05,.06,h+.12,.12,q);bx(BLK,0,s*h/2-.03,.05,w,.06,.12,q)}}
stone(-11.35,1.62,-1.87,2.5,1.5);stone(-1.35,1.62,-1.87,5,1.6);
const leafG=(()=>{const s=new T.Shape();s.moveTo(-.055,0);s.quadraticCurveTo(-.12,.45,0,1);s.quadraticCurveTo(.12,.45,.055,0);const g=new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:6});return smooth(g,30)})();
function planter(x,z,k=1,h=.75){const g=grp(x,0,z,0,St);const p=mesh(new T.CylinderGeometry(.4*k,.3*k,h,4),CREAM,0,h/2,0,g);p.rotation.y=PI/4;p.geometry=smooth(p.geometry,20);bx('#2d221b',0,h-.02,0,.5*k,.03,.5*k,g);for(let i=0;i<11;i++){const a=i*2.4,r=.03+.13*k*Math.sqrt(i/11),l=mesh(leafG,i%3?'#2f6b34':'#4c8a3d',Math.cos(a)*r,h,Math.sin(a)*r,g);l.scale.set(1.25*k,rnd(.55,1.05)*k,1.5);l.rotation.set(Math.sin(a)*.22,a,-Math.cos(a)*.22)}round(x,z,.32*k,h+.2)}
planter(-9.75,-1.5);planter(-7.55,-1.5);planter(1.62,-1.5,.95);planter(4.15,-1.5,.9);planter(9,-1.5,.9);planter(12.5,-1.5);planter(5.5,8.4,1.1);planter(-12.4,8.4,1.1);planter(-5,-2.6,.9);planter(12.4,-8.4,1.1);planter(4.6,-8.4,1);

const shadeM=GL('#ffc277',1); // every lampshade, dims by day
function floorLamp(x,z){const g=grp(x,0,z,0,St);cyl(BLK,.17,.2,.04,0,0,0,g);cyl(BLK,.015,.015,1.55,0,.03,0,g,8);const s=mesh(new T.CylinderGeometry(.13,.24,.3,20,1,true),shadeM,x,1.7,z);s.castShadow=false;round(x,z,.15,1.8)}
function deskLamp(x,z,ry){const g=grp(x,.755,z,ry,St);cyl(BLK,.075,.085,.025,0,0,0,g,14);const a=cap(BLK,.011,.24,0,.15,-.04,g);a.rotation.x=-.3;const b=cap(BLK,.011,.2,0,.33,.02,g);b.rotation.x=1.05;const h=mesh(new T.CylinderGeometry(.035,.1,.12,16,1,true),shadeM,0,.36,.15,g);h.rotation.x=-.35;h.castShadow=false}

/* pictures and signs */
const SANS='"Barlow Condensed","Arial Narrow",sans-serif';
const sign=(w,h,fn,k=200)=>LM({map:tex(w*k|0,h*k|0,(x,W,H)=>{x.textAlign='center';x.textBaseline='middle';fn(x,W,H)})});
const frame=(x,y,z,w,h,ry,m,c=BLK)=>{const g=grp(x,y,z,ry,St);bx(c,0,-h/2-.05,0,w+.1,h+.1,.05,g);plane(m,0,0,.03,w,h,0,g)};
const words=(x,W,l)=>l.forEach(([t,y,s,c])=>{x.fillStyle=c;x.font=`700 ${s}px ${SANS}`;x.fillText(t,W/2,y)});
const poster=(bg,a,b,art)=>sign(.9,1.2,(x,W,H)=>{x.fillStyle='#14110f';x.fillRect(0,0,W,H);x.fillStyle=bg;x.fillRect(14,14,W-28,H*.6);art(x,W,H*.6);words(x,W,[[a,H*.76,34,'#e8dcc3'],[b,H*.88,17,'#b5a88f']])});
frame(3.95-.1,1.75,-4.4,.9,1.2,-PI/2,poster('#5b7284','SYNERGY','Ask Greg what it means.',(x,W,H)=>{x.strokeStyle='#e8dcc3';x.lineWidth=9;for(const d of[-24,24]){x.beginPath();x.arc(W/2+d,H*.54,34,0,7);x.stroke()}}));
frame(8.1,1.8,1.25,.9,1.2,PI,poster('#8a6a3a','TEAMWORK','Someone else will do it.',(x,W,H)=>{x.fillStyle='#e8dcc3';for(let i=0;i<5;i++){x.beginPath();x.arc(34+i*28,H*.62,i===4?14:9,0,7);x.fill()}}));
frame(-4.65,1.75,-3.6,.9,1.2,-PI/2,poster('#46604a','HANG ON','It is only Tuesday.',(x,W,H)=>{x.fillStyle='#e8dcc3';x.fillRect(W/2-3,20,6,H*.4);x.beginPath();x.arc(W/2,H*.66,24,0,7);x.fill()}));
frame(-12.85,1.8,4.8,1.5,.8,PI/2,sign(1.5,.8,(x,W,H)=>{x.fillStyle='#e6dcc4';x.fillRect(0,0,W,H);words(x,W,[['0',H*.36,88,'#b8281c'],['DAYS SINCE THE LAST MEETING',H*.8,25,'#1b1815']])}));
frame(11.6,2.05,-1.85,1,.3,0,sign(1,.3,(x,W,H)=>{x.fillStyle='#2b2520';x.fillRect(0,0,W,H);words(x,W,[["BOSS'S OFFICE",H*.38,27,'#e6cf8f'],['Knock first',H*.76,17,'#cdbf9f']])}),'#8d6b2c');
const exitM=new T.MeshBasicMaterial({map:tex(256,96,(x,W,H)=>{x.fillStyle='#2a0906';x.fillRect(0,0,W,H);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ff5a3c';x.font=`700 74px ${SANS}`;x.fillText('EXIT',W/2,H/2+4)})});
bx(BLK,-12.82,2.58,-.3,.08,.32,.78,St);plane(exitM,-12.77,2.74,-.3,.7,.26,PI/2);

/* elevator: a real little cabin behind sliding doors */
{ const g=St;bx(METAL,-14.7,0,-.3,.1,CH,2.2,g);bx(METAL,-13.85,0,-1.35,1.7,CH,.1,g);bx(METAL,-13.85,0,.75,1.7,CH,.1,g);bx('#4d4842',-13.85,.0,-.3,1.7,.03,2,g);bx(METAL,-13.85,2.7,-.3,1.7,.1,2,g);const l=bx(GL('#fff1d2',1),-13.85,2.66,-.3,.8,.05,.8);l.castShadow=false;bx(DARK,-13.9,1,-1.27,1.4,.07,.08,g);
  bx(BLK,-12.86,1.15,.95,.04,.34,.16,g);const b=mesh(new T.SphereGeometry(.035,10,8),GL('#ffb347',1.2),-12.83,1.36,.95);b.castShadow=false }
const doors=[-1,1].map(s=>{const g=grp(-12.97,0,-.3+s*.425);bx('#a19c92',0,0,0,.08,2.3,.84,g);bx('#6f6b64',.045,0,-s*.41,.01,2.3,.012,g);bakeAll(g);return{g,s}});let dOpen=0,dWant=0;
cols.push({x0:-13.2,x1:-12.9,z0:-1.2,z1:.6,y0:0,y1:3.3});see.push(cols.at(-1));

/* clock at the end of the hall, real time */
const clock=grp(12.84,2.05,-.3,-PI/2);{const c=cyl(BLK,.5,.5,.07,0,-.035,0,clock,36);c.rotation.x=PI/2;c.position.set(0,0,.03);const f=cyl('#d8ccb2',.43,.43,.02,0,0,0,clock,36);f.rotation.x=PI/2;f.position.set(0,0,.07);for(let i=0;i<12;i++){const a=i*PI/6,m=bx(BLK,Math.sin(a)*.36,Math.cos(a)*.36,.085,.025,.07,.01,clock);m.position.y=Math.cos(a)*.36;m.rotation.z=-a}}
const hand=(l,r,z)=>{const g=grp(0,0,z,0,clock);bx(BLK,0,-.04,0,r,l,.012,g);return g},hH=hand(.24,.035,.1),hM=hand(.36,.024,.112);bakeTree(clock);

/* ---------- furniture ---------- */
function chair(x,z,ry,c='#2c2f33',wheels=true){const g=grp(x,0,z,ry,St);mesh(puff(.52,.1,.5,.045),c,0,.33,0,g);const b=mesh(puff(.48,.09,.56,.04),c,0,.86,-.27,g);b.rotation.x=PI/2-.1;b.position.set(0,.78,-.3);bx(DARK,0,.42,-.29,.07,.25,.04,g);
  if(wheels){cyl(DARK,.03,.03,.26,0,.08,0,g,8);for(let i=0;i<5;i++){const a=i*PI*.4,l=bx(DARK,Math.sin(a)*.13,.06,Math.cos(a)*.13,.045,.035,.27,g);l.rotation.y=a;ball(BLK,Math.sin(a)*.25,.035,Math.cos(a)*.25,.035,.035,.035,g)}for(const s of[-1,1]){bx(DARK,s*.28,.55,-.02,.05,.035,.26,g);bx(DARK,s*.28,.36,-.02,.03,.2,.03,g)}}
  else for(const a of[-1,1])for(const b of[-1,1])bx(METAL,a*.21,0,b*.2,.03,.34,.03,g);round(x,z,.26,.44)}
const scrT=[0,1,2].map(k=>tex(256,160,(x,W,H)=>{x.fillStyle=['#e8eef0','#1c2733','#dfe6d8'][k];x.fillRect(0,0,W,H);if(k===1){x.font='600 13px monospace';for(let i=0;i<10;i++){x.fillStyle=['#7fd08a','#d6b45f','#88a9d8'][i%3];x.fillRect(12+(i%4)*12,12+i*14,rnd(50,170),6)}}else{x.fillStyle=k?'#4c6b45':'#3f6b8f';x.fillRect(0,0,W,20);for(let r=0;r<8;r++)for(let c=0;c<6;c++){x.strokeStyle='#a5b0b4';x.strokeRect(c*43,20+r*18,43,18);if(Math.random()<.6){x.fillStyle=Math.random()<.12?'#b8281c':'#68757a';x.fillRect(c*43+5,26+r*18,rnd(12,32),5)}}}})), scrM=scrT.map(t=>new T.MeshBasicMaterial({map:t}));
let sc=0;function monitor(x,y,z,ry,p=St){const g=grp(x,y,z,ry,p);bx(BLK,0,0,0,.24,.02,.17,g);bx(BLK,0,.02,-.02,.05,.14,.04,g);bx(BLK,0,.13,0,.62,.4,.045,g);plane(scrM[sc++%3],0,.33,.025,.57,.35,0,g)}
function deskStuff(x,z,s){ // s=1: person sits on the -z side and looks towards +z
  const g=grp(x,.75,z,s>0?PI:0,St);monitor(0,0,-.2,0,g);bx('#3a3a38',0,0,.13,.42,.022,.14,g);bx('#54524d',0,.022,.13,.39,.008,.11,g);ball('#3a3a38',.3,.012,.14,.035,.018,.05,g);
  if(Math.random()<.8){const a=rnd(-.72,-.45);for(let i=0;i<4;i++){const p=bx(PAPER,a,i*.006,.02,.21,.005,.29,g);p.rotation.y=rnd(-.2,.2)}}if(Math.random()<.7){cyl(['#a33a2c','#3f6b8f','#d8ccb2'][Math.random()*3|0],.045,.04,.1,rnd(.44,.7),0,rnd(-.1,.1),g,12)}
  for(let i=0;i<3;i++)if(Math.random()<.7)bx(['#e9d469','#e8a0a0','#a9c98a'][i],-.5+i*.14+rnd(-.03,.03),.3+rnd(0,.12),-.408,.09,.09,.005,g) }
const PODS=[-9.7,-4.2,3],SP=[]; // SP = everywhere a coworker can go
const spot=(x,z,ry,p,sx,sz,y=-.17)=>{const s={x,z,ry,p,sx,sz,y};SP.push(s);return s};
for(const cx of PODS){ bx(FAB,cx,0,6,3.6,1.28,.07,St);bx(BLK,cx,1.28,6,3.6,.035,.09,St);bx(FAB,cx,0,6,.07,1.28,2,St);bx(BLK,cx,1.28,6,.09,.035,2,St);box(cx,6,3.6,.1,1.31);box(cx,6,.1,2,1.31);for(const s of[-1,1]){bx(FAB,cx+s*1.78,0,6,.06,1.28,1.2,St);box(cx+s*1.78,6,.08,1.2,1.31)}
  for(const s of[1,-1])for(const k of[-1,1]){const x=cx+k*.88,z=6-s*.46;bx(DESK,x,.71,z,1.68,.045,.82,St);bx(METAL,x-.78,0,z-s*.3,.05,.71,.05,St);bx(METAL,x+.78,0,z-s*.3,.05,.71,.05,St);bx('#7d7a72',x+k*.55,.02,z-s*.02,.42,.6,.6,St);for(let i=0;i<3;i++)bx(BLK,x+k*.55,.18+i*.19,z-s*.325,.14,.02,.02,St);box(x,z,1.68,.82,.76);deskStuff(x,z,s);const cz=6-s*1.42;chair(x,cz,s>0?0:PI);const o=spot(x,cz-s*.82,s>0?0:PI,'type',x,cz);use(x,cz-s*.35,.95,'Pretend to work',()=>sitAt(o))} }
deskLamp(-2.75,5.68,PI);deskLamp(-11.1,6.32,0);deskLamp(4.5,5.68,PI);
{ const g=grp(1.55,.755,6.4,.35,St),sk='#e9dcc8',co='#d9897c';ball(co,0,.05,0,.09,.06,.08,g);ball(sk,0,.14,0,.115,.105,.105,g);for(const s of[-1,1]){ball(sk,s*.05,.035,.07,.042,.036,.042,g);ball(co,s*.09,.03,-.005,.038,.034,.042,g);ball(BLK,s*.047,.145,.092,.026,.03,.014,g);ball('#fff',s*.047-.006,.157,.104,.009,.01,.005,g);ball(co,s*.078,.108,.076,.016,.012,.008,g)} } // Poppy, as a desk toy
{ const g=grp(-3.75,.755,5.35,.5,St);bx('#b8281c',0,.03,0,.05,.035,.2,g);bx(BLK,0,0,0,.055,.02,.21,g) } // the red stapler
for(const[x,z]of[[-7,5.4],[1,7.9]]){cyl('#4a4742',.17,.13,.36,x,0,z,St,14);round(x,z,.17,.36)}
function cabinet(x,z,ry,n=4,w=.5){const g=grp(x,0,z,ry,St),h=n*.34;bx('#8a8577',0,0,0,w,h,.55,g);for(let i=0;i<n;i++){bx('#9b9687',0,.03+i*.34,.28,w-.05,.29,.02,g);bx(BLK,0,.2+i*.34,.3,.14,.025,.03,g)}const s=Math.abs(Math.sin(ry))>.5;box(x,z,s?.55:w,s?w:.55,h)}
cabinet(-12.6,2.4,PI/2);cabinet(-12.6,2.95,PI/2);cabinet(-12.6,3.5,PI/2,3);cabinet(5.6,3.4,-PI/2);cabinet(5.6,3.95,-PI/2);
/* windows with blinds on the far wall */
const city=(n,mo)=>tex(512,300,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,n?'#0b1124':'#a9b2b0');g.addColorStop(1,n?'#26304f':'#d9cbab');x.fillStyle=g;x.fillRect(0,0,W,H);if(mo){x.fillStyle='#e9e2c6';x.beginPath();x.arc(410,60,24,0,7);x.fill()}for(const[l,c]of n?[[0,'#1a2240'],[1,'#10162b']]:[[0,'#9c9a8d'],[1,'#7d7a6e']])for(let i=0;i<9;i++){const w=rnd(40,72),h=rnd(70,l?150:220),a=i*62-20+l*20;x.fillStyle=c;x.fillRect(a,H-h,w,h);for(let u=a+6;u<a+w-8;u+=11)for(let v=H-h+8;v<H-6;v+=14)if(Math.random()<(n?.3:.7)){x.fillStyle=n?(Math.random()<.8?'#e8c46a':'#8fb0dc'):'#b9b6a6';x.fillRect(u,v,6,8)}}});
const cityD=city(0),cityN=city(1),cityM=city(1,1),winM=new T.MeshBasicMaterial({map:cityD}),winX=new T.MeshBasicMaterial({map:cityD});
for(const x of[-9,-2.5,3.2]){plane(x>-4&&x<0?winX:winM,x,1.75,8.86,3.6,1.7,PI);bx(BLK,x,.84,8.86,3.75,.07,.12,St);bx(BLK,x,2.6,8.84,3.75,.1,.16,St);for(let i=-1;i<=2;i++)bx(BLK,x-.6+i*1.2-(0),.85,8.85,.05,1.8,.06,St);for(let i=0;i<13;i++){const b=bx('#c8bca2',x,2.55-i*.062,8.8,3.55,.012,.07,St);b.rotation.x=.5}}

/* break room */
{ bx('#8c8475',-9.9,.08,-8.55,5,.82,.62,St);bx(BLK,-9.9,0,-8.6,5,.08,.5,St);bx('#d5cab3',-9.9,.9,-8.52,5.06,.05,.7,St);for(let i=0;i<8;i++){bx('#9b9384',-12.1+i*.62,.13,-8.235,.57,.72,.015,St);bx(BLK,-11.92+i*.62,.7,-8.21,.03,.12,.03,St)}box(-9.9,-8.52,5.06,.7,.95);
  bx('#8c8475',-9.9,1.95,-8.7,5,.75,.4,St);for(let i=0;i<8;i++)bx('#9b9384',-12.1+i*.62,1.98,-8.49,.57,.69,.015,St);
  const g=grp(-11.4,.95,-8.55,0,St);bx(BLK,0,0,0,.36,.05,.36,g);bx(BLK,0,.05,-.13,.36,.45,.12,g);bx(BLK,0,.38,.02,.36,.14,.32,g);bx('#a33a2c',.1,.44,.19,.05,.03,.02,g);cyl('#5a3a24',.08,.07,.15,0,.06,.05,g,14);
  const m=grp(-9.2,.95,-8.55,0,St);bx('#3a3936',0,0,0,.55,.32,.4,m);bx(BLK,-.07,.05,.205,.36,.22,.01,m);plane(GL('#5fe08a',.9),.2,.24,.21,.09,.035,0,m);bx(METAL,-10.3,.945,-8.5,.5,.012,.4,St);cyl(METAL,.018,.018,.28,-10.3,.95,-8.7,St,8);bx(METAL,-10.3,1.22,-8.62,.03,.025,.18,St);
  bx('#b7b2a6',-6.6,.05,-8.5,.92,1.95,.75,St);bx(BLK,-6.6,1.32,-8.115,.92,.02,.02,St);bx(BLK,-6.95,1.42,-8.1,.04,.4,.05,St);bx(BLK,-6.95,.7,-8.1,.04,.5,.05,St);bx('#e9d469',-6.45,1.6,-8.12,.12,.12,.01,St);bx(PAPER,-6.5,1.05,-8.12,.2,.26,.01,St);box(-6.6,-8.5,.92,.75,2); }
for(const[x,z]of[[-10,-5.1],[-6.5,-4.7]]){cyl(DARK,.3,.34,.04,x,0,z,St);cyl(METAL,.04,.04,.68,x,.03,z,St,10);cyl(DESK,.58,.58,.045,x,.71,z,St,28);round(x,z,.55,.76);for(const s of[-1,1]){chair(x+s*.95,z,-s*PI/2,'#8a4a2c',false);const o=spot(x+s*.95,z+.75,-s*PI/2,s>0?'idle':'think',x+s*.95,z);use(x+s*1.05,z,.9,'Sit down',()=>sitAt(o))}}
{cyl(BLK,.01,.01,1.3,-6.5,1.98,-4.7,St,6);const s=mesh(new T.CylinderGeometry(.06,.26,.2,20,1,true),shadeM,-6.5,1.9,-4.7);s.castShadow=false}
const vend=grp(-12.45,0,-5.3,PI/2),vW=shaky(vend);{bx('#7c2a20',0,0,0,1.15,2,.75,vend);bx(BLK,-.12,.55,.36,.78,1.3,.04,vend);bx(BLK,-.12,.16,.37,.7,.22,.03,vend);bx('#c9bba2',.42,1.05,.38,.16,.3,.02,vend);bakeAll(vend);
  plane(new T.MeshBasicMaterial({map:tex(256,420,(x,W,H)=>{x.fillStyle='#e9f1f4';x.fillRect(0,0,W,H);for(let r=0;r<6;r++){for(let c=0;c<5;c++){x.fillStyle=['#b8281c','#d99a2b','#3f6b8f','#4c7a3d','#6a4a33','#d8ccb2'][(r*3+c*2)%6];x.fillRect(12+c*48,14+r*68,36,44);x.fillStyle='#fff9';x.fillRect(18+c*48,26+r*68,24,8)}x.fillStyle='#5a6368';x.fillRect(0,60+r*68,W,6)}}) }),-.12,1.2,.385,.7,1.2,0,vend);box(-12.45,-5.3,.8,1.2,2)}
{ const g=grp(-12.55,0,-3.1,PI/2,St);bx('#cfc6b3',0,0,0,.36,.95,.36,g);bx('#3f6b8f',-.07,.72,.19,.04,.05,.05,g);bx('#a33a2c',.07,.72,.19,.04,.05,.05,g);cyl('#7fa6bd',.16,.16,.36,0,1,0,g);ball('#7fa6bd',0,1.36,0,.16,.07,.16,g);box(-12.55,-3.1,.4,.4,1.4) }

/* meeting room */
bx(WOOD2,-.4,.7,-5.3,4.4,.06,1.3,St);bx(DARK,-1.8,0,-5.3,.12,.7,.8,St);bx(DARK,1,0,-5.3,.12,.7,.8,St);box(-.4,-5.3,4.4,1.3,.76);
for(const x of[-1.8,-.4,1])for(const s of[-1,1]){const z=-5.3+s*1.12;chair(x,z,s>0?PI:0,'#3a332d');const o=spot(x,z+s*.8,s>0?PI:0,['cross','think','idle'][Math.round((x+1.8)/1.4)],x,z);use(x,z+s*.4,.9,'Join the meeting',()=>sitAt(o))}
bx(BLK,-.4,1.15,-8.84,2.7,1.55,.08,St);const tvM=new T.MeshBasicMaterial({map:tex(512,290,(x,W,H)=>{x.fillStyle='#18222e';x.fillRect(0,0,W,H);x.fillStyle='#e8eef0';x.font=`700 36px ${SANS}`;x.fillText('Q4: it is what it is',26,50);x.strokeStyle='#3b4a59';x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(26,90+i*42);x.lineTo(W-26,90+i*42);x.stroke()}x.strokeStyle='#e0503f';x.lineWidth=8;x.lineJoin='round';x.beginPath();[[30,110],[110,100],[180,140],[250,125],[330,190],[400,205],[480,262]].forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()})});plane(tvM,-.4,1.93,-8.79,2.55,1.43);bx(BLK,-12.82,1.2,6.9,.1,1.36,2.3,St);plane(tvM,-12.76,1.88,6.9,2.18,1.24,PI/2);
const TVS=[{x:-.4,y:1.93,z:-8.79,ry:0,w:2.7,h:1.55},{x:-12.76,y:1.88,z:6.9,ry:PI/2,w:2.3,h:1.36}];
frame(-4.35,1.65,-4.1,2.4,1.2,PI/2,sign(2.4,1.2,(x,W,H)=>{x.fillStyle='#eceae0';x.fillRect(0,0,W,H);x.textAlign='left';x.font='600 34px "Barlow",sans-serif';x.fillStyle='#28415c';['1. Look busy','2. Circle back','3. ???'].forEach((t,i)=>x.fillText(t,34,52+i*58));x.strokeStyle='#b8281c';x.lineWidth=5;x.strokeRect(300,40,70,50);x.strokeRect(390,140,70,50);x.beginPath();x.moveTo(335,90);x.lineTo(335,165);x.lineTo(388,165);x.stroke()}),METAL);

/* boss's office */
bx('#5a2a22',9,.004,-5.6,4.6,.012,3.6,St);bx('#7a4a35',9,.012,-5.6,4.2,.008,3.2,St);
bx(WOOD,9,.68,-6.7,2.5,.09,1.05,St);bx(WOOD,9,0,-6.95,2.3,.68,.4,St);for(const s of[-1,1])bx(WOOD,9+s*1.05,0,-6.7,.35,.68,.95,St);box(9,-6.7,2.5,1.05,.77);
{ const g=grp(9.75,.77,-6.75,0,St);cyl('#8d6b2c',.09,.1,.02,0,0,0,g);cyl('#8d6b2c',.015,.015,.3,0,.02,0,g,8);const s=mesh(new T.CylinderGeometry(.09,.17,.15,18,1,true),shadeM,0,.37,0,g);s.castShadow=false;bx('#8d6b2c',-.75,0,.36,.42,.07,.06,g);monitor(-.75,0,-.15,PI,g) }
chair(9,-7.75,0,'#4a1f18');mesh(puff(.56,.12,.5,.05),'#4a1f18',9,1,-8.06,St).rotation.x=PI/2-.1;{const o={x:9.95,z:-7.9,ry:0,p:'hips',sx:9,sz:-7.75,y:-.17};use(9,-7.75,1.1,"Sit in the boss's chair",()=>sitAt(o))}
for(const x of[8.3,9.7])chair(x,-5.15,PI,'#4a1f18',false);
bx(WOOD,12.55,0,-4.5,.6,.95,2.2,St);for(let i=0;i<3;i++){bx(WOOD2,12.24,.1,-5.2+i*.7,.02,.75,.62,St);bx('#8d6b2c',12.22,.5,-5+i*.7,.03,.03,.1,St)}box(12.55,-4.5,.62,2.2,.95);
{const g=grp(12.5,.95,-4.3,0,St),c='#b98a2e';bx(WOOD,0,0,0,.16,.07,.16,g);cyl(c,.02,.03,.1,0,.07,0,g,10);lathe([[.02,0],[.07,.05],[.09,.16],[.1,.2],[.085,.2]],c,g,0,.16,0);for(const s of[-1,1])tor(c,.045,.01,0,.27,s*.11,g).rotation.y=PI/2}
frame(12.86,2,-6.6,1.5,1.1,-PI/2,sign(1.5,1.1,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#c98a4a');g.addColorStop(.6,'#7a3c2a');g.addColorStop(1,'#2d2320');x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle='#2d2320';x.beginPath();x.moveTo(0,H*.75);x.lineTo(90,H*.45);x.lineTo(160,H*.7);x.lineTo(220,H*.52);x.lineTo(W,H*.78);x.lineTo(W,H);x.lineTo(0,H);x.fill()}),'#8d6b2c');
{ const g=grp(4.72,0,-4.75,PI/2,St),c='#5b3426',c2='#6d4231';mesh(puff(2.1,.3,.85,.07),c,0,.1,0,g);for(const s of[-1,1]){mesh(puff(.82,.16,.66,.06),c2,s*.42,.36,.07,g);mesh(puff(.24,.56,.86,.08),c,s*.97,.1,0,g)}mesh(puff(2.1,.72,.26,.09),c,0,.12,-.34,g);const p=mesh(puff(.4,.14,.36,.06),'#c78b34',-.6,.66,-.12,g);p.rotation.x=1.15;box(4.72,-4.75,.75,1.75,.52);box(4.42,-4.75,.25,2.2,.84);
  for(const z of[-5.15,-4.35]){const o=spot(5.75,z,PI/2,z<-5?'cross':'idle',4.86,z,-.09);use(5.2,z,.8,'Sink into the couch',()=>sitAt(o))}
  floorLamp(4.6,-3.2) }
{ const g=grp(6.4,0,-8.45,0,St);bx(WOOD,0,0,0,2.4,2.3,.42,g);for(let r=0;r<4;r++){bx('#1d1511',0,.12+r*.55,.06,2.28,.48,.32,g);let x=-1.08;while(x<1){const w=rnd(.05,.1),h=rnd(.28,.42);if(Math.random()<.85)bx(['#5a2a22','#2f4438','#6a5a3a','#28384a','#4a3a30'][Math.random()*5|0],x+w/2,.12+r*.55,.1,w-.006,h,.24,g);x+=w}}box(6.4,-8.45,2.4,.45,2.3) }

/* copy room */
const cop=grp(12.35,0,4.9,-PI/2),cW=shaky(cop);{bx('#b9b2a2',0,0,0,1.15,.82,.7,cop);bx('#8f897b',0,.82,0,1.15,.12,.72,cop);bx('#a49d8d',-.05,.94,-.04,.95,.12,.6,cop);for(let i=0;i<3;i++)bx('#a49d8d',0,.08+i*.24,.36,1,.2,.02,cop);bx(BLK,.42,.95,.24,.26,.05,.18,cop);bx('#c9c2b1',-.72,.62,0,.32,.03,.42,cop);bx(PAPER,-.72,.65,0,.21,.03,.3,cop);bakeAll(cop);box(12.35,4.9,.75,1.5,1)}
const copL=plane(GL('#c9ffd8',1.4,{transparent:true,opacity:0}),0,1.07,-.04,.9,.05,0,cop);copL.rotation.x=-PI/2;
for(const x of[7.7,9.9]){for(const y of[.25,.95,1.65,2.3])bx(METAL,x,y,8.55,2,.04,.6,St);for(const a of[-1,1])for(const b of[-1,1])bx(METAL,x+a*.97,0,8.55+b*.27,.05,2.35,.05,St);box(x,8.55,2,.62,2.35);for(const y of[.29,.99,1.69]){let u=x-.85;while(u<x+.7){const w=rnd(.3,.46);if(!(y===.99&&x>9&&u<9.75)&&Math.random()<.85){bx(['#a9865a','#b8966a','#97774e'][Math.random()*3|0],u+w/2,y,8.55,w-.03,rnd(.25,.48),.42,St);bx('#d2b88a',u+w/2,y+.12,8.335,.12,.08,.01,St)}u+=w+.03}}}
{ const g=grp(6.65,0,4.1,PI/2,St);bx('#1f2021',0,0,0,1.4,2.1,.8,g);for(let i=0;i<9;i++){bx('#34373a',-.33,.12+i*.21,.4,.6,.17,.02,g);bx('#34373a',.33,.12+i*.21,.4,.6,.17,.02,g)}box(6.65,4.1,.8,1.4,2.1) }
const leds=new T.InstancedMesh(new T.PlaneGeometry(.025,.025),new T.MeshBasicMaterial(),54);for(let i=0;i<54;i++){O3.position.set(7.075,.2+(i%9)*.21,4.1+(i/9|0)*.09-.35+(i/9>3?.35:0));O3.rotation.set(0,PI/2,0);O3.updateMatrix();leds.setMatrixAt(i,O3.matrix);leds.setColorAt(i,new T.Color('#3f6'))}S.add(leds);
bx(DESK,12.35,.7,7.2,.95,.05,1.5,St);for(const s of[-1,1])bx(METAL,12.35,0,7.2+s*.68,.85,.7,.05,St);box(12.35,7.2,.95,1.5,.75);for(const[a,b,h]of[[8.6,3.2,.5],[9.2,3.35,.42],[8.85,3.25,.95]]){const o=bx('#b8966a',a,h>.9?.5:0,b,.55,h>.9?.4:h,.5,St);o.rotation.y=rnd(-.2,.2)}box(8.9,3.28,1.25,.6,.85);

/* hall bench, coat rack, breaker panel, extinguisher */
bx(WOOD2,7.6,.36,1,1.9,.07,.45,St);for(const s of[-1,1])bx(BLK,7.6+s*.75,0,1,.06,.36,.4,St);box(7.6,1,1.9,.45,.43);for(const x of[7.15,8.05]){const o=spot(x,.35,PI,x<7.5?'think':'cross',x,.98);use(x,.75,.85,'Sit on the bench',()=>sitAt(o))}
{ const g=grp(12.55,0,.9,0,St);cyl(WOOD,.03,.03,1.8,0,0,0,g,8);cyl(WOOD,.22,.25,.05,0,0,0,g);for(let i=0;i<4;i++){const a=i*PI/2+.4,h=cap(WOOD,.018,.16,Math.cos(a)*.1,1.72,Math.sin(a)*.1,g);h.rotation.set(Math.sin(a)*.9,0,-Math.cos(a)*.9)}const c=mesh(puff(.34,.85,.16,.07),'#4a4f45',-.17,.8,-.02,g);c.rotation.z=.06;mesh(puff(.3,.75,.15,.07),'#7a5a38',.15,.88,.06,g).rotation.y=1;round(12.55,.9,.24,1.8) }
use(12.4,.6,1.05,'Change your hoodie',()=>{beep(300,.08);keys.clear();unlock();$('menu').showModal()});
bx('#8a8577',9.6,1.25,1.25,.5,.7,.08,St);const lever=grp(9.6,1.62,1.19);bx('#b8281c',0,-.03,-.04,.08,.22,.06,lever);bakeAll(lever);
use(9.6,.7,.95,'Flip the breaker',()=>setNight(!night,1));
{const g=grp(5.75,.75,1.16,0,St);cyl('#b8281c',.09,.09,.42,0,0,0,g);cyl(BLK,.04,.05,.08,0,.42,0,g,10)}

/* places to stand around */
[[-11.4,-7.75,PI,'sip'],[-10.1,-7.75,PI,'hips'],[-12,-3.1,-PI/2,'sip'],[-11.7,-5.3,-PI/2,'think'],[-6.6,-7.6,PI,'hips'],[-3.6,-4.1,-PI/2,'think'],[11.5,4.9,PI/2,'hips'],[9.4,7.7,0,'think'],[-3,-.9,.5,'cross'],[-1.9,-.6,-1.1,'sip'],[6.6,-1,PI,'think'],[-11.8,-.9,-PI/2,'cross'],[11,-.8,1.2,'idle'],[-.6,3.4,2.6,'cross'],[-.6,8.1,0,'think'],[-6.9,8,0,'sip'],[4.9,2.6,2,'idle']].forEach(a=>spot(...a));
use(-11.4,-7.6,1.1,'Sip coffee',()=>{beep(240,.2,'sine',420);P.ry=PI;P.busy={t:9,kind:'sip'};say(pick('Still warm.','Tastes like a printer.','Someone made this in March.'))});
use(-12,-3.1,1,'Stare at the water cooler',()=>{beep(180,.25,'sine',420);P.ry=-PI/2;P.busy={t:9,kind:'sip'};say(pick('Blub.','It understands you.'))});
use(-11.7,-5.3,1.1,'Shake the vending machine',()=>{wob[0].v+=3;thud(.7,70);setTimeout(()=>thud(.5,60),160);P.ry=-PI/2;dropCan()});
use(11.6,4.9,1.1,'Photocopy your face',()=>{P.ry=PI/2;P.busy={t:1.6,kind:'type'};copT=1.6;wob[1].v+=.8;beep(110,1.4,'sine',150);setTimeout(()=>say(pick('Not your best angle.','One copy. Nobody asked.','That one goes on the fridge.')),1500)});
use(-12.2,-.3,1.3,'Call the elevator',()=>{if(dT>0)return;dT=5;beep(880,.5,'sine');setTimeout(()=>say(pick('Nobody got out.','Not yet. It is cozy in here.','Going nowhere.')),900)});
