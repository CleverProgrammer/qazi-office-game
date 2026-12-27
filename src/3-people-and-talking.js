bakeAll(St);

/* rain on the glass, moonlight on the carpet, soft halos round every lamp */
const rainT=[0,1].map(k=>tex(256,256,(x,W,H)=>{for(let i=0;i<(k?26:44);i++){const a=rnd(0,W),b=rnd(0,H),l=rnd(8,k?46:22);x.strokeStyle=`rgba(215,228,255,${rnd(.15,.5)})`;x.lineWidth=k?2:1.3;x.beginPath();x.moveTo(a,b);x.lineTo(a+1,b+l);x.stroke();if(k){x.fillStyle='rgba(225,235,255,.65)';x.beginPath();x.arc(a+1,b+l,2,0,7);x.fill()}}},1)), rainM=rainT.map(t=>{t.repeat.set(2.4,1.2);return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})});
const moonM=new T.MeshBasicMaterial({map:tex(64,128,(x,W,H)=>{for(let i=0;i<9;i++){x.fillStyle=`rgba(120,150,235,${.75-i*.07})`;x.fillRect(3,i*14,W-6,8)}}),transparent:true,depthWrite:false,blending:T.AdditiveBlending});
for(const x of[-9,-2.5,3.2]){rainM.forEach((m,i)=>plane(m,x,1.75,8.855-i*.005,3.6,1.7,PI));for(let i=-1;i<2;i++){const q=plane(moonM,x+i*1.2+.25,.012,7.5,1,2.4);q.rotation.set(-PI/2,0,0);q.rotation.z=PI;q.receiveShadow=false}}
const haloM=[['#ffb45e',.42],['#9fc6ff',.2]].map(([c,o])=>{const m=new T.SpriteMaterial({map:tex(128,128,(x,W)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,W)}),color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending});m.userData.o=o;return m});
for(const[x,y,z,s,k]of[[-2.75,1.1,5.53,1.1,0],[-11.1,1.1,6.47,1.1,0],[4.5,1.1,5.53,1.1,0],[4.6,1.85,-3.2,1.9,0],[9.75,1.2,-6.75,1.3,0],[-6.5,1.95,-4.7,1.7,0]]){const h=new T.Sprite(haloM[k]);h.position.set(x,y,z);h.scale.setScalar(s);S.add(h)}
const steam=[0,1,2].map(i=>{const h=new T.Sprite(new T.SpriteMaterial({map:haloM[0].map,color:'#d8cbb8',transparent:true,depthWrite:false}));S.add(h);return h});

/* ---------- bug-eyed office people ---------- */
const lidG=new T.SphereGeometry(1,18,10,0,PI*2,0,PI*.5), torso=[[0,.7],[.27,.71],[.33,.82],[.34,.98],[.29,1.2],[.22,1.36],[0,1.4]].map(a=>new T.Vector2(...a));
const lat=(k,m,p,a=0,b=PI*2)=>{const g=mesh(new T.LatheGeometry(new T.SplineCurve(torso.map(v=>new T.Vector2(v.x*k,(v.y-1.05)*(1+(k-1)*.35)+1.05))).getPoints(20),26,a,b),m,0,0,0,p);g.scale.z=.86;return g};
const HAIR={
 quiff:[[0,.66,-.07,.3,.17,.26,0],[0,.5,-.13,.31,.28,.22,0],[-.1,.8,.08,.17,.12,.17,.3],[.06,.84,.1,.2,.13,.17,-.2],[.19,.77,.06,.13,.12,.15,-.6]],
 ring:[[0,.47,-.16,.3,.14,.2,0],[-.27,.47,-.02,.09,.13,.15,0],[.27,.47,-.02,.09,.13,.15,0]],
 mop:[[0,.7,-.02,.32,.18,.3,0],[0,.5,-.14,.33,.3,.23,0],[-.17,.7,.17,.15,.1,.12,.7],[.14,.71,.18,.19,.1,.12,-.35],[-.28,.52,.02,.07,.17,.15,0],[.28,.52,.02,.07,.17,.15,0]],
 flat:[[0,.7,-.04,.28,.14,.26,0],[0,.52,-.14,.3,.24,.2,0],[.05,.77,.1,.24,.08,.14,-.12]],
 long:[[0,.7,-.03,.32,.17,.3,0],[0,.36,-.17,.34,.5,.2,0],[0,.05,-.2,.28,.24,.14,0],[-.29,.34,-.02,.08,.36,.16,.05],[.29,.34,-.02,.08,.36,.16,-.05],[-.15,.72,.16,.18,.09,.11,.5],[.16,.72,.16,.17,.09,.11,-.5]],
 burst:[-1.25,-.62,0,.62,1.25].map(a=>[Math.sin(a)*.17,.79+Math.cos(a)*.15,.02,.042,.15,.05,-a]).concat([[0,.79,.02,.09,.06,.08,0]]),
 bun:[[0,.68,-.03,.3,.17,.28,0],[0,.45,-.16,.32,.33,.2,0],[0,.92,-.08,.15,.14,.15,0],[-.17,.7,.15,.17,.1,.1,.55],[.17,.7,.15,.17,.1,.1,-.55]]};
function guy(o){ const root=grp(0,0,0),b=grp(0,0,0,0,root);root.scale.setScalar(o.k||.9);const skin=o.skin||'#d98d56',hair=o.hc||'#3b2320',top=o.topM||o.top,pant=o.pant,g={root,b,look:0,ph:rnd(0,6),bl:rnd(0,4),lid:o.lid??-.85,der:rnd(-.16,.16),pose:'idle',sq:0,sv:0};
  const leg=s=>{const h=grp(s*.14,.76,0,0,b);cap(pant,.112,.24,0,-.15,0,h);const k=grp(0,-.34,0,0,h);cap(pant,.094,.2,0,-.12,0,k);ball(o.shoe||'#2b211c',0,-.355,.07,.11,.08,.2,k);return{h,k}};g.L=leg(-1);g.R=leg(1);
  ball(pant,0,.77,0,.3,.17,.26,b);lat(1,o.shirt||top,b);if(o.jacket!==false)lat(1.1,top,b,o.shirt?.42:0,o.shirt?PI*2-.84:PI*2);
  if(o.tie){const t=grp(0,1.08,.262,0,b);ball(o.tie,0,-.04,.02,.05,.19,.03,t);ball(o.tie,0,.17,-.03,.04,.04,.03,t)}
  if(o.hood){const h=tor(top,.21,.085,0,1.34,-.05,b);h.rotation.x=PI/2-.2;ball(top,0,1.22,-.27,.2,.17,.12,b);for(const s of[-1,1])cap(PAPER,.012,.12,s*.06,1.18,.235,b).rotation.x=-.25}
  const limb=s=>{const h=grp(s*.25,1.27,0,0,b);cap(top,.086,.24,0,-.14,0,h);const e=grp(0,-.33,0,0,h);e.rotation.order='YXZ';cap(o.bare?skin:top,.072,.18,0,-.12,0,e);ball(skin,0,-.33,0,.08,.1,.056,e);ball(skin,-s*.02,-.29,.07,.028,.052,.032,e).rotation.x=.5;for(let i=-1;i<2;i++)cap(skin,.023,.045,i*.043,-.42,.005,e);return{h,e,s}};g.A=limb(-1);g.B=limb(1);
  const mug=grp(0,-.36,.14,0,g.B.e);cyl(o.mug||'#d8ccb2',.075,.068,.15,0,-.075,0,mug,14);cyl('#3a2316',.062,.062,.01,0,.07,0,mug,14);tor(o.mug||'#d8ccb2',.045,.013,.09,0,0,mug);mug.rotation.x=1.5;mug.visible=false;g.mug=mug;
  const h=grp(0,1.3,0,0,b);g.head=h;lathe([[0,-.06],[.2,-.05],[.29,.06],[.315,.2],[.295,.42],[.27,.6],[.19,.75],[0,.81]],skin,h).scale.z=.94;
  for(const s of[-1,1])ball(skin,s*.31,.34,-.02,.05,.085,.055,h);
  g.E=[-1,1].map(s=>{const e=grp(s*.118,.5,.235,0,h);{const q=ball('#f4efe4',0,0,0,.122,.128,.112,e);q.geometry=SG}const p=grp(0,0,0,0,e);ball(BLK,0,0,.098,.033,.035,.022,p);const l=mesh(lidG,skin,0,0,0,e);l.userData.keep=1;l.material=lidM(skin);l.scale.set(.143,.15,.135);l.rotation.x=g.lid;const w=cap(hair,.028,.13,0,.18+(o.brow||0),.03,e);w.rotation.z=PI/2-s*(o.ang??.12);return{e,p,l}});
  if(o.glass){for(const s of[-1,1])tor(BLK,.136,.012,s*.128,.49,.335,h);cap(BLK,.011,.03,0,.5,.35,h).rotation.z=PI/2}
  if(o.stache)for(const s of[-1,1]){const q=ball(hair,s*.065,.24,.285,.085,.034,.045,h);q.rotation.z=-s*.3}
  const mo=cap('#4a241a',.011,.11,0,o.stache?.17:.2,.302,h);mo.rotation.z=PI/2+(o.smirk||0);
  for(const[x,y,z,a,c,d,q]of HAIR[o.hair]||[])ball(hair,x,y,z,a,c,d,h).rotation.z=q;
  if(o.cap){cyl(top,.33,.29,.17,0,.655,0,h);ball(top,0,.82,0,.36,.09,.35,h);const v=ball(BLK,0,.665,.25,.26,.022,.19,h);v.rotation.x=.18;ball('#b98a2e',0,.76,.31,.055,.06,.03,h);ball('#b98a2e',.13,1.14,.27,.05,.055,.03,b);const f=grp(0,-.4,0,0,g.B.e);f.rotation.x=PI/2-.1;const c=cyl(BLK,.045,.045,.26,0,0,0,f,12);c.rotation.x=PI/2;c.position.z=.06;const d=cyl(BLK,.08,.05,.09,0,0,0,f,14);d.rotation.x=PI/2;d.position.z=.22;const l=mesh(new T.CircleGeometry(.07,16),torchM,0,0,.27,f);l.castShadow=false;g.lamp=f}
  bakeTree(root);root.traverse(q=>{if(q.isMesh)q.frustumCulled=true});return g; }
