import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {service} from './server.mjs'

async function setup(t){
 let now=Date.now()
 const server=service(':memory:',()=>now).listen(0,'127.0.0.1')
 await once(server,'listening')
 t.after(()=>server.close())
 const token=randomUUID()
 async function call(body,key=token){
  const r=await fetch('http://127.0.0.1:'+server.address().port+'/board',{method:body?'POST':'GET',headers:{'X-Board':key},body:JSON.stringify(body)})
  return {status:r.status,...await r.json()}
 }
 return {call,advance:ms=>now+=ms,id:(await call()).items[0].id}
}
test('isolation and concurrent claims',async t=>{
 const {call,id}=await setup(t)
 const results=await Promise.all([1,2].map(()=>call({id,version:0,action:'reserve'})))
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409])
 assert.equal((await call(undefined,randomUUID())).version,0)
})
test('release and collect only once',async t=>{
 const {call,id}=await setup(t)
 for(const [version,action] of ['reserve','release','reserve','collect'].entries())
  assert.equal((await call({version,action,id})).status,200)
 assert.equal((await call({id,version:4,action:'collect'})).status,409)
 assert.equal((await call()).items[0].state,'collected')
})
test('deadline and reset',async t=>{
 const {call,id,advance}=await setup(t)
 await call({version:0,id,action:'reserve'})
 advance(45*60000)
 assert.equal((await call({version:1,id,action:'collect'})).status,409)
 advance(86400000)
 assert.notEqual((await call()).items[0].id,id)
})
test('validate posts and withdraw',async t=>{
 const {call}=await setup(t)
 const food={name:'Rice',action:'post',area:'Adyar',diet:'Veg',note:'Unknown',mins:60,count:2,version:0}
 assert.equal((await call({...food,count:0})).status,400)
 const {items}=await call(food)
 assert.equal(items.length,7)
 assert.equal((await call({version:1,id:items[0].id,action:'withdraw'})).items[0].state,'withdrawn')
})
