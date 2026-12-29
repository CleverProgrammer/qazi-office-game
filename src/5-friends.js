
/* ---------- friends. Everyone runs their own copy with their own Claude. The copies only share the room: names, where people are,
   what they say to each other. Nothing from a friend ever reaches Claude or this computer, and no Claude chat is ever sent out.
   One player hosts, the rest connect to them directly (PeerJS introduces the computers to each other). ---------- */
const F=new Map(),NET={mode:null,code:'',peer:null,conns:new Map(),up:null,id:0,ids:0,tries:0,note:''},PK=['idle','hips','cross','think','type','sip','dance','wave'],HN=Object.keys(HO),MAX=8,ALPHA='abcdefghjkmnpqrstuvwxyz23456789';
const txt=(s,n)=>typeof s==='string'?s.slice(0,n*4).replace(/[\p{Cc}\p{Cf}\s]+/gu,' ').trim().slice(0,n):'', nm=s=>txt(s,16).replace(/[^\p{L}\p{N} .'-]/gu,'').trim()||'Someone', codeOf=s=>(String(s).toLowerCase().match(/(?<![a-z0-9])[a-z0-9]{4}(-[a-z0-9]{4}){2}(?![a-z0-9])/)||[''])[0];
const ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);v?sessionStorage.setItem(k,v):sessionStorage.removeItem(k)}catch(e){}}, ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
const myName=()=>nm($('myName').value), r2=v=>Math.round(v*100)/100;
// [x, y, z, facing, pose, sitting 1 + in the air 2 + running 4, look, hoodie, who they are talking to]
const mine=()=>[r2(P.x),r2(P.y),r2(P.z),r2(wrap(P.ry)),Math.max(0,PK.indexOf(you.pose)),(P.sit?1:0)|(!P.gr&&!P.sit?2:0)|(runK&&v0()>2.8?4:0),look0,HN.indexOf(ho0),talking?ALL.indexOf(who):-1];
const read=a=>Array.isArray(a)&&a.length===9&&a.every(Number.isFinite)?[clamp(a[0],-12.6,12.6),clamp(a[1],0,2),clamp(a[2],-8.6,8.6),clamp(a[3],-4,4),...[[4,PK.length-1],[5,7],[6,LOOKS.length-1],[7,HN.length-1]].map(([i,m])=>clamp(a[i]|0,0,m)),clamp(a[8]|0,-1,ALL.length-1)]:null;
const put=(c,o)=>{try{if(c?.open)c.send(o)}catch(e){}}, toAll=(o,but)=>{for(const c of NET.conns.values())if(c.pid&&c!==but)put(c,o)};

function friend(id,name,s){ let f=F.get(id);if(f&&f.look!==s[6]){drop(id,1);f=null}
  if(!f){const m=LM({color:HO[HN[s[7]]],side:2}),e=document.createElement('div');e.innerHTML='<p></p><b></b><i></i>';$('tags').append(e);f={g:player(s[6],m),m,e,look:s[6],x:s[0],y:s[1],z:s[2],ry:s[3],v:0,said:0};F.set(id,f);roster()}
  if(f.name!==name){f.name=name;f.e.children[1].textContent=name;roster()}f.s=s;f.m.color.set(HO[HN[s[7]]]);const n=ALL[s[8]];f.e.children[2].textContent=n?'talking to '+(n===G?'security':n.o.n):'' }
function drop(id){ const f=F.get(id);if(!f)return;F.delete(id);S.remove(f.g.root);f.g.root.traverse(q=>q.geometry!==SG&&q.geometry!==lidG&&q.geometry?.dispose());f.e.remove();roster() }
function friends(dt){ for(const f of F.values()){const s=f.s,g=f.g,k=1-Math.exp(-11*dt),x=f.x,z=f.z;if(Math.hypot(s[0]-x,s[2]-z)>4){f.x=s[0];f.z=s[2];f.v=0}else{f.x=lerp(x,s[0],k);f.z=lerp(z,s[2],k);f.v=lerp(f.v,Math.hypot(f.x-x,f.z-z)/dt,1-Math.exp(-12*dt))}f.y=lerp(f.y,s[1],k);f.ry=turn(f.ry,s[3],11*dt);
  const sit=s[5]&1,v=sit||f.v<.12?0:f.v;g.ph+=v*dt*(v>3?2.1:3);g.pose=PK[s[4]];lookAt(g,f.ry,P.x-f.x,P.z-f.z);pose(g,dt,{w:clamp(v/2.2,0,1.2),up:!!(s[5]&2),sit:!!sit,run:!!(s[5]&4)&&v>2.6});g.root.position.set(f.x,f.y,f.z);g.root.rotation.y=f.ry;g.root.visible=playing&&Math.hypot(f.x-cam.position.x,f.z-cam.position.z)>.9;if(f.said>0&&(f.said-=dt)<=0)f.e.children[0].textContent=''} }