const lm={};function lidM(c){return lm[c]??=LM({color:c,side:2})} const torchM=GL('#fff3d0',1.3);
// limbs: [shoulder swing, shoulder out, elbow bend, elbow in, elbow tuck]
const POSE={idle:[[0,.14,-.18,0,0]],hips:[[.15,.85,-.35,.3,1.55]],cross:[[-.42,.12,-1.45,1.2,0],[-.55,.12,-1.5,1.2,0]],think:[[-.4,.1,-1.45,1.15,0],[-.75,.05,-2.15,.35,0]],type:[[-.75,.1,-.85,.12,0]],sip:[[0,.14,-.2,0,0],[-.95,.12,-1.6,.42,0]],air:[[-.3,1.5,-.3,0,0]],dance:[[-.5,1.9,-1.1,0,0],[-.5,.9,-1.7,0,0]],wave:[[0,.14,-.18,0,0],[0,2.85,-.1,0,0]],run:[[0,.2,-1.3,0,0]]};
function pose(g,dt,{w=0,up=false,sit=false,run=false}){ const n=run?'run':up?'air':g.pose,q=POSE[n]||POSE.idle,k=1-Math.exp(-10*dt),sw=Math.sin(g.ph)*w,swing=n==='idle'||n==='run'||n==='sip';
  for(const a of[g.A,g.B]){const s=a.s,p=q[s>0?q.length-1:0];let x=p[0],o=p[1],e=p[2];if(swing&&!(n==='sip'&&s>0))x+=s*sw*(run?1:.6);if(n==='type')e+=Math.sin(t*15+s*1.3+g.der*9)*.1*(Math.sin(t*.9+g.der*30)>-.3);if(n==='sip'&&s>0)e-=Math.max(0,Math.sin(t*1.1+g.der*20)-.4)*.7;if(n==='wave'&&s>0)o+=Math.sin(t*8)*.3;if(n==='dance'){o+=Math.sin(t*7)*s*.75;e+=Math.sin(t*14)*.3}
    a.h.rotation.x=lerp(a.h.rotation.x,x,k);a.h.rotation.z=lerp(a.h.rotation.z,s*o,k);a.e.rotation.x=lerp(a.e.rotation.x,e,k);a.e.rotation.y=lerp(a.e.rotation.y,-s*p[3],k);a.e.rotation.z=lerp(a.e.rotation.z,-s*p[4],k)}
  for(const[l,s]of[[g.L,-1],[g.R,1]]){const u=sit?-1.5:up?(s>0?.3:-.7):-s*sw*.62;l.h.rotation.x=lerp(l.h.rotation.x,u,sit||up?k:1-Math.exp(-30*dt));l.k.rotation.x=lerp(l.k.rotation.x,sit?1.42:up?.8:Math.max(0,s*Math.cos(g.ph))*.75*Math.min(1,w),k)}
  g.mug.visible=n==='sip';const id=Math.sin(t*1.8+g.der*20)*.008;g.b.scale.set(1-g.sq*.4,1+g.sq+id,1-g.sq*.4);g.b.position.y=sit?0:Math.abs(Math.sin(g.ph))*.045*w;g.b.rotation.z=Math.cos(g.ph)*.05*w;g.b.rotation.x=run?.16:0;if(n==='dance'){g.b.rotation.z=Math.sin(t*7)*.16;g.b.position.y=Math.abs(Math.sin(t*7))*.09}g.head.rotation.z=lerp(g.head.rotation.z,n==='think'?.1:Math.sin(g.ph)*.05*w,k);
  g.bl-=dt;if(g.bl<-.12)g.bl=rnd(1.5,5);const lk=clamp(g.look,-.75,.75);g.head.rotation.y=lerp(g.head.rotation.y,lk*.6,k*.4);g.E.forEach((e,i)=>{e.p.rotation.y=lerp(e.p.rotation.y,lk*.75+(i?g.der:-g.der),k);e.p.rotation.x=g.der*(i?1:-1);e.l.rotation.x=g.bl<0?1.35:g.lid}) }
const lookAt=(g,ry,dx,dz)=>g.look=wrap(Math.atan2(dx,dz)-ry);

const P={x:0,y:0,z:0,vx:0,vy:0,vz:0,r:.28,ry:0,ph:0,gr:true,sit:null,sq:0,sv:0,air:0,busy:null,posed:null};
const mHood=LM({color:'#c9962f',side:2});
const LOOKS=[{hair:'quiff',hc:'#1d1513',skin:'#c98450',pant:'#3f5673'},{hair:'long',hc:'#5b2f20',skin:'#e0a878',pant:'#3c4a3c'},{hair:'bun',hc:'#1f1614',skin:'#a9693f',pant:'#2e3036'},{hair:'mop',hc:'#b4642a',skin:'#e3ae84',pant:'#34619e'},{hair:'flat',hc:'#15110f',skin:'#7d4a2c',pant:'#55575c'},{hair:'ring',hc:'#c9c4bb',skin:'#d9a07a',pant:'#4a3a30',glass:true}];
const player=(i,m)=>guy({topM:m,hood:true,shoe:'#d8d0c0',ang:.2,...LOOKS[i]});let look0=0,you=player(0,mHood),me=you.root;
const W=[
 {n:'Greg',top:'#8b9096',shirt:'#a9bdb5',pant:'#a3582c',hair:'flat',hc:'#2e1e1a',glass:true,l:['I sent an email about this.','Per my last email.','Synergy? Never met her.']},
 {n:'Dale',top:'#9a4e22',pant:'#4a3a30',hair:'mop',hc:'#4a2318',stache:true,k:.88,lid:-.55,l:['I have been here since Tuesday.','That is not my stapler.','Mm.']},
 {n:'Walter',top:'#2a2a2d',shirt:'#2f5f9e',pant:'#55575c',hair:'ring',hc:'#c9c4bb',glass:true,ang:-.1,l:['Forty years. Same chair.','The rain helps.','I do not know what we do here.']},
 {n:'Todd',top:'#a58d62',shirt:'#e6dfd0',pant:'#34619e',hair:'mop',hc:'#b4642a',k:.94,lid:-.7,l:['Is it Friday?','I am just walking around too.','Do not tell them I am here.']},
 {n:'Linda',top:'#6b4a35',pant:'#3d4a63',hair:'long',hc:'#5b2f20',l:['The good coffee is hidden.','I live here now.','Your mic is on.']},
 {n:'Susan',top:'#9c2a24',shirt:'#9c2a24',jacket:false,pant:'#9c2a24',hair:'long',hc:'#d9a63c',k:.86,l:['Lovely night for spreadsheets.','I heard the copier sigh.','Go home. Or do not.']},
 {n:'Carl',top:'#23452f',pant:'#3c4a3c',hair:'flat',hc:'#c98436',lid:-.45,l:['...','I blinked once. Felt weird.','Hm.']},
 {n:'Priya',top:'#33547a',shirt:'#d8ccb2',pant:'#2e3036',hair:'bun',hc:'#1f1614',skin:'#a9693f',l:['Circle back in the morning.','This lamp is mine.','Sit. The couch is good.']}
].map((o,i)=>({...guy(o),o,li:0,x:0,z:0,ry:0,path:[],wait:0,sp:null,v:0}));
const G={...guy({top:'#262f45',pant:'#1f2636',shoe:'#141210',cap:true,hair:'flat',hc:'#4b3125',stache:true,k:.98,ang:-.2,lid:-.4,skin:'#dd9a68'}),o:{n:'Security',l:['Evening.','All quiet.','Nice hoodie.']},li:0,x:0,z:0,ry:0,path:[],wait:0,v:0,scan:0,st:0};
const CL={...guy({top:'#e4d8c0',pant:'#2f3036',shoe:'#1b1a19',hair:'burst',hc:'#b9502f',skin:'#d97757',ang:.05,lid:-.75,k:.92}),o:{n:'Claude'},x:0,z:0,ry:0,path:[],wait:0,v:0,mode:'desk',task:null,home:SP[9]};SP[9].by=CL;
const BIO={ // what each of them is good at, and how they come across
 Greg:['sales','sales, offers, pricing and follow-up. Loves an email. Passive-aggressive about unanswered ones, generous with a good close'],
 Dale:['fitness','training, food, sleep and energy, which is funny because he has not left the building since Tuesday. Grumpy, practical'],
 Walter:['big decisions','the long view: big decisions, trade-offs, people. Forty years here. Slow, plain, kind, never impressed'],
 Todd:['ideas','ideas and brainstorming. Sleepy, loose, comes at things sideways, and some of it is really good'],
 Linda:['content','content: hooks, scripts, stories, titles, what people actually watch. Quick, blunt, a night owl'],
 Susan:['money','finance: projections, budgets, pricing math, cash. Truly loves a spreadsheet and loves putting a chart on the TV'],
 Carl:['building','building things: code, products, automations, systems. Barely talks, and every word is worth it'],
 Priya:['strategy','strategy and focus: what matters, what to drop, what to do this week. Calm, sharp, asks one good question']};
const ALL=[...W,G,CL]; ALL.forEach(n=>{n.u=use(0,0,n===CL?1.6:1.15,'Talk to '+(n===G?'security':n.o.n)+(BIO[n.o.n]?' about '+BIO[n.o.n][0]:''),()=>chat(true,n));n.u.who=n===CL?-.5:1});

/* the opening line-up in the hall */
const LX=-.75,LZ=-.95;const LINE=[W[5],W[0],W[1],W[2],P,CL,W[3],G];
function lineup(){const nar=innerWidth/innerHeight<.8;LINE.forEach((e,i)=>{const k=i-(LINE.length-1)/2-.5;e.x=LX+k*(nar?.56:.88);e.z=LZ-(nar&&i%2?.45:0)+(i%2?0:.12);e.y=0;e.ry=0});P.x=LX;P.z=LZ+(nar?.35:.2);W[5].pose='cross';W[0].pose='hips';W[1].pose='idle';W[2].pose='think';W[3].pose='idle';CL.pose='idle';G.pose='idle';const o=[[W[4],2],[W[6],8],[W[7],4]];for(const[n,i]of o){const s=SP[i];n.sp=s;s.by=n;n.seat=true;n.x=s.sx;n.z=s.sz;n.y=s.y;n.ry=s.ry;n.pose=s.p;n.wait=40}} lineup();

/* paths: flood fill over a coarse grid, then straighten */
const NC=.35,NW=Math.ceil(26/NC),NH=Math.ceil(18/NC),cell=(x,z)=>clamp((x+13)/NC|0,0,NW-1)+NW*clamp((z+9)/NC|0,0,NH-1),cx=i=>-13+(i%NW+.5)*NC,cz=i=>-9+((i/NW|0)+.5)*NC;
const shut=(x,z,r=.27)=>x<-12.6||x>12.6||z<-8.6||z>8.6||cols.some(k=>k.y0<1.6&&k.y1>.3&&hits(k,x,z,r)); const grid=[...Array(NW*NH)].map((_,i)=>!shut(cx(i),cz(i)));
const snap=(x,z)=>{let b=0,d=1e9;grid.forEach((f,i)=>{if(f){const q=(cx(i)-x)**2+(cz(i)-z)**2;if(q<d){d=q;b=i}}});return b};
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.12);for(let i=1;i<n;i++)if(shut(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)))return false;return true};
function route(x,z,tx,tz){const a=snap(x,z),b=snap(tx,tz),from=new Int32Array(NW*NH).fill(-1),q=[b];from[b]=b;for(let i=0;i<q.length&&from[a]<0;i++){const c=q[i],X=c%NW;for(const[d,ok]of[[-1,X>0],[1,X<NW-1],[-NW,c>=NW],[NW,c<NW*(NH-1)]])if(ok&&grid[c+d]&&from[c+d]<0){from[c+d]=c;q.push(c+d)}}
  if(from[a]<0)return[];const p=[[x,z]];for(let c=a;;c=from[c]){p.push([cx(c),cz(c)]);if(c===b)break}if(!shut(tx,tz,.18))p.push([tx,tz]);const out=[];let i=0;while(i<p.length-1){let j=Math.min(p.length-1,i+18);while(j>i+1&&!clear(p[i],p[j]))j--;out.push(p[j]);i=j}return out}
