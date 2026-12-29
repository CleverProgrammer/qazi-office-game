// Joins src/ into the one page people open: node build.js
const fs=require('fs'),path=require('path'),vm=require('vm'),d=path.join(__dirname,'src');
const f=fs.readdirSync(d).filter(n=>/^\d/.test(n)).sort().map(n=>fs.readFileSync(path.join(d,n),'utf8'));
new vm.Script(f.slice(1).join('').split('\n</script>')[0]); // stops here if there is a typo
f[0]=f[0].replace('<!--trystero-->',()=>'<script>'+fs.readFileSync(path.join(d,'trystero-0.27.0.js'),'utf8').trim()+'</script>'); // what connects friends
const door=fs.readFileSync(path.join(__dirname,'server.js'),'utf8');for(const u of f.join('').match(/const RELAYS='([^']+)/)[1].split(' '))if(!door.includes('wss://'+u))throw Error('server.js does not let the page reach '+u);
fs.writeFileSync(path.join(__dirname,'index.html'),f.join('')); console.log('index.html built');