const tv3=new T.Vector3();
function tags(){ for(const f of F.values()){tv3.set(f.x,f.y+(f.s[5]&1?1.75:2.12),f.z);const d=tv3.distanceTo(cam.position);tv3.project(cam);const on=playing&&!tvOn&&tv3.z<1&&Math.abs(tv3.x)<1.15&&d<13&&los(P.x,P.z,f.x,f.z);f.e.style.display=on?'':'none';if(on)f.e.style.transform=`translate(${((tv3.x+1)/2*innerWidth).toFixed(1)}px,${((1-tv3.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-100%)`} }
function heard(id,name,t,own){ const p=document.createElement('p'),b=document.createElement('b');b.textContent=own?'You':name;p.append(b,' '+t);$('party').append(p);while($('party').children.length>5)$('party').firstChild.remove();setTimeout(()=>p.remove(),14000);const f=F.get(id);if(f){f.e.children[0].textContent=t;f.said=4+t.length*.05}if(!own)beep(520,.06,'sine',640) }

/* connecting */
let lib;const loadPeer=()=>lib??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';s.integrity='sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu';s.crossOrigin='anonymous';s.onload=()=>ok(window.Peer);s.onerror=()=>{lib=null;no()};document.head.append(s)});
const oops=t=>{$('palE').textContent=t||'';if(t&&!playing)say(t,6000)}, peerId=c=>'night-shift-'+c;
// The link is the room. Whoever comes first holds it, everyone else connects to them, and when they leave the next one holds it.
let myRoom=''; // the room you opened yourself. Yours stays open until you close it
const own=()=>!!NET.code&&NET.code===myRoom;
function reset(){ const p=NET.peer;NET.peer=null;NET.up=null;NET.id=0;NET.conns.clear();clearTimeout(NET.again);for(const id of[...F.keys()])drop(id);p?.destroy() }
function close(why){ reset();NET.mode=null;NET.tries=0;NET.walk=NET.was=false;ss('ns-room','');$('shout').hidden=true;document.body.classList.remove('shouting');oops(why);if(why)say(why,6000);welcome(!playing&&!!door);ui() }
function inside(code){ const first=!NET.was;NET.tries=0;NET.note='';NET.was=true;ss('ns-room',code);ui();if(NET.walk&&!playing){if($('pal').open)$('pal').close();go();welcome(false)}return first }
const retry=(ms,why)=>{ if(NET.tries++>(NET.was?20:7))return close(why||'I could not get you in. Check your internet and try again.');const c=NET.code;reset();NET.again=setTimeout(()=>host(c),Math.min(ms*1.5**Math.max(0,NET.tries-2),15000)+Math.random()*700) }; // knocks less and less often: the matchmaker is a free public one and turns away anybody in a hurry
async function host(code){ let Peer;try{Peer=await loadPeer()}catch(e){return NET.was?retry(3000):close('I cannot reach the internet. Try again.')}
  if(NET.peer)return;const old=!!code;if(!old){const r=crypto.getRandomValues(new Uint8Array(12));code=[...r].map((b,i)=>(i&&i%4===0?'-':'')+ALPHA[b%ALPHA.length]).join('')}
  NET.mode='host';NET.code=code;NET.note=NET.was?'Lost them for a second. Trying again...':'Opening the doors...';oops();ui();const p=NET.peer=new Peer(peerId(code),{debug:0}),on=()=>NET.peer===p;
  p.on('open',()=>{if(on()&&inside(code)&&NET.walk)say('You are the first one here. They walk in when they open the same link.',7000)});p.on('disconnected',()=>on()&&setTimeout(()=>{if(on()&&p.disconnected&&!p.destroyed)p.reconnect()},2000));
  p.on('error',e=>{if(!on())return;if(e.type==='unavailable-id'){const c=NET.code;reset();return join(c)}if(NET.note)return retry(1500);if(!['network','disconnected','peer-unavailable','webrtc','socket-error','server-error','socket-closed'].includes(e.type))retry(1500)});
  p.on('connection',c=>{ if(!on())return c.close();let n=0,t0=0,last=0;const late=setTimeout(()=>c.pid||c.close(),10000),bye=()=>{clearTimeout(late);if(NET.conns.get(c.connectionId)!==c)return;NET.conns.delete(c.connectionId);if(c.pid){drop(c.pid);say(c.name+' went home.')}};
    if(NET.conns.size>=MAX-1){c.on('open',()=>{put(c,{k:'full'});setTimeout(()=>c.close(),500)});clearTimeout(late);return}NET.conns.set(c.connectionId,c);c.bye=bye;c.heard=performance.now();
    c.on('close',bye);c.on('error',bye);c.on('data',m=>{ if(!on()||NET.conns.get(c.connectionId)!==c||!m||typeof m!=='object')return;const now=c.heard=performance.now();if(now-t0>1000){t0=now;n=0}if(++n>40){c.close();return bye()}
      if(m.k==='hi'&&!c.pid){c.key=tok(m.m);if(c.key===KEY){return close('You moved to your other tab, the one with your AI. You can close this one.')}if(c.key)for(const o of NET.conns.values())if(o!==c&&o.pid&&o.key===c.key){put(o,{k:'moved'});NET.conns.delete(o.connectionId);drop(o.pid);setTimeout(()=>o.close(),400)}c.pid=++NET.ids;c.name=nm(m.n);put(c,{k:'in',i:c.pid,n:myName()});say(c.name+' is here.',3500);beep(523,.12,'sine',784)}
      else if(c.pid&&m.k==='p'){const s=read(m.s);if(s){c.s=s;if(m.n)c.name=nm(m.n);friend(c.pid,c.name,s);send()}}
      else if(c.pid&&m.k==='c'&&now-last>250){const t=txt(m.t,200);if(t){last=now;heard(c.pid,c.name,t);toAll({k:'c',i:c.pid,t},c)}} }) }) }
