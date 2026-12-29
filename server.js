#!/usr/bin/env node
// Opens Night Shift with real Claude Code behind everyone in it, through the `claude` CLI on this Mac.
// Or GPT, through `codex` (gpt.js). Which one is remembered, and can be switched in any chat.
//   npm start            → http://127.0.0.1:4190 (opens the browser)
// Each person is their own Claude Code session with the normal tools and connected apps, in OFFICE_FOLDER.
// Permission mode is auto: routine things just happen, and anything Claude Code wants a yes for shows up in the chat box.
// Uses the CLI's own Claude plan login. API keys are stripped, and if the CLI ever reports that it would
// bill an API key, the office refuses to talk.
const http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{spawn,execFile}=require('child_process');
const HOME=os.homedir(), PORT=+process.env.PORT||4190, EFFORT=process.env.OFFICE_EFFORT||'medium';
// On Qazi's Mac everyone starts in his main repo, in auto mode. On a friend's computer they start in the home folder, on the
// friend's own default model, and ask before they do things.
const REPO=path.join(HOME,'github/poppy-lp-v2'), MINE=fs.existsSync(REPO), FOLDER=process.env.OFFICE_FOLDER||(MINE?REPO:HOME), MODE=process.env.OFFICE_MODE||(MINE?'auto':'manual'), MODEL=process.env.OFFICE_MODEL||(MINE?'claude-opus-5-6':'');
const PLACE=`\nYou start in the folder ${FOLDER}${FOLDER===REPO?', their main business repo. Their other projects sit next to it':''}.`;
// node server.js <office code>[-<who you are there>] [name] [look] [claude|gpt] opens a friend's office
const ARG=process.argv.slice(2), WANT=/^(gpt|claude)$/i.test(ARG.at(-1)||'')?ARG.pop().toLowerCase():'', CODE=ARG.find(a=>/^[a-z0-9]{4}(-[a-z0-9]{4}){2,3}$/i.test(a))||'', NAME=CODE&&ARG[ARG.indexOf(CODE)+1]||'', LOOK=CODE&&ARG[ARG.indexOf(CODE)+2]||'';
const go=new URLSearchParams();if(CODE){go.set('join',CODE.slice(0,14).toLowerCase());if(CODE.length>14)go.set('me',CODE.slice(15).toLowerCase());if(/^[\p{L}\p{N}]{1,16}$/u.test(NAME))go.set('name',NAME);if(/^\d$/.test(LOOK))go.set('look',LOOK)}
const URL0=`http://127.0.0.1:${PORT}/`+(CODE?'?'+go:'');
const show=()=>{if(CODE||process.argv.includes('--open')||process.env.npm_command==='exec')spawn(process.platform==='darwin'?'open':'xdg-open',[URL0]).on('error',()=>console.log('Open this in your browser: '+URL0))};
const BIN=process.env.CLAUDE_BIN||[path.join(HOME,'.local/bin/claude'),'/opt/homebrew/bin/claude','/usr/local/bin/claude'].find(f=>fs.existsSync(f))||'claude';
const GPTBIN=process.env.CODEX_BIN||['/opt/homebrew/bin/codex','/usr/local/bin/codex',path.join(HOME,'.local/bin/codex'),...String(process.env.PATH).split(path.delimiter).map(d=>path.join(d,'codex')),'/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex'].find(f=>fs.existsSync(f))||'codex';
const env={...process.env}; for(const k of Object.keys(env)) if(/^(ANTHROPIC_|CLAUDE)/.test(k)&&k!=='CLAUDE_CONFIG_DIR') delete env[k];
const SAVE=process.env.OFFICE_SAVE||path.join(HOME,'.night-shift-levels.json'), BASE=SAVE.replace(/(-levels)?\.json$/,''), SESS=BASE+'-sessions.json', CHATS=BASE+'-chats', AIF=BASE+'-ai.json', ROOM=BASE+'-room.json';
const SIGNIN='My phone line to the CLI is signed out. In Terminal run: claude auth login   Then talk to me again.';
const NOKEY='The CLI wanted to use an API key, and that would cost tokens, so I stopped. In Terminal run: claude auth login --claudeai';
const write=(f,s)=>{fs.writeFileSync(f+'.new',s,{mode:0o600});fs.renameSync(f+'.new',f)};
// Every chat ever, one file each: {id, who, sid (its Claude Code session), last, turns:[{role, content, said, at}]}. Nothing here is ever deleted.
const db=new Map(); fs.mkdirSync(CHATS,{recursive:true,mode:0o700});
for(const f of fs.readdirSync(CHATS)) if(f.endsWith('.json')) try{const c=JSON.parse(fs.readFileSync(path.join(CHATS,f),'utf8'));if(c.id&&c.who&&Array.isArray(c.turns))db.set(c.id,c)}catch(_){console.log('Could not read the chat '+f+', left it alone.')}
const keepChat=c=>{if(c.turns.length)write(path.join(CHATS,c.id+'.json'),JSON.stringify(c))};
let old={}; try{old=JSON.parse(fs.readFileSync(SESS,'utf8'))}catch(_){} // sessions from before chats were kept, handed over in /import