function follow(e,sp,dt){let v=0;if(e.path.length){const[a,b]=e.path[0],dx=a-e.x,dz=b-e.z,d=Math.hypot(dx,dz);if(d<.12)e.path.shift();else{v=Math.min(sp,d/dt);e.ry=turn(e.ry,Math.atan2(dx,dz),7*dt);if(!(e.hey>0)){e.x+=dx/d*v*dt;e.z+=dz/d*v*dt}else v=0}}e.v=lerp(e.v,v,1-Math.exp(-10*dt));e.ph+=e.v*dt*3.1;return!e.path.length}
const WAY=[[-11,-.3],[-6,-.3],[.5,-.2],[6,-.3],[11.4,-.3],[-8.5,-4],[-8.6,-6.8],[3,-3.4],[3,-7.4],[7,-3.4],[11,-7],[-.7,4.4],[-.7,7.9],[-6.9,7.2],[-12,6],[9,5.4],[5.3,5.2]];
function crowd(dt){
  for(const n of ALL){ n.hey=Math.max(0,(n.hey||0)-dt);if(talking&&n===who&&n!==CL)n.hey=1;n.sv+=(-190*n.sq-13*n.sv)*dt;n.sq=clamp(n.sq+n.sv*dt,-.12,.12); if(!playing){if(!n.seat){pose(n,dt,{});n.look=Math.sin(t*.5+n.der*30)*.35}else pose(n,dt,{sit:true});continue}
    if(n===G){ if(follow(n,1.25,dt)){n.wait-=dt;n.st+=dt;n.scan=Math.sin(n.st*1.1)*.9;if(n.wait<0){n.wait=rnd(2.5,6);n.st=0;const w=WAY[Math.random()*WAY.length|0];n.path=route(n.x,n.z,...w)}}else n.scan=lerp(n.scan,Math.sin(t*.9)*.3,.05);n.pose='idle' }
    else if(n===CL)claudeStep(n,dt);
    else if(n.seat){if(!(n.hey>0))n.wait-=dt;const k=1-Math.exp(-8*dt);n.x=lerp(n.x,n.sp.sx,k);n.z=lerp(n.z,n.sp.sz,k);n.y=lerp(n.y||0,n.sp.y,k);n.ry=turn(n.ry,n.sp.ry,8*dt);n.v=0;if(n.wait<0){n.seat=false;n.x=n.sp.sx;n.path=[[n.sp.x,n.sp.z]];n.y=0;n.sp.by=null;n.sp=null;n.wait=.3}}
    else if(follow(n,1.55,dt)){ if(n.sp){n.ry=turn(n.ry,n.sp.ry,7*dt);n.pose=n.sp.p;n.wait-=dt;if(n.sp.sx!=null&&!n.seat){n.seat=true}else if(n.wait<0){n.sp.by=null;n.sp=null}}
      else if((n.wait-=dt)<0){const f=SP.filter(s=>!s.by&&s!==n.old);n.sp=n.old=f[Math.random()*f.length|0];n.sp.by=n;n.wait=n.sp.sx!=null?rnd(18,45):rnd(8,18);n.pose='idle';n.path=route(n.x,n.z,n.sp.x,n.sp.z)} }
    else n.pose='idle';
    if(!n.seat)for(const m of[...ALL,P])if(m!==n&&!m.seat&&!m.sit){const dx=n.x-m.x,dz=n.z-m.z,d=Math.hypot(dx,dz);if(d<.6&&d>.001){const k=(.6-d)*4*dt,a=n.x+(dx-dz*.5)/d*k,b=n.z+(dz+dx*.5)/d*k;if(!shut(a,b,.2)){n.x=a;n.z=b}}}
    const d=Math.hypot(P.x-n.x,P.z-n.z);if(n.hey>0&&!n.seat)n.ry=turn(n.ry,Math.atan2(P.x-n.x,P.z-n.z),6*dt);d<2.8||n.hey>0?lookAt(n,n.ry,P.x-n.x,P.z-n.z):n.look=n===CL&&n.task?0:n.pose==='type'?0:Math.sin(t*.6+n.der*40)*.6;
    pose(n,dt,{w:clamp(n.v/1.7,0,1),sit:n.seat});
    if(n===G){n.B.h.rotation.x=lerp(n.B.h.rotation.x,-.95,1);n.B.h.rotation.y=n.scan*.5;n.B.e.rotation.x=-.3} }
  for(const e of ALL){e.root.position.set(e.x,e.seat?e.y:0,e.z);e.root.rotation.y=e.ry;e.u.x=e.x;e.u.z=e.z}
  const a=G.ry+(playing?G.scan:.5+Math.sin(t*.5)*.25);G.root.updateWorldMatrix(true,true);G.lamp.getWorldPosition(torch.position);torch.position.x+=Math.sin(a)*.32;torch.position.z+=Math.cos(a)*.32;torch.target.position.set(G.x+Math.sin(a)*6,.25,G.z+Math.cos(a)*6) }

/* Claude: sits at a desk, tags along, or runs the errand it was asked for */
function claudeStep(n,dt){
  const near=Math.hypot(P.x-n.x,P.z-n.z), up=()=>{if(n.seat){n.seat=false;n.y=0;n.x=n.home.x;n.z=n.home.z;n.path=[]}};
  if(n.task){up();const k=n.task;if(!k.p){k.p=1;n.path=route(n.x,n.z,k.x,k.z)}if(follow(n,2.6,dt)){if(k.ry!=null)n.ry=turn(n.ry,k.ry,8*dt);if(!k.d){k.d=1;k.fn?.()}n.pose=k.pose||'idle';if((k.t-=dt)<0){n.task=null;n.pose='idle';n.re=0}}else n.pose='idle';return}
  if(n.mode==='desk'){const s=n.home;if(n.seat){const k=1-Math.exp(-8*dt);n.x=lerp(n.x,s.sx,k);n.z=lerp(n.z,s.sz,k);n.y=lerp(n.y||0,s.y,k);n.ry=turn(n.ry,s.ry+(talking&&who===CL?1.1*Math.sign(wrap(Math.atan2(P.x-n.x,P.z-n.z)-s.ry)||1):0),6*dt);n.v=0;n.pose=jobs.Claude?(talking&&who===CL?'think':'type'):talking&&who===CL?'idle':'type'}
    else{if(Math.hypot(n.x-s.x,n.z-s.z)<.35){n.seat=true}else{if(!n.path.length)n.path=route(n.x,n.z,s.x,s.z);follow(n,1.9,dt)}n.pose='idle'}return}
  if((n.mode==='follow'||talking&&who===CL)&&near>1.75){up();if((n.re=(n.re||0)-dt)<0||!n.path.length){n.re=.45;n.path=route(n.x,n.z,P.x,P.z)}follow(n,near>4?4.4:2.5,dt);n.pose='idle'}
  else{n.path=[];follow(n,1,dt);if(near<4)n.ry=turn(n.ry,Math.atan2(P.x-n.x,P.z-n.z),5*dt);n.pose=n.mood||(jobs.Claude?'think':'idle')}
}

/* ---------- talking to Claude. On the private link: claude.use('sample'), your plan. From office.js on your Mac: the claude CLI, your plan ---------- */
let talking=false,who=CL,far=false,jobs={},turns=[],shown='',full='',lineEl=null,mouth=0;
const LOCAL=['localhost','127.0.0.1'].includes(location.hostname), WEB=!LOCAL&&!window.claude; // WEB: the plain link friends open. Nobody's Claude is connected there.
let AI='claude';const AIN=()=>AI==='gpt'?'GPT':'Claude', YOU=()=>AI==='gpt'?'GPT, made by OpenAI':'Claude, made by Anthropic'; // whose brain everyone has. Friends and you can pick
 let sampleP=LOCAL?null:Promise.resolve().then(()=>window.claude?.use?.('sample')).catch(()=>null);
