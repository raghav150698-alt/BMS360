process.chdir(__dirname)
const url = 'http://127.0.0.1:'+Number(process.env.BMS_PORT||3611)+'/'
async function ready() {
  try {
    const r = await fetch(url, {signal: AbortSignal.timeout(1800),redirect:'error'})
    return r.ok && (await r.text()).includes('BMS 360')
  } catch { return false }
}
async function launch() {
  if (!await ready()) {
    require('./server.js')
    if (!await ready()) throw Error('Dashboard did not respond at '+url)
  }
  console.log('Verified BMS 360 at '+url)
  if (process.argv.includes('--check')) return process.exit(0)
  require('node:child_process').execFile('rundll32.exe',['url.dll,FileProtocolHandler',url], {windowsHide:true}, err=>{
    if(err) console.log('Open '+url+' in Chrome.')
  })
}
launch().catch(e=>{console.error(e.message);process.exit(1)})
