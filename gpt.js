// One person in the office thinking with GPT: their own `codex app-server`, on the ChatGPT plan Codex is signed in to.
// server.js gives it hooks: note (something happened), sid (the session to remember), lost (that session is gone).
const {spawn}=require('child_process'), path=require('path');
const SIGNIN='My phone line to GPT is signed out. In Terminal run: codex login   Then talk to me again.';
const NOKEY='Codex wanted to use an API key, and that would cost tokens, so I stopped. In Terminal run: codex login   and pick Sign in with ChatGPT.';
const MISSING='I cannot find Codex on this computer. In Terminal run: npm install -g @openai/codex && codex login   Then talk to me again.';
const plain=c=>{const m=/^\S*sh -l?c (?:'([\s\S]*)'|"([\s\S]*)")$/.exec(c||'');return!m?String(c||''):m[1]!==undefined?m[1].replace(/'"'"'|'\\''/g,"'"):m[2].replace(/\\(["\\$`])/g,'$1')}, base=f=>path.basename(String(f||''));
const files=i=>(i?.changes||[]).map(c=>base(c.path)).join(', ')||'a file';
const doing=i=>({commandExecution:()=>plain(i.command),fileChange:()=>'Editing '+files(i),webSearch:()=>'Searching the web'+(i.query?' for '+i.query:''),mcpToolCall:()=>'Using '+String(i.tool||'').replace(/[_-]/g,' '),collabAgentToolCall:()=>'Getting help',imageGeneration:()=>'Drawing something'})[i.type]?.().split('\n')[0].slice(0,140);
module.exports=function({bin,env,folder,mode,effort,model,sid,instructions},on){
  const e={...env};for(const k of Object.keys(e))if(/^(OPENAI_|CODEX_)/.test(k)&&k!=='CODEX_HOME')delete e[k];
  // auto: works in its folder and a reviewer checks anything beyond it. manual: looks around freely, asks before it changes or runs things.
  const auto=mode==='auto', how={cwd:folder,approvalPolicy:auto?'on-request':'untrusted',approvalsReviewer:auto?'auto_review':'user',sandbox:auto?'workspace-write':'read-only',developerInstructions:instructions,...(model?{model}:{})};
  const p=spawn(bin,['app-server','-c','notify=[]','-c','model_provider="openai"','-c','sandbox_workspace_write.network_access=true'],{env:e,cwd:folder});
  const k={p,asks:Object.create(null),text:''}, waits=new Map(), items=new Map(); let n=0,buf='',err='',thread='',turn='',last='',dead=false;
  const out=o=>p.stdin.write(JSON.stringify(o)+'\n'), call=(method,params)=>new Promise((ok,no)=>{waits.set(++n,{ok,no});out({id:n,method,params})});
  const end=o=>{turn='';k.asks=Object.create(null);on.note(k.cut?{done:1,stopped:1}:o);k.cut=false;clearTimeout(k.cutT)};
  const bad=x=>{const t=String(x?.message||''),i=x?.codexErrorInfo;return i==='unauthorized'||/log.?in|unauthorized|401/i.test(t)?SIGNIN:/^(usageLimit|rateLimit|sessionBudget)/.test(i)?'I need a breather. Your ChatGPT plan hit its limit. Try again in a bit.':t.slice(0,400)||'Something went wrong in Codex.'};
  p.stdin.on('error',()=>{});p.stderr.setEncoding('utf8').on('data',d=>err=(err+d).slice(-800));
  p.on('error',x=>{dead=true;on.over(x.code==='ENOENT'?MISSING:'I cannot start Codex on this computer.')});
  p.on('exit',()=>{if(!dead)on.over('Codex hung up on me. Try again.')});
  p.stdout.setEncoding('utf8').on('data',d=>{buf+=d;const l=buf.split('\n');buf=l.pop();for(const s of l){let m;try{m=JSON.parse(s)}catch(_){continue}hear(m)}});
  function hear(m){ const q=m.params||{};
    if(m.id!==undefined&&!m.method){const w=waits.get(m.id);waits.delete(m.id);return m.error?w?.no(m.error):w?.ok(m.result)}
    if(m.id!==undefined)return asked(m,q);
    if(q.threadId&&q.threadId!==thread)return; // helpers it started talk on their own threads
    if(m.method==='turn/started')turn=q.turn.id;
    else if(m.method==='item/agentMessage/delta'){const gap=k.text&&last!==q.itemId?'\n\n':'';last=q.itemId;k.text+=gap+q.delta;on.note({t:gap+q.delta})}
    else if(m.method==='item/started'){items.set(q.item.id,q.item);const s=doing(q.item);if(s)on.note({step:s})}
    else if(m.method==='serverRequest/resolved'){const id=String(q.requestId);if(id in k.asks){delete k.asks[id];on.note({answered:id})}}
    else if(m.method==='turn/completed'){items.clear();const t=q.turn;end(t.status==='failed'?{error:bad(t.error)}:t.status==='interrupted'?{done:1,stopped:1}:{done:1})} }
  function asked(m,q){ const id=String(m.id),ask=(what,why,full,yes,no)=>{k.asks[id]={id:m.id,yes,no};on.note({ask:{id,what,why:String(why||'').slice(0,300),full:String(full||'')}})};
    if(m.method==='item/commandExecution/requestApproval')return q.networkApprovalContext?ask('go online',q.reason,q.networkApprovalContext.host,{decision:'accept'},{decision:'decline'}):ask('run a command',q.reason,plain(q.command),{decision:'accept'},{decision:'decline'});
    if(m.method==='item/fileChange/requestApproval'){const i=items.get(q.itemId);return ask('change '+files(i),q.reason,(i?.changes||[]).map(c=>c.path+'\n'+c.diff).join('\n\n')||q.grantRoot,{decision:'accept'},{decision:'decline'})}
    if(m.method==='item/permissions/requestApproval')return ask('reach more of this computer',q.reason,JSON.stringify(q.permissions,null,1),{permissions:Object.fromEntries(Object.entries(q.permissions||{}).filter(([,v])=>v!=null)),scope:'turn'},{permissions:{},scope:'turn'});
    if(m.method==='mcpServer/elicitation/request'){const no={action:'decline',content:null,_meta:null};return q.mode==='form'&&!Object.keys(q.requestedSchema?.properties||{}).length?ask('use '+q.serverName,q.message,JSON.stringify(q._meta?.tool_params??q._meta??{},null,1),{action:'accept',content:{},_meta:null},no):out({id:m.id,result:no})}
    out({id:m.id,error:{code:-32601,message:'Not available in the office'}}) }
  const ready=(async()=>{ await call('initialize',{clientInfo:{name:'night_shift',title:'Night Shift',version:'1.0.0'},capabilities:null});out({method:'initialized'});
    const {account}=await call('account/read',{});if(!account)throw{say:SIGNIN};if(account.type!=='chatgpt')throw{say:NOKEY};
    if(sid)try{await call('thread/resume',{threadId:sid,excludeTurns:true,...how});return thread=sid}catch(_){on.lost();return new Promise(()=>{})}
    thread=(await call('thread/start',how)).thread.id;on.sid(thread);return thread })();
  ready.catch(()=>{});
  k.say=async text=>{k.text=last='';try{await ready;if(k.cut)return end({done:1});const r=await call('turn/start',{threadId:thread,input:[{type:'text',text,text_elements:[]}],effort});turn=turn||r.turn.id;if(k.cut)k.halt()}catch(x){end({error:x?.say||bad(x)})}};
  k.answer=(id,ok)=>{const a=k.asks[id];delete k.asks[id];out({id:a.id,result:ok?a.yes:a.no})};
  k.halt=()=>{if(turn)call('turn/interrupt',{threadId:thread,turnId:turn}).catch(()=>{})};
  return k };