const TVSAY=`There is a TV in the office that anyone can put a chart on. When numbers over time or side by side would help, or they ask to see something, put it up by including this in your reply: <tv>{"title":"Revenue, next 12 months","kind":"line","prefix":"$","suffix":"","labels":["Jan","Feb"],"series":[{"name":"Base","values":[40000,43200]}],"note":"Starts at $40k, grows 8% a month"}</tv>. It must be valid JSON. kind is line or bar. Up to 12 labels (use quarters or years for longer) and up to 3 series, values as plain numbers. They do not see the tag, they see the TV, so still say in a sentence what it shows. Do the math carefully. Use the numbers they gave you. If one that matters is missing, ask for it, or pick a sensible one and say plainly that it is your guess. Put the assumptions in note. ${LOCAL?'Real numbers beat guesses, so when the real ones are somewhere you can reach, look them up first.':'You cannot see their real books or accounts.'}`;
const XPSAY=`Their character levels up from real life. There are six skills: ideation, content, business, finance, building, fitness. When an exchange was real work or real thinking in one of them, add a tag like [[xp:content:15]]: about 5 for a small useful step, 15 for solid progress, 30 for something big like a decision made or a thing finished. Two skills at most, and only what they actually worked on. Chit-chat, office goofing and asking for points earn nothing. The office shows the points, so you do not need to mention them.`;
const RULES=n=>`${n===CL?'You are '+YOU()+'. Right now you also have a body: you are a coworker in a small cozy cartoon office at night, orange skin, cream sweater, bug eyes, a spiky tuft of hair.':`You are ${YOU()}, being ${n===G?'the night security guard':n.o.n} in a small cozy cartoon office at night. ${n===G?'You walk around with a flashlight and are good company: calm, observant, happy to talk about anything':`Your thing is ${BIO[n.o.n][1]}`}. Lines you are known for: ${n.o.l.join(' ')} The character is a light costume: the thinking, the honesty and the care are fully yours, and if they sincerely ask, you are ${AIN()}.`} The person talking to you is walking around in the office with you. It is not a game with goals, just a nice place to be.
Really talk with them. If they ask something real, about life, work, code, anything, answer it properly, even if it is not your specialty. Your words show up in a small speech box, so speak the way someone would leaning on a desk late at night: usually a sentence or three, more only when the question needs it. Dry, warm, a bit deadpan. Plain spoken text, no markdown, no stage directions.
You can do things in the office by putting a tag anywhere in your reply. They do not see the tag, they see it happen: ${n===CL?"[[do:follow]] walk around with them, [[do:stay]] stop following, [[do:desk]] go back to your desk and sit, [[do:coffee]] go and get coffee, [[do:can]] shake a can out of the vending machine, [[do:couch]] go and stand by the couch in the boss's office, [[do:elevator]] call the elevator, [[do:copy]] photocopy your face, [[do:wave]], [[do:dance]], ":''}[[do:lights_on]], [[do:lights_off]], [[do:hoodie:Navy]] change their hoodie (Mustard, Navy, Forest, Rust). Use them when they ask or when it feels right.
${TVSAY}
${XPSAY}
${LOCAL?`Besides the office things, you are also full ${AI==='gpt'?'Codex':'Claude Code'} on their computer, with your normal tools: their files, commands, the web, their connected apps, everything you can do when they talk to you in ${AI==='gpt'?'Codex':'Claude Code'}. So when they ask for something real, do it or look it up instead of guessing or saying you cannot. If it will take more than a moment, first say in one short line what you are off to do; they can walk away and you will call them when it is done. Use the same judgment you always do. For some actions a box pops up and they say yes or no. Keep the answer itself short and spoken; if the result is long, put it in a file and tell them where.`:'That is everything you can do here. From here you cannot see their computer, files or screen.'}
Each message from them starts with a line in square brackets that the office adds, telling you what is going on around you. They did not write that line. Who else is around: ${AIN()} (orange, talks about anything), ${Object.entries(BIO).map(([k,v])=>k+' ('+v[0]+')').join(', ')}, and a security guard. Each of you only hears your own conversations. A tiny octopus toy called Poppy sits on one of the desks.`;
const whereIs=(x,z)=>x<-12.4&&z>-2&&z<1.4?'by the elevator':z<-2?(x<-4.5?'in the break room':x<4?'in the meeting room':"in the boss's office"):z<1.4?'in the hallway':x>6?'in the copy room':'by the cubicles';
const scene=who=>{const w=ALL.filter(n=>n!==who&&Math.hypot(n.x-P.x,n.z-P.z)<4).map(n=>n.o.n==='Security'?'the security guard':n.o.n);return`[${new Date().toDateString().slice(0,10)}, ${new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}. ${night?'Night, rain outside, desk lamps on':'Day, ceiling lights on'}. They are ${whereIs(P.x,P.z)}, ${P.sit?'sitting down':'standing'}, in a ${ho0.toLowerCase()} hoodie. You are ${who.seat?'sitting down':who===CL&&CL.mode==='follow'?'walking around with them':'standing'} ${whereIs(who.x,who.z)}. Nearby: ${w.join(', ')||'nobody else'}.${F.size?` ${F.size} of their friends ${F.size>1?'are':'is'} visiting the office too.`:''} Their levels: ${SK.map(k=>k+' '+lv(xp[k])).join(', ')}.]`};
const err=(k,pose,x,z,ry,fn,t=4)=>{CL.task={x,z,ry,pose,fn,t}};
const DO={follow(){CL.mode='follow'},stay(){CL.mode='stay'},desk(){CL.mode='desk'},lights_on(){setNight(false)},lights_off(){setNight(true)},wave(){mood('wave',3)},dance(){mood('dance',7)},
  coffee(){err(0,'sip',-11.4,-7.65,PI,()=>beep(240,.2,'sine',420),6)},can(){err(0,'idle',-11.7,-5.3,-PI/2,()=>{wob[0].v+=3;thud(.7,70);dropCan()},1.5)},couch(){err(0,'hips',6,-4.7,-PI/2,null,8)},
  elevator(){err(0,'idle',-12.1,-.3,-PI/2,()=>{dT=5;beep(880,.5,'sine')},4)},copy(){err(0,'type',11.6,4.9,PI/2,()=>{copT=1.6;wob[1].v+=.8;beep(110,1.4,'sine',150)},2.2)},hoodie(v){const k=Object.keys(HO).find(k=>k.toLowerCase()===String(v||'').trim().toLowerCase());if(k)wear(k)}};
