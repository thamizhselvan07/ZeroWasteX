import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { createHash, randomUUID } from 'node:crypto'
import { pathToFileURL } from 'node:url'

const minute=60000, day=1440*minute
const areas=['Adyar','Mylapore','Anna Nagar','Velachery','T. Nagar','Besant Nagar']
const samples=[
 ['Lemon rice & poriyal',18,45,'Veg','Contains peanuts'],
 ['Bakery bread basket',12,90,'Veg','Contains wheat and milk'],
 ['Chicken biryani',24,115,'Non-veg','Contains milk'],
 ['Fresh fruit boxes',10,180,'Veg','Ingredients unverified'],
 ['Idli & chutney',32,210,'Veg','Contains coconut'],
 ['Vegetable wraps',16,240,'Veg','Contains wheat']
]
function check(ok,message,status=400){
 if(!ok)throw Object.assign(new Error(message),{status})
}
function board(now){
 return {version:0,items:samples.map(([name,count,mins,diet,note],i)=>({
  id:randomUUID(),name,count,area:areas[i],diet,note,end:now+mins*minute,state:'available'
 }))}
}
function apply(data,body,now){
 check(body.version===data.version,'This board has changed. Refresh and try again.',409)
 const {action,id,name,area,count,diet,mins,note}=body
 if(action==='post'){
  check(data.items.length<60,'This demo is full. Start a new board.',409)
  check(typeof name==='string'&&name.trim().length>=2&&name.length<=60,'Enter a food name.')
  check(typeof note==='string'&&note.trim()&&note.length<=120,'Add ingredient or allergen information.')
  check(areas.includes(area)&&['Veg','Non-veg'].includes(diet),'Select an area and food type.')
  check(Number.isInteger(count)&&count>=1&&count<=500&&[30,60,120,180,240].includes(mins),'Check portions and pickup time.')
  data.items.unshift({id:randomUUID(),name:name.trim(),area,count,diet,note:note.trim(),end:now+mins*minute,state:'available',posted:true})
 }else{
  const item=data.items.find(i=>i.id===id)
  check(item&&item.end>now,'Pickup window closed.',409)
  const next={reserve:['available','reserved'],release:['reserved','available'],collect:['reserved','collected'],withdraw:['available','withdrawn']}[action]
  check(Array.isArray(next)&&item.state===next[0]&&(action!=='withdraw'||item.posted),'Action unavailable.',409)
  item.state=next[1]
  if(action==='collect')item.collectedAt=now
 }
 data.version++
}
export function service(path,clock=Date.now){
 const db=new DatabaseSync(path)
 db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS boards(key TEXT PRIMARY KEY, updated INTEGER, data TEXT); CREATE INDEX IF NOT EXISTS age ON boards(updated)')
 const read=db.prepare('SELECT data FROM boards WHERE key=?')
 const save=db.prepare('INSERT OR REPLACE INTO boards VALUES(?,?,?)')
 const cleanup=()=>db.prepare('DELETE FROM boards WHERE updated<=?').run(clock()-day)
 const timer=setInterval(cleanup,3600000).unref()
 const server=createServer(async(req,res)=>{
  const origin=req.headers.origin
  if(['https://zero-waste-x.vercel.app','http://localhost:5173','http://127.0.0.1:5173'].includes(origin)){
   res.setHeader('Access-Control-Allow-Origin',origin)
   res.setHeader('Vary','Origin')
  }
  res.setHeader('Access-Control-Allow-Headers','Content-Type, X-Board')
  res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS')
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Type','application/json')
  const reply=(code,data)=>{res.writeHead(code);res.end(JSON.stringify(data))}
  try{
   if(req.method==='OPTIONS')return reply(204)
   if(req.url==='/health')return reply(200,{status:'ok',mode:'demo',storage:'sqlite',version:1})
   check(req.url==='/board'&&['POST','GET'].includes(req.method),'Unknown endpoint.',404)
   const token=req.headers['x-board']
   check(typeof token==='string'&&/^[a-f0-9-]{36}$/.test(token),'Open a demo board.',400)
   const key=createHash('sha256').update(token).digest('hex')
   let raw=''
   for await(const chunk of req){raw+=chunk;check(raw.length<2048,'Request too large.',413)}
   const now=clock()
   cleanup()
   const old=read.get(key)
   const data=old?JSON.parse(old.data):board(now)
   if(req.method==='POST'){
    check(old,'Board expired. Refresh to restart.',409)
    const body=JSON.parse(raw)
    check(body&&typeof body==='object','Invalid request.')
    apply(data,body,now)
   }
   if(!old||req.method==='POST'){
    if(!old)check(db.prepare('SELECT count(*) AS n FROM boards').get().n<3000,'Demo at capacity.',503)
    save.run(key,now,JSON.stringify(data))
   }
   reply(200,{...data,areas,now})
  }catch(e){reply(e.status||(e instanceof SyntaxError?400:500),{message:e.status?e.message:'Unable to process request.'})}
 })
 server.on('close',()=>{clearInterval(timer);db.close()})
 return server
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 service(process.env.DB_PATH||'demo.sqlite').listen(Number(process.env.PORT||8080),'0.0.0.0')
}