const auth=()=>new Promise(done=>execFile(BIN,['auth','status'],{env,cwd:FOLDER,timeout:15000},(e,out)=>{try{const s=JSON.parse(out);done(s.loggedIn?(/api.?key|console|bedrock|vertex|foundry/i.test(s.authMethod+' '+s.apiProvider)?NOKEY:null):SIGNIN)}catch(_){done(e&&e.code==='ENOENT'?'I cannot find the claude command on this Mac.':SIGNIN)}}));

const has={claude:fs.existsSync(BIN)||String(process.env.PATH).split(path.delimiter).some(d=>fs.existsSync(path.join(d,'claude'))),gpt:fs.existsSync(GPTBIN)};
let AI=WANT; if(!AI)try{AI=JSON.parse(fs.readFileSync(AIF,'utf8')).ai}catch(_){} if(AI!=='claude'&&AI!=='gpt')AI=!has.claude&&has.gpt?'gpt':'claude';
if(WANT)write(AIF,JSON.stringify({ai:AI}));

/* ---------- one Claude Code (or Codex) per person ---------- */
const kids=Object.create(null), jobs=Object.create(null); // jobs[who] = everything that happened since your last message, so a reload can catch up
const note=(who,o)=>{const j=jobs[who];if(!j||j.over)return;j.log.push(o);if(o.t)j.text+=o.t;
  if(o.done||o.error){j.over=true;const c=db.get(j.body.chat);if(c){if(j.text.trim())c.turns.push({role:'assistant',content:j.text,at:Date.now()});else c.turns.pop();c.last=Date.now();if(c.turns.length)keepChat(c);else db.delete(c.id)}}
  for(const r of j.ears){r.write(JSON.stringify(o)+'\n');if(j.over)r.end()}if(j.over)j.ears.clear()};
const tell=(k,o)=>k.p.stdin.write(JSON.stringify(o)+'\n');
function stop(who){ const k=kids[who];if(!k)return;delete kids[who];clearTimeout(k.idle);k.p.kill() }
const base=f=>path.basename(String(f||''));
function step(t,i){ i=i||{}; const s=t==='Bash'?i.description||i.command:t==='Read'?'Reading '+base(i.file_path):/^(Edit|Write|NotebookEdit)$/.test(t)?'Editing '+base(i.file_path||i.notebook_path):/^(Grep|Glob)$/.test(t)?'Searching for '+i.pattern:t==='WebSearch'?'Searching the web for '+i.query:t==='WebFetch'?'Reading '+i.url:/^(Agent|Task)$/.test(t)?'Getting help: '+i.description:t==='ToolSearch'?'Finding the right tool':t.startsWith('mcp__')?'Using '+t.split('__').pop().replace(/[_-]/g,' '):t; return String(s).split('\n')[0].slice(0,140) }
function startGpt(c,system){ const who=c.who; stop(who); const mine=f=>x=>{if(kids[who]===k)f(x)};
  const k=require('./gpt.js')({bin:GPTBIN,env,folder:FOLDER,mode:MODE,effort:EFFORT,model:process.env.OFFICE_GPT_MODEL,sid:c.sid,instructions:system+PLACE},{note:mine(o=>note(who,o)),sid:mine(s=>{c.sid=s;keepChat(c)}),over:mine(t=>{delete kids[who];note(who,{error:t})}),
    lost:mine(()=>{const j=jobs[who];delete c.sid;stop(who);if(j&&!j.over&&!j.again){j.again=true;send(who,j.body)}else note(who,{error:'I lost my place. Say that again?'})})});
  return kids[who]=Object.assign(k,{who,chat:c.id,ai:'gpt'}) }