// somebody already holds the room: connect to them. No answer means they just left, so try to hold it ourselves
async function join(code){ const Peer=await loadPeer();if(NET.peer)return;NET.mode='guest';NET.code=code;NET.id=0;NET.note=NET.was?'Lost them for a second. Trying again...':'Knocking...';oops();ui();const p=NET.peer=new Peer('ns-'+rand(16),{debug:0}),on=()=>NET.peer===p;let got=false;
  const again=()=>{if(on()){clearTimeout(slow);retry(got?200:500)}},slow=setTimeout(()=>got||again(),12000);
  p.on('error',()=>got||again());
  p.on('open',()=>{ if(!on())return;const c=p.connect(peerId(code),{serialization:'json',reliable:true});NET.up=c;c.on('open',()=>put(c,{k:'hi',n:myName(),m:KEY}));c.on('close',again);c.on('error',again);
    c.on('data',m=>{ if(!on()||!m||typeof m!=='object')return;NET.heard=performance.now();
      if(m.k==='in'&&Number.isInteger(m.i)){got=true;clearTimeout(slow);NET.lost=again;NET.id=m.i;NET.boss=nm(m.n);if(inside(code))say(`${NET.boss} is here.`,4000)}
      else if(m.k==='w'&&got&&Array.isArray(m.p)){const seen=new Set();for(const q of m.p.slice(0,MAX)){if(!Array.isArray(q)||!Number.isInteger(q[0])||q[0]===NET.id)continue;const s=read(q[2]);if(s){seen.add(q[0]);friend(q[0],nm(q[1]),s)}}for(const id of[...F.keys()])if(!seen.has(id))drop(id)}
      else if(m.k==='c'&&got){const t=txt(m.t,200),f=F.get(m.i);if(t&&f)heard(m.i,f.name,t)}
      else if(m.k==='full')close('That office is full.');else if(m.k==='moved')close('You moved to your other tab, the one with your AI. You can close this one.');else if(m.k==='out')close('They asked you to leave.');else if(m.k==='shut')close('They closed the office for the night.') }) }) }
let sent=0;function send(){ const now=performance.now();if(!NET.mode||now-sent<85)return;sent=now;if(NET.mode==='host'){if(NET.conns.size)toAll({k:'w',p:[[0,myName(),mine()],...[...NET.conns.values()].filter(c=>c.pid&&c.s).map(c=>[c.pid,c.name,c.s])]})}else if(NET.id)put(NET.up,{k:'p',n:myName(),s:mine()}) }
setInterval(()=>{ send();const now=performance.now();if(document.hidden&&now-beat>3000||now-beat>9000){beat=now;NET.heard=now;for(const c of NET.conns.values())c.heard=now;return}beat=now; // this tab was asleep: give everyone a moment
  if(NET.mode==='guest'&&NET.id&&now-NET.heard>6000)NET.lost?.();else if(NET.mode==='host')for(const c of[...NET.conns.values()])if(c.pid&&now-c.heard>9000){c.close();c.bye()} },100);
