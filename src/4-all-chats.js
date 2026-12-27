
/* ---------- every chat, in one place. On your Mac the server keeps them in files, on the private link they stay in the browser ---------- */
const H=new Map(),opened={}; // H: every chat by id. opened: the one each person is in right now
const newId=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
function fresh(k,id=newId()){ return opened[k]={id,who:k,turns:[],last:0} }
function open(k){ return opened[k]??=[...H.values()].filter(c=>c.who===k).sort((a,b)=>b.last-a.last)[0]||fresh(k) }
const keep=()=>{ try{localStorage.setItem('nightshift-open',JSON.stringify(Object.fromEntries(Object.entries(opened).map(([k,c])=>[k,c.id]))));if(!LOCAL)localStorage.setItem('nightshift-chats',JSON.stringify([...H.values()].map(({id,who,last,turns})=>({id,who,last,turns}))))}catch(e){}rows() };
const hhmm=t=>new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}), day0=t=>new Date(t).setHours(0,0,0,0);
const dayName=t=>{const d=Math.round((day0(Date.now())-day0(t))/864e5),y=new Date(t).getFullYear()!==new Date().getFullYear();return d===0?'Today':d===1?'Yesterday':new Date(t).toLocaleDateString('en-US',{weekday:d<7?'long':undefined,month:'short',day:'numeric',year:y?'numeric':undefined})}, dayTime=t=>dayName(t)+', '+hhmm(t);
const wide=()=>$('chat').classList.contains('wide'), plain=m=>m.role==='user'?m.said:clean(m.content);
// shows a bit of text with the searched plain lit up. Always as text, never as HTML
function lit(el,s,q){ el.textContent='';const i=q?s.toLowerCase().indexOf(q):-1;if(i<0){el.textContent=s;return}const m=document.createElement('mark');m.textContent=s.slice(i,i+q.length);el.append(s.slice(0,i),m,s.slice(i+q.length)) }
function rows(){ if(!wide())return;const q=$('find').value.trim().toLowerCase(),box=$('chats'),top=box.scrollTop;box.textContent='';let was='';
  for(const c of[...H.values()].filter(c=>c.turns.length).sort((a,b)=>b.last-a.last)){ const n=ALL.find(n=>n.o.n===c.who);if(!n)continue;const hit=q&&c.turns.find(m=>plain(m).toLowerCase().includes(q)),byName=q&&nick(n).toLowerCase().includes(q);if(q&&!hit&&!byName)continue;
    const d=dayName(c.last);if(d!==was){const h=document.createElement('h4');h.textContent=was=d;box.append(h)}
    const b=document.createElement('button');b.type='button';b.className='ch';b.innerHTML='<b></b><time></time><span></span>';lit(b.children[0],nick(n),byName?q:'');b.children[1].textContent=hhmm(c.last);let s=plain(hit||c.turns.find(m=>m.role==='user')||c.turns[0]).replace(/\s+/g,' ');if(hit){const i=s.toLowerCase().indexOf(q);if(i>26)s='...'+s.slice(i-20)}lit(b.children[2],s.slice(0,160),q);
    const j=jobs[c.who],st=j?.c===c?(j.asks.length?'Needs your OK':'Working on it'):c.news?'New answer':'';if(st){const i=document.createElement('i');i.textContent=st;b.append(i)}b.setAttribute('aria-current',c.turns===turns);b.onclick=()=>show(c,n,q&&hit?q:'');box.append(b)}
  if(!box.children.length){const p=document.createElement('p');p.textContent=q?'Nothing found. Try another word.':'No chats yet. Pick someone above and say hi.';box.append(p)}box.scrollTop=top;
  $('talkT').textContent=nick(who)+(BIO[who.o.n]?', '+BIO[who.o.n][0]:'') }
function show(c,n,q){ opened[c.who]=c;c.news=false;$('chat').classList.remove('list');chat(true,n,true);keep();if(!q)return;let first=null;for(const p of $('log').children)if(!p.matches('.day')&&p.textContent.toLowerCase().includes(q)){lit(p,p.textContent,q);first??=p}first?.scrollIntoView({block:'center'}) }
function inbox(on){ if(on===wide())return;const L=$('chat').classList;L.toggle('wide',on);L.toggle('list',on);$('bye').hidden=on;if(!on)return;$('find').value='';if(!talking){const c=[...H.values()].sort((a,b)=>b.last-a.last)[0];chat(true,ALL.find(n=>n.o.n===c?.who)||CL,true)}else far=true;open(who.o.n).news=false;redraw();rows();if(!document.body.classList.contains('touch'))$('find').focus() }
$('boxes').hidden=WEB;$('all').hidden=WEB;$('boxes').onclick=()=>inbox(true);$('all').onclick=()=>inbox(true);$('inX').onclick=()=>$('bye').click();$('toList').onclick=()=>{$('chat').classList.add('list');rows()};$('find').oninput=rows;
$('newWith').append(new Option('New chat with...',''),...[CL,...W,G].map(n=>new Option(nick(n)+(BIO[n.o.n]?', '+BIO[n.o.n][0]:''),n.o.n)));$('newWith').onchange=e=>{const n=ALL.find(n=>n.o.n===e.target.value);e.target.value='';if(n)show(fresh(n.o.n),n)};
// load them. Chats from before this existed were in the browser: hand them over once, with the times they happened
const past=s=>{const m=/^\[(\w{3} \w{3} \d{1,2}), (\d{1,2}:\d\d)\s?([AP]M)?/i.exec(s||'');if(!m)return;const y=new Date(),d=new Date(`${m[1]} ${y.getFullYear()} ${m[2]} ${m[3]||''}`);if(isNaN(d))return;if(d>+y+864e5)d.setFullYear(y.getFullYear()-1);return+d};
(async()=>{ const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},ok=m=>m&&typeof m.content==='string'&&(m.role==='assistant'||typeof m.said==='string');
  const all=()=>fetch('/chats',{headers:HD}).then(r=>r.ok?r.json():Promise.reject()).catch(()=>null);let l=LOCAL?await all():get('nightshift-chats')||[];
  const before=get('nightshift');if(l&&before&&!WEB){let good=true;for(const[k,v]of Object.entries(before)){let at;const t=Array.isArray(v)?v.filter(ok).map(m=>({...m,at:at=m.at||past(m.content)||at})):[];if(!t.length)continue;const c={id:newId(),who:k,turns:t,last:at||Date.now()};if(LOCAL)good=!!(await post('/import',{chat:c.id,who:k,turns:t}).catch(()=>0))?.ok&&good;else l.push(c)}
    if(good)try{localStorage.setItem('nightshift-before',localStorage.getItem('nightshift'));localStorage.removeItem('nightshift')}catch(e){}if(LOCAL)l=await all()}
  for(const c of l||[])if(c&&Array.isArray(c.turns)&&!H.has(c.id))H.set(c.id,{...c,turns:c.turns.filter(ok)});
  for(const[k,id]of Object.entries(get('nightshift-open')||{}))if(!opened[k]?.turns.length)H.has(id)?opened[k]=H.get(id):fresh(k,String(id));
  if(!LOCAL&&!WEB)keep();
  if(talking){turns=open(who.o.n).turns;redraw()}catchUp() })();