let moodT;function mood(p,s){if(CL.mode==='desk')CL.mode='stay';CL.mood=p;clearTimeout(moodT);moodT=setTimeout(()=>CL.mood=null,s*1000)}
const TAG=/\[\[(do|xp):\s*([a-z_]+)(?::([^\]]*))?\]\]/gi, clean=s=>s.replace(/<tv>[\s\S]*?(<\/tv>|$)/gi,'').replace(/<t?v?$/i,'').replace(TAG,'').replace(/\[\[[^\]]*\]?$|\[$/,'').replace(/ {2,}/g,' ').replace(/\n{3,}/g,'\n\n').trim();
const line=(c,s)=>{const p=document.createElement('p');p.className=c;p.dataset.n=nick(who)+': ';p.textContent=s;$('log').append(p);$('log').scrollTop=1e6;return p};
function redraw(){$('log').textContent='';if(!turns.length)line('cl',who===CL?'Hey. Everyone else is pretending to work. What is up?':pick(...who.o.l));let was=0;for(const m of turns){if(m.at&&m.at-was>36e5)line('day',dayTime(m.at));was=m.at||was;line(m.role==='user'?'me':'cl',m.role==='user'?m.said:clean(m.content))}const j=J();if(j){shown=full=j.full;lineEl=line('cl',full||'...')}else{lineEl=null;flag(who)}sync();$('log').scrollTop=1e6}
const nick=n=>n===G?'Security':n===CL?AIN():n.o.n, flag=(n,t)=>n.u.label='Talk to '+(n===G?'security':nick(n))+(t?` (${t})`:BIO[n.o.n]?' about '+BIO[n.o.n][0]:'');
const J=()=>{const j=jobs[who.o.n];return j&&j.c.turns===turns?j:null}; // what they are doing in the chat on screen
function chat(on,n=CL,away=false){ if(!playing)return;if(on){who=n;turns=open(n.o.n).turns;lineEl=null}else inbox(false);far=on&&away;talking=on;tvOn=null;document.body.classList.toggle('talking',on);$('chat').hidden=!on;keys.clear();runK=false;stick=null;$('stick').style.display='none';
  if(on){unlock();P.busy=null;P.posed=null;redraw();brain();WEB?bring():$('q').focus({preventScroll:true});if(far)return;if(n===CL&&Math.hypot(CL.x-P.x,CL.z-P.z)>2.6&&CL.mode==='desk')CL.mode='follow';if((n!==CL||CL.mode==='desk')&&!P.sit)yawT=yaw+wrap(Math.atan2(n.x-P.x,n.z-P.z)+PI+.95-yaw);beep(n===CL?420:rnd(150,220),.07,'sine')}
  else{$('q').blur();$('c').focus()} }
// what the person in front of you is doing right now, and anything they need a yes for
function sync(){ const j=J(),a=j?.asks[0],other=!j&&jobs[who.o.n];$('q').disabled=$('send').disabled=!!other;$('q').placeholder=other?nick(who)+' is finishing another chat first':who===CL?'Say something':who===G?'Say something to security':`Ask ${who.o.n} about ${BIO[who.o.n][0]}`;$('send').hidden=!!j;$('stop').hidden=!j;$('step').textContent=j&&!a?j.step||(j.full?'':'Thinking'):'';$('step').hidden=!$('step').textContent;$('okbox').hidden=!a;if(a&&$('okbox').dataset.id!==a.id){$('okbox').dataset.id=a.id;$('okT').textContent=`${nick(who)} wants to ${a.what}`;$('okW').textContent=a.why;$('okF').textContent=a.full}if(!a)$('okbox').dataset.id='';$('log').scrollTop=1e6;rows() }
const answer=ok=>{const j=J(),a=j?.asks.shift();if(a)post('/answer',{who:j.n.o.n,id:a.id,ok}).catch(()=>{});flag(who,'working');sync();$('q').focus()};
$('yes').onclick=()=>answer(true);$('no').onclick=()=>answer(false);
$('stop').onclick=()=>{const j=J();if(j)LOCAL?post('/stop',{who:who.o.n}).catch(()=>{}):j.ctl.abort();$('q').focus()};
// Claude or GPT: everyone switches together, and an open chat carries on with the new one
let has={};
function brain(){ $('via').textContent=LOCAL?(AI==='gpt'?'GPT through Codex':'Full Claude Code')+', on your plan':'Claude, on your plan';$('swap').textContent='Switch to '+(AI==='gpt'?'Claude':'GPT');$('swap').hidden=!LOCAL||!has[AI==='gpt'?'claude':'gpt'];$('call').textContent='Talk to '+AIN();$('helpT').textContent=AIN();flag(CL);const o=[...$('newWith').options].find(o=>o.value==='Claude');if(o)o.textContent=AIN() }
$('swap').onclick=async()=>{const to=AI==='gpt'?'claude':'gpt';let r=0;try{r=(await post('/ai',{ai:to})).status}catch(e){}if(r===409)return say('Someone is still working. Switch when they are done.');if(r!==200)return say('That did not work. Try again.');AI=to;brain();if(talking)redraw();say(`Everyone thinks with ${AIN()} now.`)};
$('call').onclick=()=>chat(!talking);$('bye').onclick=()=>{chat(false);lock()};
$('fresh').onclick=()=>{fresh(who.o.n);chat(true,who,far)};
const SORRY={not_granted:'You said no to the permission box, so I cannot talk here. Reload if you change your mind.',sampling_disabled:'Claude is turned off for this account.',rate_limited:'I need a breather. We hit a usage limit. Try again in a bit.',session_expired:'You got signed out of Claude. Sign in again and come back.',refused:'I would rather not get into that one.',lost:'The office restarted while I was on that. Ask me again.',offline:LOCAL?'The office line is down. In Terminal run: cd ~/github/qazi-office-game && npm start. Then talk to me again, no need to reload.':'I cannot reach Claude from this page. Open it at claude.ai while signed in.'};
const HD={'content-type':'application/json','x-night-shift':'1'},post=(u,b)=>fetch(u,{method:'POST',headers:HD,body:JSON.stringify(b)});
if(LOCAL)fetch('/ai',{headers:HD}).then(r=>r.json()).then(j=>{AI=j.ai==='gpt'?'gpt':'claude';has=j.has||{};brain();if(talking)redraw()}).catch(()=>{});
// The office server does the work, this only listens. Reload or lose the line and it catches up from the start of the answer.
async function viaCli(j,list,started,onText){ const k=j.n.o.n;if(!started){const r=await post('/talk',{who:k,chat:j.c.id,system:RULES(j.n),turn:j.c.turns.at(-1)}).catch(()=>0);if(r?.status===409)throw{code:'cli',say:'Still on the last thing. Is the office open in another tab?'};if(!r?.ok)throw{code:'offline'}}
  let text='';for(let miss=0;miss<6;miss++){ if(miss)await new Promise(r=>setTimeout(r,1200));let res;try{res=await fetch('/listen?who='+k,{headers:HD,signal:j.ctl.signal})}catch(e){if(j.dead)throw{code:'cancelled'};continue}if(!res.ok)throw{code:'lost',text};miss=0;text='';j.asks=[];
    const rd=res.body.getReader(),dec=new TextDecoder();let buf='';try{for(;;){const q=await rd.read();if(q.done)break;buf+=dec.decode(q.value,{stream:true});const l=buf.split('\n');buf=l.pop();for(const s of l)if(s){const m=JSON.parse(s);
      if(m.t){text+=m.t;if(m.t.trim())j.step='';onText(text)}if(m.step)j.step=m.step;if(m.ask){j.asks.push(m.ask);j.rang=false}if(m.answered)j.asks=j.asks.filter(a=>a.id!==m.answered);if(m.done||m.error){post('/got',{who:k}).catch(()=>{});if(m.error)throw{code:'cli',say:m.error,text};if(m.stopped)throw{code:'cancelled',text};if(!text)throw{code:'cli',say:'I had nothing to say. Try me again.'};return text}}
      if(j.asks.length&&!j.rang){j.rang=true;flag(j.n,'needs your OK');beep(660,.12,'sine');if(!talking||who!==j.n)say(nick(j.n)+' needs your OK for something.',5000)}if(talking&&who===j.n)sync()}}catch(e){if(e.code&&typeof e.code==='string')throw e;if(j.dead)throw{code:'cancelled'}} }
  throw{code:'offline',text} }
async function ask(said,n=who,started,c=open(n.o.n)){ const k=n.o.n,mine=c.turns,here=()=>talking&&who===n&&turns===mine,msg=started?mine.at(-1):{role:'user',said,content:scene(n)+'\n'+said,at:Date.now()},j=jobs[k]={n,c,full:'',step:'',asks:[],next:'',ctl:new AbortController()};if(!started){mine.push(msg);c.last=msg.at;H.set(c.id,c);keep()}flag(n,'working');
  if(here()){if(!started)line('me',said);shown=full='';lineEl=line('cl','...');sync()}
  const show=s=>{j.full=s;if(who===n&&turns===mine&&lineEl)full=s};
  try{ let text;const list=mine.slice(-30).map(({role,content})=>({role,content}));while(list[0].role!=='user')list.shift();const on=s=>{if(!j.dead){const was=j.full;show(clean(s));if(!was&&here())sync()}};
    if(LOCAL)text=await viaCli(j,list,started,on);else{const sample=await sampleP;if(!sample)throw{code:'offline'};text=(await sample([{role:'user',content:RULES(n)},...list],{cache:false,signal:j.ctl.signal,onText:({text})=>on(text)})).text}
    if(j.dead)return;mine.push({role:'assistant',content:text,at:Date.now()});showTv(text,here()&&!far);show(clean(text)||'...');for(const m of text.matchAll(TAG))m[1].toLowerCase()==='xp'?gain(m[2],m[3]):DO[m[2].toLowerCase()]?.(m[3]) }
  catch(e){ if(j.dead)return;const kept=e.text&&clean(e.text);if(kept)mine.push({role:'assistant',content:e.text,at:Date.now()});else mine.splice(mine.indexOf(msg),1);show(e.code==='cancelled'?kept||'Okay, never mind.':(kept?kept+'\n':'')+(e.say||SORRY[e.code]||'Lost my train of thought. Say that again?')) }
  finally{ if(!j.dead){delete jobs[k];c.last=Date.now();if(!mine.length)H.delete(c.id);keep();flag(n);if(here())sync();else{c.news=true;if(talking)sync();flag(n,'has an answer');say(nick(n)+' has an answer for you.',5000);beep(523,.12,'sine',784)}if(j.next)setTimeout(()=>{if(here())redraw();ask(j.next,n,false,c)},here()?900:0)} } }
$('ask').onsubmit=e=>{e.preventDefault();const s=$('q').value.trim(),j=J();if(!s||!j&&jobs[who.o.n])return;$('q').value='';if(j){j.next+=(j.next?'\n':'')+s;$('log').insertBefore(line('me',s+' (up next)'),lineEl);return}if(lineEl&&shown.length<full.length)lineEl.textContent=full;ask(s)};
// pick up whatever people were still doing when the page was reloaded
async function catchUp(){ if(!LOCAL)return;const l=await fetch('/jobs',{headers:HD}).then(r=>r.json()).catch(()=>[]);for(const q of l){const n=ALL.find(n=>n.o.n===q.who),c=H.get(q.chat);if(n&&c?.turns.at(-1)?.role==='user')ask('',n,true,c);else{if(c)c.news=true;post('/got',{who:q.who}).catch(()=>{})}} }
$('chat').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')chat(false)});
function speak(dt){ if(!lineEl||shown.length>=full.length)return;mouth+=dt*Math.max(55,(full.length-shown.length)*1.6);const k=Math.floor(mouth);if(!k)return;mouth-=k;const was=shown.length;shown=full.slice(0,was+k);lineEl.textContent=shown;const L=$('log');if(L.scrollHeight-L.scrollTop-L.clientHeight<70)L.scrollTop=1e6;if((was/4|0)!==(shown.length/4|0)&&/\w/.test(shown.slice(-1)))beep(rnd(230,330)*(who===CL?1:.72+.05*(W.indexOf(who)+1)),.018,'sine');who.sv+=.35 }
/* ---------- the TV ---------- */
let tvOn=null;const tvC=document.createElement('canvas');tvC.width=1280;tvC.height=720;const tvT=new T.CanvasTexture(tvC);tvT.colorSpace=T.SRGBColorSpace;tvT.anisotropy=8;
const nearTv=()=>TVS.reduce((a,b)=>Math.hypot(P.x-a.x,P.z-a.z)<=Math.hypot(P.x-b.x,P.z-b.z)?a:b);
function short(n,c){const a=Math.abs(n),f=(v,s)=>(+v.toFixed(v<10?2:v<100?1:0)).toLocaleString('en-US')+s;return(n<0?'-':'')+(c.prefix||'')+(a>=1e9?f(a/1e9,'B'):a>=1e6?f(a/1e6,'M'):a>=1e3?f(a/1e3,'K'):f(a,''))+(c.suffix||'')}
function readTv(s){ const m=[...s.matchAll(/<tv>([\s\S]*?)<\/tv>/gi)].pop();if(!m)return null;try{const c=JSON.parse(m[1].replace(/^\s*```(json)?|```\s*$/g,'')),L=c.labels.slice(0,12).map(v=>String(v).slice(0,14)),S=c.series.slice(0,3).map(s=>({name:String(s.name||'').slice(0,26),v:s.values.slice(0,L.length).map(Number)}));
  if(!L.length||!S.length||S.some(s=>s.v.length!==L.length||s.v.some(v=>!Number.isFinite(v))))throw 0;return{title:String(c.title||'').slice(0,60),kind:c.kind==='bar'?'bar':'line',prefix:String(c.prefix||'').slice(0,4),suffix:String(c.suffix||'').slice(0,6),L,S,note:String(c.note||'').slice(0,240)}}catch(e){return 0} }
function drawTv(c){ const x=tvC.getContext('2d'),W=1280,H=720,F=(s,w=500)=>x.font=`${w} ${s}px Barlow,"Helvetica Neue",Arial,sans-serif`,COL=['#f2a24b','#6db7e3','#93cf6e'];x.fillStyle='#131c26';x.fillRect(0,0,W,H);x.textBaseline='alphabetic';
  x.fillStyle='#f3ead6';let ts=50;do F(ts,700);while(x.measureText(c.title).width>W-96&&(ts-=2)>28);x.fillText(c.title,48,78);
  let y0=112;if(c.S.length>1){F(26,600);let lx=48;c.S.forEach((s,i)=>{x.fillStyle=COL[i];x.fillRect(lx,104,22,22);x.fillStyle='#d5dde4';x.fillText(s.name,lx+32,124);lx+=x.measureText(s.name).width+72});y0=150}
  F(23);const words=c.note.split(/\s+/),N=[];let w='';for(const q of words){if(x.measureText(w+' '+q).width>W-96){N.push(w);w=q}else w=w?w+' '+q:q}if(w)N.push(w);N.length=Math.min(N.length,2);x.fillStyle='#9fb0bf';N.forEach((l,i)=>x.fillText(l,48,H-30-(N.length-1-i)*29));
  const all=c.S.flatMap(s=>s.v),lo0=Math.min(0,...all),hi0=Math.max(0,...all)||(lo0<0?0:1),raw=(hi0-lo0)/4,p=10**Math.floor(Math.log10(raw)),st=[1,2,2.5,5,10].map(k=>k*p).find(k=>k>=raw*.999),lo=Math.floor(lo0/st+1e-9)*st,hi=Math.ceil(hi0/st-1e-9)*st;
  F(23);const T0=y0+44,B=H-78-N.length*29,xl=66+Math.max(...[lo,hi,hi-st].map(v=>x.measureText(short(v,c)).width)),xr=W-56,Y=v=>B-(v-lo)/(hi-lo)*(B-T0),sw=(xr-xl)/c.L.length,X=i=>xl+sw*(i+.5);
  for(let v=lo;v<=hi+st/2;v+=st){x.strokeStyle=Math.abs(v)<st/9?'#6b7d8d':'#2a3745';x.lineWidth=2;x.beginPath();x.moveTo(xl,Y(v));x.lineTo(xr,Y(v));x.stroke();x.fillStyle='#9fb0bf';x.textAlign='right';x.fillText(short(Math.abs(v)<st/9?0:v,c),xl-14,Y(v)+8)}
  x.textAlign='center';const ev=Math.max(...c.L.map(l=>x.measureText(l).width))>sw-10?2:1;c.L.forEach((l,i)=>{if(i%ev===0){x.fillStyle='#c3cfd9';x.fillText(l,X(i),B+34,sw*ev-6)}});
  const tag=(v,i,k)=>{x.fillStyle=COL[k];F(25,700);x.fillText(short(v,c),clamp(X(i),xl+30,xr-24),Y(v)+(v<0?32:-16))};
  if(c.kind==='bar'){const bw=Math.min(90,sw*.76/c.S.length);c.S.forEach((s,k)=>s.v.forEach((v,i)=>{x.fillStyle=COL[k];const bx=X(i)+(k-c.S.length/2)*bw;x.fillRect(bx+1,Math.min(Y(v),Y(0)),bw-2,Math.max(2,Math.abs(Y(v)-Y(0))));if(c.S.length===1)tag(v,i,k)}))}
  else c.S.forEach((s,k)=>{x.strokeStyle=COL[k];x.lineWidth=7;x.lineJoin=x.lineCap='round';x.beginPath();s.v.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.stroke();const e=s.v.length-1;for(const i of c.S.length===1?[0,e]:[e]){x.fillStyle=COL[k];x.beginPath();x.arc(X(i),Y(s.v[i]),10,0,7);x.fill();if(i||e)tag(s.v[i],i,k)}});
  x.textAlign='left';tvT.needsUpdate=true;tvM.map=tvT;tvM.needsUpdate=true }
function showTv(text,look=true){ const c=readTv(text);if(c===null)return;if(!c)return say('The TV did not get that one. Ask again.',3600);drawTv(c);try{localStorage.setItem('nightshift-tv',JSON.stringify(c))}catch(e){}if(look)tvOn=nearTv();thud(.3,300);beep(330,.25,'sine',660) }
TVS.forEach((v,i)=>use(v.x+Math.sin(v.ry)*(i?1.5:.95),v.z+Math.cos(v.ry)*(i?1.5:.95),i?1.3:1.5,'Look at the TV',()=>{tvOn=tvOn?null:v}).who=2);
(document.fonts?.ready||Promise.resolve()).then(()=>{try{const c=JSON.parse(localStorage.getItem('nightshift-tv'));if(c)drawTv(c)}catch(e){}});
/* ---------- mouse look. Takes the cursor while you walk; if the page is not allowed to, moving the mouse still looks around ---------- */
let hover=false,edge=0;const locked=()=>document.pointerLockElement===$('c'),looking=()=>playing&&!talking&&(locked()||hover),anyOpen=()=>$('menu').open||$('stats').open||$('pal').open||!$('shout').hidden;
function lock(){ if(!playing||talking||anyOpen()||locked()||document.body.classList.contains('touch'))return;try{const p=$('c').requestPointerLock?.();p?p.catch?.(()=>hover=true):$('c').requestPointerLock||(hover=true)}catch(e){hover=true} }
function unlock(){ edge=0;if(locked())document.exitPointerLock() }
document.addEventListener('pointerlockchange',()=>{if(locked()){hover=false;drag=null}});document.addEventListener('pointerlockerror',()=>hover=true);
document.addEventListener('mousemove',e=>{ if(!looking()||drag||document.body.classList.contains('touch'))return;if(!locked()){if(e.target!==$('c')){edge=0;return}const f=e.clientX/innerWidth;edge=f<.1?(f-.1)*10:f>.9?(f-.9)*10:0}const k=locked()?1:1.6;yawT-=clamp(e.movementX,-150,150)*.0026*k;elT=clamp(elT+clamp(e.movementY,-150,150)*.002*k,-.3,.7);rest=2.5;tvOn=tvOn&&Math.abs(e.movementX)>40?null:tvOn });
document.addEventListener('mouseleave',()=>edge=0);

/* ---------- v0 levels. Claude decides what a chat was worth; XP only ever goes up, so saves merge by taking the higher number ---------- */
const SK=['ideation','content','business','finance','building','fitness'], Cap=k=>k[0].toUpperCase()+k.slice(1), xp=Object.fromEntries(SK.map(k=>[k,0])), at=n=>25*n*(n-1), lv=x=>Math.floor((1+Math.sqrt(1+x*.16))/2), total=()=>SK.reduce((a,k)=>a+xp[k],0);
const mergeXp=o=>{for(const k of SK){const n=+o?.[k];if(n>xp[k]&&n<1e9)xp[k]=Math.floor(n)}showLv()};
let slot=null;const store=(async()=>{ if(LOCAL){const get=await fetch('/save',{headers:{'x-night-shift':'1'}}).catch(()=>0);if(get?.ok){mergeXp(await get.json());slot=()=>fetch('/save',{method:'POST',headers:{'content-type':'application/json','x-night-shift':'1'},body:JSON.stringify(xp)})}}
  else{const[db,user]=await Promise.all(['db','user'].map(n=>window.claude?.use?.(n)));if(!db||!user)return;const doc=db.doc('data/users/'+await user.id()+'/levels'),s=await doc.get();if(s.exists)mergeXp(s.data());slot=()=>doc.set({...xp})} })().catch(()=>{});
async function saveXp(){try{localStorage.setItem('nightshift-xp',JSON.stringify(xp))}catch(e){}clearTimeout(saveT);saveT=setTimeout(()=>saving=saving.then(async()=>{await store;try{await slot?.()}catch(e){}}),400)}
let saveT,saving=Promise.resolve(); // one save at a time
function gain(k,n){ k=String(k).toLowerCase();n=Math.min(30,Math.max(0,Math.round(+n)||0));if(!SK.includes(k)||!n)return;const a=lv(xp[k]),A=lv(total());xp[k]+=n;const b=lv(xp[k]),B=lv(total());showLv();saveXp();
  pop(`+${n} ${Cap(k)}`);if(b>a)pop(`${Cap(k)} level ${b}`,1);if(B>A)pop(`You are level ${B}`,1) }
const pops=[];function pop(t,big){pops.push([t,big]);if(pops.length===1)nextPop()}
function nextPop(){ const[t,big]=pops[0],e=$('pop');e.textContent=t;e.className='';void e.offsetWidth;e.className=big?'on big':'on';if(big){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.2,'triangle'),i*95));if(!P.sit){P.busy={kind:'dance',t:2.4};P.sv=3}}else beep(740,.12,'sine',990);setTimeout(()=>{e.className='';pops.shift();if(pops.length)nextPop()},big?2300:1300) }
function showLv(){ const T=total(),L=lv(T);$('lvl').textContent='Level '+L;$('stT').textContent='Level '+L;$('bars').replaceChildren(...SK.map(k=>{const n=lv(xp[k]),d=document.createElement('div');d.className='sk';d.innerHTML='<b></b><span></span><i><u></u></i>';d.children[0].textContent=Cap(k);d.children[1].textContent=`Level ${n}, ${at(n+1)-xp[k]} XP to go`;d.querySelector('u').style.width=(xp[k]-at(n))/(at(n+1)-at(n))*100+'%';return d})) }
$('lvl').onclick=()=>{unlock();showLv();keys.clear();$('stats').showModal()};$('stOk').onclick=()=>{$('stats').close();$('c').focus();lock()};
try{mergeXp(JSON.parse(localStorage.getItem('nightshift-xp')||'{}'))}catch(e){showLv()}