let beat=performance.now();addEventListener('pagehide',()=>NET.peer?.destroy());addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
function shout(t){ t=txt(t,200);if(!t||!NET.mode)return;heard(-1,'',t,true);NET.mode==='host'?toAll({k:'c',i:0,t}):put(NET.up,{k:'c',t}) }

/* the friends box */
const SITE='https://cleverprogrammer.github.io/qazi-office-game/', tok=s=>typeof s==='string'&&/^[a-z0-9]{4}$/.test(s)?s:'', rand=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>ALPHA[b%ALPHA.length]).join('');
const Q=new URLSearchParams(location.search), KEY=tok(Q.get('me'))||tok(ss('ns-me'))||rand(4);ss('ns-me',KEY); // the same person in two tabs: the newer tab wins
let door=codeOf(location.hash)||codeOf(Q.get('join')||'');
// you came through somebody's link: just a name and one button
function welcome(on){ $('walk').hidden=!on;$('go').hidden=on;$('walk').querySelector('button').disabled=false;if(on){$('tag').textContent='Type your name and walk in.';$('walkN').value=$('myName').value} }
$('walk').onsubmit=e=>{e.preventDefault();$('myName').value=$('walkN').value;if(!txt($('walkN').value,16))return say('What do they call you?'),$('walkN').focus();named();ac();if(!NET.peer){NET.was=false;NET.tries=0;NET.walk=true;$('walk').querySelector('button').disabled=true;say('Opening the door...',20000);host(door)}};$('walk').addEventListener('keydown',e=>e.stopPropagation());
// the coworkers run on your own Claude Code or Codex, so bringing it means opening the office from your computer
const cmd=ai=>{const n=myName(),me=NET.code&&NET.mode?` ${NET.code}-${KEY}${/^[\p{L}\p{N}]+$/u.test(n)?` ${n} ${look0}`:''}`:'';return'npx -y github:CleverProgrammer/qazi-office-game'+me+' '+ai};
const forAgent=ai=>{const c=ai==='gpt'?'codex':'claude';return`I am playing Night Shift, a little cartoon office game, and I want the coworkers in it to run on my own ${ai==='gpt'?'GPT':ai?'Claude':'AI'}. Please run this on my computer and leave it running in the background, also after you are done:\n\n${cmd(ai||'claude')}\n\n${ai?'':'If you are Codex, change the last word to gpt.\n\n'}It opens the game in my browser${NET.mode?', in the same room as my friend':''}. It uses the ${ai?c:'claude or codex'} command line signed in to my own plan, no API key. It needs Node and that ${ai?c+' ':''}command, so if either is missing or signed out, help me set it up first. The code is at https://github.com/CleverProgrammer/qazi-office-game if you want to look first.`};
function bring(){ const t=document.body.classList.contains('touch');$('bring').hidden=false;$('ask').hidden=$('fresh').hidden=true;$('via').textContent='';$('brS').textContent='';$('brT').textContent=`Bring your AI to talk to ${who===G?'security':who.o.n}`;$('brW').textContent=t?'Everyone here thinks with your own Claude or GPT, and that part needs your computer. Open the same link there. Walking around works right here.':'Everyone here thinks with your own Claude or GPT, on your plan. No API key.';$('brGo').hidden=$('brGpt').hidden=$('brCopy').hidden=t }
// opens their AI with the message typed in. Claude: the command line one, or the desktop app when nothing took the first link
const opens=(ai,urls)=>()=>{const q=encodeURIComponent(forAgent(ai));let took=false;addEventListener('blur',()=>took=true,{once:true});location.href=urls[0]+q;if(urls[1])setTimeout(()=>{if(!took&&!document.hidden)location.href=urls[1]+q},1800);$('brS').textContent=`${ai==='gpt'?'Press send in the ChatGPT app':'Press Enter in the window that opens'}. A new tab brings you back here with your ${ai==='gpt'?'GPT':'Claude'}. Nothing opened? Use Copy for my agent.`};
$('brGo').onclick=opens('claude',['claude-cli://open?q=','claude://code/new?q=']);$('brGpt').onclick=opens('gpt',['codex://new?prompt=']);
$('brNo').onclick=()=>$('bye').click();
$('brCopy').onclick=async()=>{try{await navigator.clipboard.writeText(forAgent());$('brS').textContent='Copied. Paste it to Claude Code or Codex. A new tab brings you back here with your AI.'}catch(e){$('brS').textContent=forAgent()}};
const invite=()=>SITE+'#'+NET.code;
function roster(){ $('pals').textContent=F.size?`Friends (${F.size})`:'Friends';$('who').replaceChildren(...[...F].map(([id,f])=>{const l=document.createElement('li'),a=document.createElement('span');a.textContent=f.name;l.append(a);if(NET.mode==='host'&&own()){const b=document.createElement('button');b.type='button';b.className='lite';b.textContent='Send home';b.onclick=()=>{for(const c of NET.conns.values())if(c.pid===id){put(c,{k:'out'});NET.conns.delete(c.connectionId);setTimeout(()=>c.close(),300)}drop(id)};l.append(b)}return l})) }
function ui(){ const m=NET.mode;$('palOff').hidden=!!m;$('palOn').hidden=!m;$('yell').hidden=!m||!!NET.note;$('inv').hidden=!m||!!NET.note;$('palS').textContent=NET.note||(own()&&m?'Your office is open. Send friends this link:':m?'You are in. Anyone with this link can walk in:':'');$('invT').textContent=m?invite():'';$('copy').textContent='Copy link';$('leave').hidden=!m;$('leave').textContent=own()?'Close my office':'Go home';roster() }
function dress(i){ look0=clamp(i|0,0,LOOKS.length-1);const n=player(look0,mHood);S.remove(me);n.ph=you.ph;n.root.position.copy(me.position);n.root.rotation.copy(me.rotation);you=n;me=n.root;ls('nightshift-look',look0);[...$('looks').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===look0)) }
const named=()=>{if(txt($('myName').value,16))return ls('nightshift-name',myName()),true;oops('Put your name in first.');$('myName').focus()};
$('looks').innerHTML=LOOKS.map((l,i)=>`<button type="button" aria-label="Look ${i+1}" style="--h:${l.hc};--s:${l.skin}"></button>`).join('');$('looks').onclick=e=>{const i=[...$('looks').children].indexOf(e.target);if(i>=0){dress(i);wear(HN[i%HN.length])}};
$('myName').value=ls('nightshift-name')||txt(Q.get('name'),16);$('myName').onchange=()=>named()&&oops();{const l=ls('nightshift-look')??Q.get('look')??(door?1+Math.random()*(LOOKS.length-1)|0:0);dress(+l||0);if(door)wear(HN[look0%HN.length])}
$('pals').hidden=!LOCAL&&!WEB;$('pals').onclick=()=>{unlock();keys.clear();oops();ui();$('pal').showModal()};$('palOk').onclick=()=>$('pal').close();$('pal').addEventListener('close',()=>{keys.clear();$('c').focus();if(playing)lock()});$('pal').addEventListener('keydown',e=>e.stopPropagation());
const keepRoom=c=>{myRoom=c;LOCAL?post('/room',{room:c}).catch(()=>{}):0};
$('host').onclick=async()=>{if(!named())return;NET.was=false;NET.tries=0;await host(myRoom||undefined);if(NET.code){keepRoom(NET.code);ui()}};
$('leave').onclick=()=>{const shut=own()&&NET.mode==='host';if(shut)toAll({k:'shut'});if(own())keepRoom('');setTimeout(close,shut?250:0)};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(invite());$('copy').textContent='Copied'}catch(e){getSelection().selectAllChildren($('invT'));$('copy').textContent='Press Cmd C to copy'}};
const mouth0=on=>{if(on&&(!NET.mode||talking||!playing))return;$('shout').hidden=!on;document.body.classList.toggle('shouting',on);keys.clear();runK=false;on?($('shoutQ').value='',$('shoutQ').focus()):$('c').focus()};
$('yell').onclick=()=>{unlock();mouth0(true)};$('shout').onsubmit=e=>{e.preventDefault();shout($('shoutQ').value);mouth0(false);lock()};$('shout').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')mouth0(false)});
addEventListener('keydown',e=>{if(e.code==='KeyY'&&!e.metaKey&&!e.ctrlKey&&!e.repeat&&!anyOpen()&&!talking&&NET.mode&&playing){e.preventDefault();mouth0(true)}});
if(LOCAL||WEB)(async()=>{ if(location.search)history.replaceState(null,'',location.pathname+location.hash);if(LOCAL)myRoom=await fetch('/room',{headers:HD}).then(r=>r.json()).then(j=>codeOf(j.room||'')).catch(()=>'');
  const r=codeOf(ss('ns-room')||'');if(r&&(!door||r===door)){NET.walk=r!==myRoom;host(r)}else if(door)welcome(true);else if(myRoom)host(myRoom) })();
addEventListener('hashchange',()=>{const c=codeOf(location.hash);if(c&&c!==NET.code)location.reload()});
Object.assign(window.office,{NET,F,host,join,shout,read,close});
}
}
</script>
</body>
</html>
