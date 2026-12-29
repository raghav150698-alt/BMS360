process.chdir(__dirname)
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
// Compile feature sources for the existing local server and offline preview.
const modules=['workspace','overview','service','menu','stock','finance','team']
const bundle=modules.map(name=>'// '+name+'\n'+read('src/'+name+'.js')).join('\n')
fs.writeFileSync('app.js',bundle+'\nrefresh();setInterval(refresh,1800)\n')
const css=['base','theme','pages','responsive'].map(name=>read('src/'+name+'.css')).join('\n')
fs.writeFileSync('style.css',css.replace('bms360-mark.svg','data:image/svg+xml;base64,'+fs.readFileSync('bms360-mark.svg').toString('base64')).replace('valases-logo.png','data:image/png;base64,'+fs.readFileSync('valases-logo.png').toString('base64')))
const engine=read('server.js').split('const day=')[1].split("const file=")[0]
const html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css').replace('food.png','data:image/png;base64,'+fs.readFileSync('food.png').toString('base64'))+'</style>').replace(/<script.*<\/script>/,()=>`<script>
const offline=(()=>{
const day=${engine}
const key='valases.restaurant.preview.v1'
return async(path,b,r)=>{
 if(path==='demo')return {token:b.role}
 if(!roles.includes(r))throw Error('Sign in')
 const lock=navigator.locks?.request.bind(navigator.locks)||((key,fn)=>fn())
 return lock(key,()=>{
 let s=localStorage[key]?JSON.parse(localStorage[key]):seed()
 if(!localStorage[key])localStorage[key]=JSON.stringify(s)
 if(path==='state')return b.version===s.version&&b.today===date()?{}:view(s,r)
 let o=act(s,r,b);s.version++;localStorage[key]=JSON.stringify(s);return {id:o?.id}
 })
}
})()
${read('icons.js')}
${read('app.js')}
</script>`)
fs.writeFileSync('BMS360.html',html)
