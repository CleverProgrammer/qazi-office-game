#!/usr/bin/env node
// Opens Night Shift with Claude inside it, through the `claude` CLI on this Mac.
//   npm start            → http://127.0.0.1:4190 (add --open to pop the browser)
// Uses the CLI's own Claude plan login. API keys are stripped, and if the CLI ever reports
// that it would bill an API key, the office refuses to talk. Tools are off: chat only.
const http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),{spawn,execFile}=require('child_process');
const PORT=+process.env.PORT||4190, MODEL=process.env.OFFICE_MODEL||'opus', EFFORT=process.env.OFFICE_EFFORT||'low';
const BIN=process.env.CLAUDE_BIN||[path.join(os.homedir(),'.local/bin/claude'),'/opt/homebrew/bin/claude','/usr/local/bin/claude'].find(f=>fs.existsSync(f))||'claude';
const env={...process.env}; for(const k of Object.keys(env)) if(/^(ANTHROPIC_|CLAUDE)/.test(k)&&k!=='CLAUDE_CONFIG_DIR') delete env[k];
const SAVE=process.env.OFFICE_SAVE||path.join(os.homedir(),'.night-shift-levels.json');
const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'night-shift-')); // an empty folder, so no project files or notes come along
const SIGNIN='My phone line to the CLI is signed out. In Terminal run: claude auth login   Then talk to me again.';

const auth=()=>new Promise(done=>execFile(BIN,['auth','status'],{env,cwd,timeout:15000},(e,out)=>{try{const s=JSON.parse(out);done(s.loggedIn?(/api.?key|console|bedrock|vertex|foundry/i.test(s.authMethod+' '+s.apiProvider)?'The CLI is signed in with an API key, and that would cost tokens. In Terminal run: claude auth login --claudeai':null):SIGNIN)}catch(_){done(e&&e.code==='ENOENT'?'I cannot find the claude command on this Mac.':SIGNIN)}}));

let kid=null; // one running claude, kept open so replies start fast
function stop(){ if(kid){const k=kid;kid=null;clearTimeout(k.idle);k.p.kill()} }
function start(system){ stop();
  const p=spawn(BIN,['-p','--input-format','stream-json','--output-format','stream-json','--include-partial-messages','--verbose','--safe-mode','--strict-mcp-config','--tools','','--no-session-persistence','--model',MODEL,'--effort',EFFORT,'--system-prompt',system],{env,cwd});
  const k={p,system,seen:0,cb:null,buf:'',err:''};
  const end=e=>{const c=k.cb;k.cb=null;c?.(e)};
  p.stdout.setEncoding('utf8').on('data',d=>{k.buf+=d;const l=k.buf.split('\n');k.buf=l.pop();for(const s of l){let m;try{m=JSON.parse(s)}catch(_){continue}
    if(m.type==='system'&&m.subtype==='init'&&m.apiKeySource&&m.apiKeySource!=='none'){end({error:'The CLI wanted to use an API key, so I stopped. In Terminal run: claude auth login --claudeai'});if(kid===k)stop();return}
    if(m.type==='stream_event'&&!m.parent_tool_use_id&&m.event?.delta?.type==='text_delta')k.cb?.({t:m.event.delta.text});
    if(m.type==='result'){k.seen++;end(m.is_error?{error:/log.?in|auth/i.test(String(m.result))?SIGNIN:String(m.result||'Something went wrong in the CLI.').slice(0,300)}:{done:1})}}});
  p.stderr.setEncoding('utf8').on('data',d=>k.err=(k.err+d).slice(-600));
  p.stdin.on('error',()=>{});
  p.on('error',()=>end({error:'I cannot start the claude command on this Mac.'}));
  p.on('exit',()=>{end({error:/log.?in|auth/i.test(k.err)?SIGNIN:'The CLI hung up on me. Try again.'});if(kid===k)kid=null});
  return kid=k; }