function start(c,system){ if(AI==='gpt')return startGpt(c,system); const who=c.who; stop(who);
  const old=c.sid, sid=old||crypto.randomUUID();
  const p=spawn(BIN,['-p','--input-format','stream-json','--output-format','stream-json','--include-partial-messages','--verbose',...(old?['--resume',old]:['--session-id',sid]),'--permission-mode',MODE,'--permission-prompt-tool','stdio','--disallowedTools','AskUserQuestion','EnterPlanMode','ExitPlanMode',...(MODEL?['--model',MODEL]:[]),'--effort',EFFORT,'--name','Office: '+who,'--append-system-prompt',system+PLACE],{env,cwd:FOLDER});
  const k=kids[who]={p,who,chat:c.id,ai:'claude',old,buf:'',err:'',asks:Object.create(null),text:'',live:false};
  k.say=text=>{k.text='';tell(k,{type:'user',message:{role:'user',content:[{type:'text',text}]}})};
  k.answer=(id,ok)=>{const input=k.asks[id];delete k.asks[id];tell(k,{type:'control_response',response:{subtype:'success',request_id:id,response:ok?{behavior:'allow',updatedInput:input}:{behavior:'deny',message:'They said no to this one. Do not try it another way, ask them what they want instead.'}}})};
  k.halt=()=>tell(k,{type:'control_request',request_id:crypto.randomUUID(),request:{subtype:'interrupt'}});
  const mine=()=>kids[who]===k;
  p.stdout.setEncoding('utf8').on('data',d=>{k.buf+=d;const l=k.buf.split('\n');k.buf=l.pop();for(const s of l){let m;try{m=JSON.parse(s)}catch(_){continue} if(mine())hear(k,m)}});
  p.stderr.setEncoding('utf8').on('data',d=>k.err=(k.err+d).slice(-800));
  p.stdin.on('error',()=>{});
  p.on('error',()=>{if(mine()){delete kids[who];note(who,{error:'I cannot start the claude command on this Mac.'})}});
  p.on('exit',()=>{ if(!mine())return;delete kids[who];const j=jobs[who];
    if(old&&!k.live&&j&&!j.over&&!j.again){j.again=true;delete c.sid;return send(who,j.body)} // that session is gone, start a new one
    note(who,{error:/log.?in|auth/i.test(k.err)?SIGNIN:'The CLI hung up on me. Try again.'}) });
  if(!old){c.sid=sid;keepChat(c)} return k }
function hear(k,m){ const who=k.who;
  if(m.type==='system'&&m.subtype==='init'){k.live=true;if(m.apiKeySource&&m.apiKeySource!=='none'){stop(who);note(who,{error:NOKEY})}return}
  if(m.parent_tool_use_id)return;
  if(m.type==='stream_event'){const e=m.event||{};if(e.type==='content_block_start'&&e.content_block?.type==='text'&&k.text){k.text+='\n\n';note(who,{t:'\n\n'})}if(e.delta?.type==='text_delta'){k.text+=e.delta.text;note(who,{t:e.delta.text})}return}
  if(m.type==='assistant'){for(const c of m.message?.content||[])if(c.type==='tool_use')note(who,{step:step(c.name,c.input)});return}
  if(m.type==='control_request'){ const r=m.request||{};
    if(r.subtype!=='can_use_tool')return tell(k,{type:'control_response',response:{subtype:'error',request_id:m.request_id,error:'Not available in the office'}});
    k.asks[m.request_id]=r.input; const i=r.input||{};
    note(who,{ask:{id:m.request_id,what:r.tool_name==='Bash'?'run a command':/^(Edit|Write|NotebookEdit)$/.test(r.tool_name)?'change '+base(i.file_path||i.notebook_path):'use '+r.tool_name.replace(/^mcp__/,'').replace(/__/g,': ').replace(/_/g,' '),why:/^(Edit|Write|NotebookEdit)$/.test(r.tool_name)?'':String(r.description||i.description||'').slice(0,300),
      full:r.tool_name==='Bash'?String(i.command):Object.entries(i).map(([a,b])=>a+': '+(typeof b==='string'?b:JSON.stringify(b,null,1))).join('\n')}}); return }
  if(m.type==='control_cancel_request'){delete k.asks[m.request_id];note(who,{answered:m.request_id});return}
  if(m.type==='result'){ const cut=k.cut;k.cut=false;k.asks=Object.create(null);clearTimeout(k.cutT);const t=String(m.result||(m.errors||[]).join(' ')||'');
    note(who,cut?{done:1,stopped:1}:m.is_error?{error:/log.?in|authenticat/i.test(t)?SIGNIN:t.slice(0,400)||'Something went wrong in the CLI.'}:{done:1}) } }