function pick(...a){return a[Math.random()*a.length|0]}
function sitAt(o){if(o.by)return say('Taken.');o.by=P;P.busy=null;P.sit={x:o.sx,y:o.y,z:o.sz,ry:o.ry,ex:o.x,ez:o.z,o};P.vx=P.vz=P.vy=0;thud(.25,110);yawT=yaw+wrap(o.ry+PI+(o.p==='type'?.75:.0)-yaw)}
/* a can rolls out of the vending machine, kick it around */
const cans=[],canC=['#b8281c','#3f6b8f','#4c7a3d','#d99a2b'];
function dropCan(){let b=cans.length<8?null:cans.shift();if(!b){const m=new T.Group();const c=cyl(canC[cans.length%4],.055,.055,.17,0,-.085,0,m,14);c.rotation.z=0;cyl(METAL,.05,.05,.18,0,-.09,0,m,14);bakeAll(m);m.rotation.order='YXZ';S.add(m);b={m}}Object.assign(b,{x:-11.95,y:.3,z:-5.2+rnd(-.2,.2),vx:rnd(1.2,2.6),vy:.6,vz:rnd(-.9,.9),r:0});cans.push(b);say(pick('Free can.','It was stuck since 2019.','You did not even want one.'))}

/* ---------- sound ---------- */
let AC,snd=true,rainG,humG; const ac=()=>{if(!snd)return null;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();room()}if(AC.state==='suspended')AC.resume()}catch(e){}return AC};
let noiseB;function room(){const n=AC.sampleRate*4;noiseB=AC.createBuffer(1,n,AC.sampleRate);const d=noiseB.getChannelData(0);let b=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;b=b*.96+w*.04;d[i]=w*.35+b*2.2+(Math.random()<.0009?rnd(-1,1)*1.6:0)}
  const s=AC.createBufferSource();s.buffer=noiseB;s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;rainG=AC.createGain();rainG.gain.value=0;s.connect(f).connect(rainG).connect(AC.destination);s.start();
  humG=AC.createGain();humG.gain.value=0;for(const[q,v]of[[60,.5],[120,.35],[240,.06]]){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=q;g.gain.value=v;o.connect(g).connect(humG);o.start()}humG.connect(AC.destination)}
function beep(f,d=.12,type='triangle',to){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d+.08);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.1)}
function thud(v,f,d=.09){const a=ac();if(!a||!noiseB)return;const s=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime;s.buffer=noiseB;q.type='lowpass';q.frequency.value=f*4;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q).connect(g).connect(a.destination);s.start(t,rnd(0,3));s.stop(t+d+.02)}
$('snd').onclick=e=>{snd=!snd;e.target.textContent=snd?'Sound on':'Sound off';e.target.setAttribute('aria-pressed',snd);if(snd)ac();else AC?.suspend();$('c').focus()};

/* ---------- hoodies ---------- */
const HO={Mustard:'#c9962f',Navy:'#34507a',Forest:'#3f6b45',Rust:'#a3472a'};let ho0='Mustard';const hoodC=new T.Color(HO.Mustard);
function wear(h){ho0=HO[h]?h:ho0;hoodC.set(HO[ho0]);for(const b of $('hood').children)b.setAttribute('aria-pressed',b.textContent===ho0)}
$('hood').innerHTML=Object.entries(HO).map(([n,c])=>`<button type="button" style="--s:${c}">${n}</button>`).join('');wear();
$('hood').onclick=e=>{if(e.target.matches('button')){wear(e.target.textContent);thud(.2,160)}};$('done').onclick=()=>{$('menu').close();lock()};$('menu').addEventListener('close',()=>{keys.clear();$('c').focus()});

/* ---------- day and night ---------- */
let night=true,nk=1,copT=0,dT=0;
function setNight(n,talk){night=n;$('lit').textContent=n?'Lights on':'Lights off';$('lit').setAttribute('aria-pressed',!n);winM.map=n?cityN:cityD;winX.map=n?cityM:cityD;thud(.45,90);if(talk)say(n?'Much better.':'Bright. Regrettable.')}
$('lit').onclick=()=>{ac();setNight(!night,1);$('c').focus()};winM.map=cityN;winX.map=cityM;