async function talk(req,res,body){ const {system,turns}=body; if(typeof system!=='string'||!Array.isArray(turns)||!turns.length||turns.at(-1).role!=='user') return res.writeHead(400).end();
  res.writeHead(200,{'content-type':'application/x-ndjson','cache-control':'no-store'}); const put=o=>res.write(JSON.stringify(o)+'\n');
  let gone=false; res.on('close',()=>gone=true);
  if(!kid){const bad=await auth();if(bad){put({error:bad});return res.end()}} if(gone)return;
  if(kid?.cb)stop(); // the last answer was cut off
  const before=turns.slice(0,-1), said=before.filter(m=>m.role==='assistant').length;
  let text=turns.at(-1).content;
  if(!kid||kid.system!==system||kid.seen!==said||before.length&&kid.last!==before.at(-1).content.length){ start(system); kid.seen=said; if(before.length) text='Your conversation so far:\n\n'+before.map(m=>(m.role==='user'?'Them: ':'You: ')+m.content).join('\n\n')+'\n\nTheir new message:\n\n'+text; }
  const k=kid; let out=''; clearTimeout(k.idle); k.idle=setTimeout(()=>{if(kid===k)stop()},20*60e3);
  res.on('close',()=>{if(k.cb&&!res.writableEnded&&kid===k)stop()});
  k.cb=m=>{ if(m.t)out+=m.t; if(m.done){k.last=out.length;res.end()} else {put(m); if(m.error)res.end()} };
  k.p.stdin.write(JSON.stringify({type:'user',message:{role:'user',content:[{type:'text',text}]}})+'\n'); }

const OK=new Set([`127.0.0.1:${PORT}`,`localhost:${PORT}`]);
http.createServer((req,res)=>{ // only this page, on this Mac, may use the CLI
  if(!OK.has(req.headers.host)) return res.writeHead(403).end();
  if(req.method==='POST'&&req.url==='/claude'){ const o=req.headers.origin; if(req.headers['x-night-shift']!=='1'||!o||!OK.has(o.replace('http://',''))) return res.writeHead(403).end();
    let b='';req.setEncoding('utf8').on('data',d=>{b+=d;if(b.length>4e5)req.destroy()}).on('end',()=>{let j;try{j=JSON.parse(b)}catch(_){return res.writeHead(400).end()}talk(req,res,j)}); return; }
  if(req.url==='/save'){ // levels, kept in one small file on this Mac
    if(req.method==='GET') return fs.readFile(SAVE,'utf8',(e,d)=>e&&e.code!=='ENOENT'?res.writeHead(500).end():res.writeHead(200,{'content-type':'application/json','cache-control':'no-store'}).end(d||'{}'));
    const o=req.headers.origin; if(req.method!=='POST'||req.headers['x-night-shift']!=='1'||!o||!OK.has(o.replace('http://',''))) return res.writeHead(403).end();
    let b='';req.setEncoding('utf8').on('data',d=>{b+=d;if(b.length>2000)req.destroy()}).on('end',()=>{try{const s=JSON.stringify(JSON.parse(b));fs.writeFileSync(SAVE+'.new',s);fs.renameSync(SAVE+'.new',SAVE);res.writeHead(204).end()}catch(_){res.writeHead(400).end()}}); return; }
  if(req.method==='GET'&&/^\/(\?.*)?$/.test(req.url)) return fs.readFile(path.join(__dirname,'index.html'),(e,d)=>e?res.writeHead(500).end():res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}).end(d));
  res.writeHead(404).end();
}).on('error',e=>{ if(e.code==='EADDRINUSE'){console.log('Night Shift is already open on http://127.0.0.1:'+PORT);if(process.argv.includes('--open'))spawn('open',['http://127.0.0.1:'+PORT]);process.exit(0)} throw e })
.listen(PORT,'127.0.0.1',()=>{const u='http://127.0.0.1:'+PORT;console.log('Night Shift is open: '+u+'  (Ctrl+C closes it)');if(process.argv.includes('--open'))spawn('open',[u])});
for(const s of['SIGINT','SIGTERM'])process.on(s,()=>{stop();process.exit(0)});
