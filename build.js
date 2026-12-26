// Joins src/ into the one page people open: node build.js
const fs=require('fs'),path=require('path'),vm=require('vm'),d=path.join(__dirname,'src');
const f=fs.readdirSync(d).filter(n=>/^\d/.test(n)).sort().map(n=>fs.readFileSync(path.join(d,n),'utf8'));
new vm.Script(f.slice(1).join('').split('\n</script>')[0]); // stops here if there is a typo
fs.writeFileSync(path.join(__dirname,'index.html'),f.join('')); console.log('index.html built');