async function send(who,body){ const {system}=body, c=db.get(body.chat); if(kids[who]&&(kids[who].chat!==c.id||kids[who].ai!==AI))stop(who); if((c.ai||'claude')!==AI){delete c.sid;c.ai=AI;c.mixed=true} // the other one takes over: it gets the chat so far as text
  const bad=kids[who]||AI==='gpt'?null:await auth(); if(bad)return note(who,{error:bad}); if(jobs[who]?.body!==body)return;
  const fresh=!c.sid, k=kids[who]||start(c,system), before=c.turns.slice(-41,-1); let text=c.turns.at(-1).content;
  if(fresh&&before.length) text='Your conversation so far'+(c.mixed?' (another AI wrote some or all of your lines before you took over this role, which is fine)':'')+':\n\n'+before.map(m=>(m.role==='user'?'Them: ':'You: ')+m.content).join('\n\n')+'\n\nTheir new message:\n\n'+text;
  clearTimeout(k.idle);const nap=()=>k.idle=setTimeout(()=>{if(kids[who]!==k)return;if(jobs[who]&&!jobs[who].over)return nap();stop(who)},30*60e3);nap();
  k.say(text) }

/* ---------- the page and its door ---------- */
// This door leads to full Claude Code, so only this page, on this Mac, gets through: right host, right origin, our header.
const OK=new Set([`127.0.0.1:${PORT}`,`localhost:${PORT}`]);
const CSP="default-src 'none'; script-src 'unsafe-inline' https://cdn.jsdelivr.net/npm/three@0.160.0/; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' wss://nostr.azzamo.net wss://nostr-01.yakihonne.com wss://relay.mostro.network wss://bucket.coracle.social wss://nostr.sathoarder.com wss://nostrelay.circum.space wss://relay.ditto.pub wss://relay.snort.social wss://relay.primal.net wss://nostr.overmind.lol; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const json=(res,o,c=200)=>res.writeHead(c,{'content-type':'application/json','cache-control':'no-store'}).end(JSON.stringify(o));
const name=w=>typeof w==='string'&&/^[A-Za-z]{2,20}$/.test(w), chatId=s=>typeof s==='string'&&/^[a-z0-9-]{8,40}$/.test(s);
const turn=m=>m&&typeof m.content==='string'&&(m.role==='assistant'||m.role==='user'&&typeof m.said==='string')?{role:m.role,content:m.content,...(m.role==='user'?{said:m.said}:{}),...(Number.isFinite(m.at)?{at:m.at}:{})}:null;
const POSTS={
  '/talk'(b,res){ const m=turn(b.turn),had=db.get(b.chat);if(!name(b.who)||!chatId(b.chat)||typeof b.system!=='string'||m?.role!=='user'||had&&had.who!==b.who)return json(res,{},400); if(jobs[b.who]&&!jobs[b.who].over)return json(res,{busy:1},409); const c=had||{id:b.chat,who:b.who,turns:[]};db.set(c.id,c);m.at=c.last=Date.now();c.turns.push(m);keepChat(c);jobs[b.who]={log:[],text:'',ears:new Set(),over:false,body:b};send(b.who,b).catch(()=>note(b.who,{error:'I tripped over a cable. Try again.'}));json(res,{ok:1}) },
  '/answer'(b,res){ const k=kids[b.who];if(!k||!(b.id in k.asks))return json(res,{},404);k.answer(b.id,b.ok===true);note(b.who,{answered:b.id});json(res,{ok:1}) },
  '/stop'(b,res){ const k=kids[b.who];if(k){k.cut=true;k.halt();k.cutT=setTimeout(()=>{if(kids[b.who]===k&&k.cut){stop(b.who);note(b.who,{done:1,stopped:1})}},5000)}else note(b.who,{done:1,stopped:1});json(res,{ok:1}) },
  '/got'(b,res){ if(jobs[b.who]?.over)delete jobs[b.who];json(res,{ok:1}) },
  '/import'(b,res){ const t=Array.isArray(b.turns)?b.turns.map(turn).filter(Boolean):[];if(!name(b.who)||!chatId(b.chat)||!t.length)return json(res,{},400);if(!db.has(b.chat)){const c={id:b.chat,who:b.who,turns:t,last:t.at(-1).at||Date.now()};if(old[b.who]&&![...db.values()].some(q=>q.sid===old[b.who]))c.sid=old[b.who];db.set(c.id,c);keepChat(c)}json(res,{ok:1}) },
  '/ai'(b,res){ if(b.ai!=='claude'&&b.ai!=='gpt')return json(res,{},400);if(Object.values(jobs).some(j=>!j.over))return json(res,{busy:1},409);AI=b.ai;write(AIF,JSON.stringify({ai:AI}));json(res,{ok:1}) },
  '/room'(b,res){ if(typeof b.room!=='string'||!/^([a-z0-9]{4}(-[a-z0-9]{4}){2})?$/.test(b.room))return json(res,{},400);write(ROOM,JSON.stringify({room:b.room}));json(res,{ok:1}) }, // your own room, so your link stays the same
  '/save'(b,res){ write(SAVE,JSON.stringify(b).slice(0,2000));json(res,{ok:1}) } };
