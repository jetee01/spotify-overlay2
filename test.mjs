import assert from 'node:assert/strict'
import worker from './worker.js'
import http from 'node:http'
const db=new Map()
const env={MUSIC:{
 async get(k,kind){return kind==='json'?JSON.parse(db.get(k)||'null'):db.get(k)||null},
 async put(k,v){db.set(k,v)},async delete(k){db.delete(k)}
},SPOTIFY_CLIENT_ID:'mock',REDIRECT_URI:'https://test.local/callback'}
let cookie='',playing=true
globalThis.fetch=async url=>{
 if(url.startsWith('https://raw.githubusercontent.com/jetee01/spotify-overlay/main/pages/')) return new Response((await import('node:fs')).readFileSync('pages/'+url.split('/pages/')[1]))
 if(url.includes('/api/token'))return Response.json({access_token:'demo',refresh_token:'mock',expires_in:3600})
 if(url.endsWith('/me'))return Response.json({id:'demo',display_name:'Luna'})
 return playing?Response.json({is_playing:true,progress_ms:84000,item:{name:'Céu de Algodão',uri:'spotify:track:1234567890123456789012',artists:[{name:'Luna Aoki'}],album:{name:'Ao vivo',images:[{url:'/train.webp'}]},duration_ms:222000}}):new Response(null,{status:204})
}
function call(path,data,auth=cookie){
 return worker.fetch(new Request((process.argv.includes('--serve')?'http://127.0.0.1:3939':'https://test.local')+path,{method:data?'POST':'GET',headers:{cookie:auth,'Content-Type':'application/json'},body:JSON.stringify(data)}),env)
}
assert.equal((await call('/api/settings')).status,401)
const login=await call('/login')
const state=new URL(login.headers.get('location')).searchParams.get('state')
const callback='/callback?code=test&state='+state
assert.equal((await call(callback)).status,400)
cookie=login.headers.get('set-cookie').split(';')[0]
const cb=await call(callback)
assert.equal(cb.status,302)
cookie=cb.headers.get('set-cookie').split(';')[0]
const profile=await (await call('/api/profile')).json()
const id=profile.overlay_url.split('/').pop()
assert.match(await (await call('/chat/'+id)).text(),/Céu de Algodão/)
assert.equal((await call('/api/overlay/'+id+'/settings',{width:550},'')).status,405)
const read=async(path='/api/settings')=>(await call(path)).json()
let {book}=await read()
assert.equal(book.items.length,4)
db.set('overlay_settings:'+id,JSON.stringify({playerStyle:'bunny',width:380}))
book=(await read()).book
assert.equal(book.active,'original')
assert.equal(book.items[0].settings.width,380)
const old=structuredClone(book)
book.active='fps'
book.items[1].settings.seconds=30
book.items.push({id:'test',name:'Teste',settings:{playerStyle:'pixel',autoColors:false,mode:'playing',shade:1}})
const write=async b=>call('/api/settings',b)
const saved=await (await write(book)).json()
assert.equal(saved.book.active,'fps')
assert.equal((await write(old)).status,409)
const base='/api/overlay/'+id+'/settings'
const pub=await read(base)
assert.equal(pub.settings.playerStyle,'island')
assert.equal(pub.book,undefined)
assert.equal((await read(base+'?preset=test')).settings.playerStyle,'pixel')
assert.equal((await call(base+'?preset=missing')).status,404)
book=saved.book
for(const playerStyle of "classic vinyl vertical glass bunny neon compact cinematic minimal pill ticker outline island liquid kawaii kitten cassette cyberpunk aurora polaroid pixel smailwolf".split(' ')){
 book.items[2].settings.playerStyle=playerStyle
 const r=await write(book)
 assert.equal(r.status,200)
 book=(await r.json()).book
 assert.equal((await read(base)).settings.playerStyle,playerStyle)
}
for(const invalid of [{width:2},{effect:'x'},{seconds:99},{mode:'xx'},{playerStyle:'unknown'}]){
 const b=structuredClone(book);Object.assign(b.items[0].settings,invalid);assert.equal((await write(b)).status,400)
}
assert.equal((await call('/api/control',{action:'pause'},'')).status,401)
for(const action of ['pause','play','previous','next','shuffle','like']){
 const r=await call('/api/control',{action,state:true,uri:'spotify:track:1234567890123456789012'})
 assert.equal(r.status,200)
}
db.delete('presets22:'+id)
db.delete('overlay_settings:'+id)
assert.match(await (await call('/dashboard')).text(),/_next/)
assert.ok((await (await call('/overlay/'+id)).text()).includes('_next'))
console.log('OK login, sessão, migração, 22 estilos, presets, links, revisão, validação, comandos e painel')
if(process.argv.includes('--serve')){
 http.createServer(async(req,res)=>{
 try{
 const chunks=[]
 for await(const c of req)chunks.push(c)
 const r=await call(req.url,chunks.length?JSON.parse(Buffer.concat(chunks)):undefined)
 res.writeHead(r.status,Object.fromEntries(r.headers))
 res.end(Buffer.from(await r.arrayBuffer()))
 }catch{res.writeHead(500);res.end()}
 }).listen(3939,'127.0.0.1')
}