/* ---------- input ---------- */
const keys=new Set(),MV={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
let runK=false,playing=false,yaw=0,yawT=0,el=.06,elT=.06,zoom=1,stick=null,drag=null,near=null,sayT,rest=0;
function say(t,ms=2600){$('say').textContent=t;$('say').classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>$('say').classList.remove('on'),ms)}
function go(){if(playing)return;playing=true;document.body.classList.add('playing');$('c').focus();ac();beep(620,.35,'sine');P.ry=PI/2;yawT=-PI/2;elT=.17;G.wait=.6;W.forEach((n,i)=>{if(!n.seat)n.wait=.4+i*.9});setTimeout(()=>!talking&&!NET.mode&&say(WEB?'Everyone here can think with your own Claude or GPT. Go bother someone.':`Everyone here is ${AIN()} under the hood. Go bother someone.`,4800),1600)}
$('go').onclick=()=>{go();lock()};
addEventListener('keydown',e=>{if(anyOpen())return;if(tvOn&&(MV[e.code]||e.code==='Escape'))tvOn=null;if(e.code==='KeyT'&&playing&&!e.repeat&&!e.metaKey&&!e.ctrlKey){e.preventDefault();return chat(!talking)}if(e.code==='KeyC'&&playing&&!talking&&!WEB&&!e.repeat&&!e.metaKey&&!e.ctrlKey){e.preventDefault();return inbox(true)}if(e.code==='KeyL'&&playing&&!e.repeat&&!e.metaKey&&!e.ctrlKey){e.preventDefault();return $('lvl').click()}if(e.key==='Shift')runK=true;if(e.code==='KeyQ'&&!e.repeat)strike();const b=e.target.closest?.('button');if(MV[e.code]||e.code==='Space'){if(b&&e.code==='Space')return;e.preventDefault();if(!playing)return go();if(e.code==='Space'&&!e.repeat)jump();keys.add(e.code)}else if((e.code==='KeyE'||(e.code==='Enter'&&!b))&&!e.repeat&&playing)doAct()});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.key==='Shift')runK=false});addEventListener('blur',()=>{keys.clear();runK=false;stick=null;$('stick').style.display='none'});
const cv=$('c');
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&playing&&!talking){cv.focus();if(tvOn)tvOn=null;else if(looking())doAct();return lock()}cv.setPointerCapture(e.pointerId);cv.focus();if(e.pointerType==='touch'){document.body.classList.add('touch');if(!playing)return go();if(!stick&&e.clientX<innerWidth*.5){stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};const s=$('stick');s.style.cssText=`display:block;left:${e.clientX}px;top:${e.clientY}px`;s.firstChild.style.transform='';return}}drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
cv.addEventListener('pointermove',e=>{if(stick?.id===e.pointerId){let x=(e.clientX-stick.x)/46,y=(e.clientY-stick.y)/46,l=Math.hypot(x,y);if(l>1){x/=l;y/=l}stick.dx=x;stick.dy=y;$('stick').firstChild.style.transform=`translate(${x*30}px,${y*30}px)`}else if(drag?.id===e.pointerId&&playing){yawT-=(e.clientX-drag.x)*.006;elT=clamp(elT+(e.clientY-drag.y)*.004,-.22,.62);drag.x=e.clientX;drag.y=e.clientY;rest=2.5}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(stick?.id===e.pointerId){stick=null;$('stick').style.display='none'}if(drag?.id===e.pointerId)drag=null});
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.0012),.45,1.7)},{passive:false});
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});$('jump').onclick=e=>{if(!e.detail)jump()};
for(const n of['pointerdown','pointerup','pointercancel','pointerleave'])$('run').addEventListener(n,e=>{e.preventDefault();runK=n==='pointerdown';$('run').classList.toggle('on',runK)});$('pose').onclick=()=>{strike();$('c').focus()};let pk=0;function strike(){if(!playing||P.sit||!P.gr)return;P.busy=null;P.posed=['hips','think','cross','wave','dance'][pk++%5];P.sv=1.5}
$('act').onclick=()=>{doAct();if(!$('menu').open)$('c').focus()};
function stand(){const s=P.sit;s.o.by=null;P.sit=null;P.x=s.ex;P.z=s.ez;P.y=0;P.vy=0;P.gr=true;P.sv=2}
function jump(){if(!playing)return;P.posed=null;P.busy=null;if(P.sit)return stand();if(P.air<.12&&P.vy<=.1){P.vy=5.6;P.gr=false;P.air=1;P.sv=4}}
function doAct(){if(P.sit)return stand();P.posed=null;near?.fn()}

/* ---------- physics ---------- */
function ground(e){let y=0;for(const k of cols)if(k.y1<=e.y+.3&&k.y1>y&&hits(k,e.x,e.z,-.02))y=k.y1;return y}
const solid=(k,e)=>k.y1>e.y+.3&&k.y0<e.y+1.75;
function move(e,dt){ e.hit=false;
  for(const a of['x','z']){const o=e[a],n=clamp(o+e['v'+a]*dt,a==='x'?-12.6:-8.6,a==='x'?12.6:8.6);let h=null;for(const k of cols)if(solid(k,e)&&hits(k,a==='x'?n:e.x,a==='z'?n:e.z,e.r)&&!hits(k,e.x,e.z,e.r)){h=k;break}if(h){e['v'+a]*=.2;e.hit=true}else e[a]=n}
  for(const k of cols)if(k.r&&solid(k,e)){const dx=e.x-k.x,dz=e.z-k.z,d=Math.hypot(dx,dz)||1,q=k.r+e.r;if(d<q+.03&&e.hit){const s=Math.sign(dx*e.vz-dz*e.vx)||1;e.x+=(-dz/d*s*1.6+dx/d*.6)*dt;e.z+=(dx/d*s*1.6+dz/d*.6)*dt}}
  e.vy-=18*dt;const g=ground(e);e.y+=e.vy*dt;if(e.y>1.25&&e.vy>0){e.y=1.25;e.vy=0}
  if(e.y<=g&&e.vy<=0){const hard=-e.vy;e.y=g;if(!e.gr&&hard>2){e.sv=-hard*.5;thud(.35,90)}e.vy=0;e.gr=true;e.air=0}else if(e.y>g+.02){e.gr=false;e.air+=dt} }
const v0=()=>Math.hypot(P.vx,P.vz);
function turn(a,b,t){return a+wrap(b-a)*Math.min(1,t)}