http.createServer((req,res)=>{
  if(!OK.has(req.headers.host)) return res.writeHead(403).end();
  const u=new URL(req.url,'http://x'), o=req.headers.origin, ours=req.headers['x-night-shift']==='1';
  if(req.method==='POST'){ if(!ours||!o||!OK.has(o.replace('http://','')))return res.writeHead(403).end(); const f=Object.hasOwn(POSTS,u.pathname)&&POSTS[u.pathname]; if(!f)return res.writeHead(404).end();
    let b='';req.setEncoding('utf8').on('data',d=>{b+=d;if(b.length>2e6)req.destroy()}).on('end',()=>{let j;try{j=JSON.parse(b)}catch(_){return json(res,{},400)}if(!j||typeof j!=='object')return json(res,{},400);try{f(j,res)}catch(_){if(!res.headersSent)json(res,{},500)}}); return }
  if(req.method!=='GET') return res.writeHead(405).end();
  if(u.pathname==='/') return fs.readFile(path.join(__dirname,'index.html'),(e,d)=>e?res.writeHead(500).end():res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-security-policy':CSP,'x-content-type-options':'nosniff'}).end(d));
  if(!ours) return res.writeHead(u.pathname==='/favicon.ico'?204:403).end();
  if(u.pathname==='/save') return fs.readFile(SAVE,'utf8',(e,d)=>e&&e.code!=='ENOENT'?json(res,{},500):res.writeHead(200,{'content-type':'application/json','cache-control':'no-store'}).end(d||'{}'));
  if(u.pathname==='/room') return fs.readFile(ROOM,'utf8',(e,d)=>json(res,e?{room:''}:JSON.parse(d)));
  if(u.pathname==='/ai') return json(res,{ai:AI,has});
  if(u.pathname==='/jobs') return json(res,Object.entries(jobs).map(([who,j])=>({who,chat:j.body.chat})));
  if(u.pathname==='/chats') return json(res,[...db.values()].map(({id,who,last,turns})=>({id,who,last,turns})));
  if(u.pathname==='/listen'){ const j=jobs[u.searchParams.get('who')];if(!j)return json(res,{},404);res.writeHead(200,{'content-type':'application/x-ndjson','cache-control':'no-store'});for(const m of j.log)res.write(JSON.stringify(m)+'\n');if(j.over)return res.end();j.ears.add(res);res.on('close',()=>j.ears.delete(res));return }
  res.writeHead(404).end();
}).on('error',e=>{ if(e.code==='EADDRINUSE'){console.log('Night Shift is already open on '+URL0);show();return setTimeout(()=>process.exit(0),500)} throw e })
.listen(PORT,'127.0.0.1',()=>{console.log(`Night Shift is open: ${URL0}  (Ctrl+C closes it)\nThe people in it are your own ${AI==='gpt'?'GPT, through Codex':'Claude Code'}, working in ${FOLDER}, ${MODE} mode.\nFriends you play with cannot see or use it.`);show()});
for(const s of['SIGINT','SIGTERM','SIGHUP'])process.on(s,()=>{Object.keys(kids).forEach(stop);process.exit(0)});