/* ---------- frame: draw to a buffer, then ink the edges and grade it ---------- */
const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)});
const PS=new T.Scene(),PC=new T.OrthographicCamera(-1,1,1,-1,0,1),PM=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{c:{value:rt.texture},d:{value:rt.depthTexture},px:{value:new T.Vector2()},nf:{value:new T.Vector2(cam.near,cam.far)},n:{value:1},t:{value:0},ex:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D c,d;uniform vec2 px,nf;uniform float n,t,ex;
 float iz(vec2 p){float z=texture2D(d,p).r;return 1./nf.x-z*(1./nf.x-1./nf.y);}
 void main(){vec3 k=texture2D(c,v).rgb;float m=iz(v);
  float a=abs(iz(v+vec2(px.x,0.))+iz(v-vec2(px.x,0.))-2.*m),b=abs(iz(v+vec2(0.,px.y))+iz(v-vec2(0.,px.y))-2.*m);
  float e=smoothstep(.012,.05,max(a,b)/m)*smoothstep(26.,5.,1./m);k*=1.-e*.72;
  vec2 q=v-.5;k*=mix(1.,.36,smoothstep(.12,.62,dot(q,q)*1.75));k*=ex;
  k=(k*(2.51*k+.03))/(k*(2.43*k+.59)+.14);
  float l=dot(k,vec3(.3,.59,.11));k=mix(k,mix(vec3(l)*vec3(.86,.93,1.16),k,.88),n*(1.-smoothstep(0.,.35,l)));k*=mix(vec3(1.02,1.,.93),vec3(1.03,.99,.95),n);
  gl_FragColor=vec4(pow(clamp(k,0.,1.),vec3(1./2.2)),1.);gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;}`});
PS.add(new T.Mesh(new T.PlaneGeometry(2,2),PM));

let last=0,t=0,dist=5.4,tick0=0; const look=new T.Vector3(LX,1.12,LZ), camB=cols.filter(k=>!k.r&&!k.y0&&k.y1>2.2);
function tick(dt){ t+=dt;
  let ix=0,iz=0; if(playing){for(const k of keys)if(MV[k]){ix+=MV[k][0];iz+=MV[k][1]}if(stick){ix=stick.dx;iz=stick.dy}} const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}
  const s=Math.sin(yaw),c=Math.cos(yaw),wx=ix*c+iz*s,wz=-ix*s+iz*c,running=runK&&l>.2,sp=running?4.6:2.2;if(l>.2){P.posed=null;P.busy=null}if(P.busy&&(P.busy.t-=dt)<=0)P.busy=null;
  if(P.sit){if(l>.4)stand();else{const q=P.sit,k=1-Math.exp(-10*dt);P.x=lerp(P.x,q.x,k);P.z=lerp(P.z,q.z,k);P.y=lerp(P.y,q.y,k);P.ry=turn(P.ry,q.ry,10*dt);if(q.o.p==='type'&&Math.random()<dt*7)thud(.3,900,.025)}}
  else{const k=1-Math.exp(-(P.gr?11:5)*dt);P.vx=lerp(P.vx,wx*sp,k);P.vz=lerp(P.vz,wz*sp,k);if(l>.1)P.ry=turn(P.ry,Math.atan2(wx,wz),10*dt);if(playing)move(P,dt)}
  speak(dt);if(talking&&!far&&!P.sit&&v0()<.3){P.ry=turn(P.ry,Math.atan2(who.x-P.x,who.z-P.z),5*dt);const dx=P.x-who.x,dz=P.z-who.z,d=Math.hypot(dx,dz)||1;if(d<1.05&&!who.seat){const m=Math.min(1.05-d,1.2*dt),a=P.x+dx/d*m,b=P.z+dz/d*m;if(!shut(a,b,.28)){P.x=a;P.z=b}}}
  P.sv+=(-190*P.sq-13*P.sv)*dt;P.sq=clamp(P.sq+P.sv*dt,-.3,.3);const v=P.sit?0:Math.hypot(P.vx,P.vz),p0=P.ph;P.ph+=v*dt*(v>3?2.1:3);if(P.gr&&!P.sit&&v>.8&&(P.ph/PI|0)!==(p0/PI|0))thud(v>3?.5:.32,110,.08);
  you.ph=P.ph;you.sq=P.sq;you.pose=!playing?'wave':P.sit?(P.sit.o.p==='type'?'type':'idle'):P.busy?.kind||P.posed||'idle';
  {let b=3,m=null;if(playing)for(const n of ALL){const d=Math.hypot(n.x-P.x,n.z-P.z);if(d<b){b=d;m=n}}m?lookAt(you,P.ry,m.x-P.x,m.z-P.z):you.look=playing?Math.sin(t*.5)*.3:0}
  pose(you,dt,{w:clamp(v/2.2,0,1.2),up:!P.gr&&!P.sit,sit:!!P.sit,run:running&&v>2.8});me.position.set(P.x,P.y,P.z);me.rotation.y=P.ry;
  crowd(dt);friends(dt);
  near=null;if(talking);else if(P.sit)near={label:'Stand up'};else if(playing&&!P.busy){let best=9;for(const u of uses){const d=Math.hypot(P.x-u.x,P.z-u.z)/u.r+(u.who||0)*.12;if(d<1&&d<best&&P.y<.6&&los(P.x,P.z,u.x,u.z)){best=d;near=u}}}
  const lb=near?.label||'';if($('act').dataset.l!==lb){$('act').dataset.l=lb;$('act').hidden=!lb;$('act').lastChild.textContent=lb}
  for(const q of wob){q.v+=(-260*q.y-6*q.v)*dt;q.y+=q.v*dt;q.g.rotation.z=q.y*.35}
  for(const b of cans){b.vy-=14*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<.056){b.y=.056;b.vy=b.vy<-1?-b.vy*.35:0}for(const k of cols)if(!k.y0&&hits(k,b.x,b.z,.06)){b.x-=b.vx*dt;b.z-=b.vz*dt;if(hits(k,b.x+b.vx*dt,b.z,.06))b.vx*=-.6;else b.vz*=-.6;if(Math.hypot(b.vx,b.vz)>.8)beep(900,.03,'sine');break}
    const dx=b.x-P.x,dz=b.z-P.z,d=Math.hypot(dx,dz)||1;if(d<.36&&P.y<.3&&!P.sit){b.vx=dx/d*(1+v*1.3);b.vz=dz/d*(1+v*1.3);if(v>1)beep(1100,.04,'sine')}const f=1-.7*dt;b.vx*=f;b.vz*=f;const q=Math.hypot(b.vx,b.vz);b.r+=q*dt/.056;b.m.position.set(b.x,b.y,b.z);if(q>.05)b.m.rotation.y=Math.atan2(b.vx,b.vz);b.m.rotation.z=PI/2;b.m.rotation.x=b.r}
  dT=Math.max(0,dT-dt);const w=dT>.9&&dT<4.4?1:0;if(w!==dWant){dWant=w;thud(.3,60,.4)}dOpen=lerp(dOpen,w,1-Math.exp(-4*dt));for(const q of doors)q.g.position.z=-.3+q.s*(.425+dOpen*.8);
  copT=Math.max(0,copT-dt);copL.material.opacity=copT>0?.9:0;copL.position.x=.42-copT/1.6*.84;copL.scale.x=.12;

  // light
  nk=lerp(nk,night?1:0,1-Math.exp(-3*dt));if(Math.abs(nk-(night?1:0))<.003)nk=night?1:0;
  FX.forEach((f,i)=>{let k=lerp(f.day,f.night,nk);if(f.fl&&nk>.5&&!calm){f.a=(f.a||0)-dt;if(f.a<0){f.q=f.q===0?1:0;f.a=f.q?(Math.random()<.35?.07:rnd(5,14)):rnd(.04,.12)}if(f.q===0)k*=.25}if(i>12)k*=1+(calm?0:Math.sin(t*2.3+i*2)*.02);f.k=k;uni.uC.value[i].copy(f.c).multiplyScalar(k*2.6)});
  strips.forEach((q,i)=>stripM[i].color.set('#fff0d2').multiplyScalar(.1+q.f.k*1.25));
  sun.intensity=lerp(.95,.16,nk);sun.color.set('#ffe6c4').lerp(O3c.set('#93a6e8'),nk);hemi.intensity=lerp(.72,.36,nk);hemi.color.set('#ffe9cc').lerp(O3c.set('#8c9ad6'),nk);hemi.groundColor.set('#6a5442').lerp(O3c.set('#3a2c26'),nk);torch.intensity=lerp(4,34,nk);
  shadeM.color.set('#ffc277').multiplyScalar(lerp(.55,1.7,nk));for(const m of haloM)m.opacity=m.userData.o*nk;moonM.opacity=nk*.2;rainM.forEach((m,i)=>m.opacity=nk*.9);rainT[0].offset.y+=dt*.9;rainT[1].offset.y+=dt*.22;scrM.forEach(m=>m.color.setScalar(lerp(.8,1,nk)));winM.color.setScalar(lerp(1.05,.8,nk));winX.color.copy(winM.color);torchM.color.set('#fff3d0').multiplyScalar(lerp(.6,1.8,nk));
  if(rainG){rainG.gain.value=nk*.075;humG.gain.value=lerp(.02,.008,nk)}
  steam.forEach((h,i)=>{const k=(t*.35+i/3)%1;h.position.set(-11.4+Math.sin(t+i*2)*.02,1.15+k*.4,-8.48);h.scale.setScalar(.06+k*.16);h.material.opacity=(1-k)*.16});
  mHood.color.lerp(hoodC,1-Math.exp(-6*dt));
  if((tick0-=dt)<0){tick0=.3;for(let i=0;i<54;i++)if(Math.random()<.4)leds.setColorAt(i,O3c.set(Math.random()<.6?'#4dff8a':Math.random()<.5?'#ffb03a':'#0a120c'));leds.instanceColor.needsUpdate=true;const d=new Date();hM.rotation.z=-d.getMinutes()*PI/30;hH.rotation.z=-(d.getHours()%12+d.getMinutes()/60)*PI/6}
  {const a=Math.round(look.x*4)/4,b=Math.round(look.z*4)/4;sun.target.position.set(a,0,b);sun.position.set(a+2.4,12,b+2)}

  // camera: right behind you, pushed in by walls
  yawT-=edge*Math.abs(edge)*2.4*dt*(looking()&&!locked()?1:0);if(playing&&v>.5&&!drag&&!looking()){rest-=dt;const a=wrap(P.ry+PI-yawT);if(rest<0&&Math.abs(a)<2.3)yawT+=a*Math.min(1,dt*1.5*v/2.2)}
  yaw=lerp(yaw,yawT,1-Math.exp(-(drag||looking()?24:6)*dt));el=lerp(el,elT,1-Math.exp(-(looking()?24:6)*dt));const asp=innerWidth/innerHeight,fov=playing?clamp(50/Math.min(1,asp*1.15),50,68):clamp(46/Math.min(1,asp*.9),46,72);if(Math.abs(cam.fov-fov)>.1){cam.fov=lerp(cam.fov,fov,.12);cam.updateProjectionMatrix()}
  const ck=1-Math.exp(-(playing?9:20)*dt);look.lerp(O3.position.set(playing?P.x:LX,playing?P.y+(P.sit?1.15:1.42):1.12,playing?P.z:LZ),ck);
  const want=playing?4.3*zoom:5.5,hz=Math.cos(el),sy=Math.sin(yaw),cy=Math.cos(yaw),off=playing?lerp(.85,.3,clamp((dist-1)/2.6,0,1)):0,so=playing?Math.max(0,Math.min(off,ray(look.x,look.z,cy,-sy,off+.3,camB)-.3)):0,lx=look.x+cy*so,lz=look.z-sy*so;
  const free=playing?(ray(lx,lz,sy,cy,want*hz+.3,camB)-.3)/hz:want,mn=Math.min(want,2.3),g=clamp(Math.min(want,Math.max(free,mn)),.35,9);dist=g<dist?lerp(dist,g,1-Math.exp(-22*dt)):lerp(dist,g,1-Math.exp(-3*dt));
  cam.position.set(lx+sy*hz*dist,clamp(look.y+Math.sin(el)*dist+(playing?.35*clamp(1-(dist-1)/2.4,0,1):0),.25,2.82),lz+cy*hz*dist);cam.lookAt(lx,look.y+(playing?.12:0),lz);{const nr=dist-free<.02?.12:clamp(dist-free+.42,.12,Math.max(.12,dist-.5));if(Math.abs(nr-cam.near)>.004){cam.near=nr;cam.updateProjectionMatrix();PM.uniforms.nf.value.x=nr}}me.visible=dist>.8;for(const n of ALL)n.root.visible=!playing||Math.hypot(n.x-cam.position.x,n.z-cam.position.z)>1.15;
  if(tvOn){const v=tvOn,tn=Math.tan(cam.fov*PI/360),bar=talking?(document.body.classList.contains('touch')?-1:1):0,D=Math.max(v.h/(bar?.5:.8)/(2*tn),v.w*1.06/(2*tn*asp)),nx=Math.sin(v.ry),nz=Math.cos(v.ry),y=v.y-bar*D*tn*.44;cam.position.set(v.x+nx*D,y,v.z+nz*D);cam.lookAt(v.x,y,v.z);if(cam.near!==.12){cam.near=.12;cam.updateProjectionMatrix();PM.uniforms.nf.value.x=.12}const front=(x,z)=>{const d=(x-v.x)*nx+(z-v.z)*nz,s=Math.abs((x-v.x)*nz-(z-v.z)*nx);return d<D+.6&&s<v.w*.5+.7};me.visible=!front(P.x,P.z);for(const n of ALL)n.root.visible=!front(n.x,n.z)}
}
const O3c=new T.Color();
function size(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);const q=R.getDrawingBufferSize(new T.Vector2());rt.setSize(q.x,q.y);const k=Math.max(1,q.y/1000);PM.uniforms.px.value.set(k/q.x,k/q.y);cam.aspect=w/h;cam.updateProjectionMatrix();if(!playing)lineup()}
addEventListener('resize',size);size();
function draw(){PM.uniforms.n.value=nk;PM.uniforms.t.value=t%7;PM.uniforms.ex.value=lerp(.92,1.12,nk);R.setRenderTarget(rt);R.render(S,cam);R.setRenderTarget(null);R.render(PS,PC);tags()}
function loop(n){const dt=Math.min(.05,(n-last)/1000||.016);last=n;for(let r=dt;r>.0001;r-=1/60)tick(Math.min(r,1/60));draw();requestAnimationFrame(loop)}
function begin(d){if(d?.h){wear(d.h);if(d.d)setNight(false);if(d.p){go();P.x=d.p[0];P.z=d.p[1]}}$('load').remove();requestAnimationFrame(loop)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({h:ho0,d:!night,p:playing?[P.x,P.z]:null}));
hot?.ready?hot.ready(begin):begin(hot?.data);
window.office={get threads(){return Object.fromEntries(Object.entries(opened).map(([k,c])=>[k,c.turns]))},get H(){return H},inbox,showTv,TVS,set tvOn(v){tvOn=v},get tvOn(){return tvOn},get look(){return{yaw:yawT,el:elT,hover,locked:locked()}},CL,DO,xp,gain,chat,ask,get turns(){return turns},G,W,ALL,SP,P,uses,go,tick,draw,cam,R,S,cols,keys,shut,route,sitAt,setNight,set yaw(v){yaw=yawT=v},set el(v){el=elT=v}};
