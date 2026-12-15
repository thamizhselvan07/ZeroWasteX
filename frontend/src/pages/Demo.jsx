import {useEffect,useRef,useState} from 'react'
import {ArrowRight,Clock,MapPin,Plus,RefreshCw,Leaf,Utensils} from 'lucide-react'
import {Header} from './LandingPage'
const url=import.meta.env.VITE_BOARD_URL||'https://zerowastex-rescue-production.up.railway.app/board'
const stamp=time=>new Date(time).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})
function key(){
 const id=localStorage.getItem('zx-board')||crypto.randomUUID()
 localStorage.setItem('zx-board',id)
 return id
}
export default function Demo(){
 const [data,set]=useState(null),[error,fail]=useState(''),[message,say]=useState('')
 const [page,show]=useState('Explore'),[query,search]=useState(''),[kind,diet]=useState('All types')
 const [order,sort]=useState('Ending soon'),[busy,wait]=useState(false),[now,tick]=useState(Date.now())
 const lock=useRef(false),delta=useRef(0)
 function go(name){show(name);say('');search('');diet('All types')}
 async function sync(body){
  if(lock.current)return
  lock.current=true;wait(true);fail('');say('')
  try{
   const response=await fetch(url,{method:body?'POST':'GET',headers:{'X-Board':key(),'Content-Type':'application/json'},body:body&&JSON.stringify({...body,version:data.version}),signal:AbortSignal.timeout(30000)})
   const result=await response.json()
   if(!response.ok)throw Error(result.message||'Refresh the board to try again.')
   delta.current=result.now-Date.now();tick(result.now);set(result)
   if(body){
    const [view,text]={
     post:['My offers','Offer published. Switch to Explore to simulate a volunteer pickup.'],
     reserve:['Pickups','Pickup reserved. You can release it if your plans change.'],
     release:['Explore','Reservation released.'],collect:['History','Collection recorded.'],withdraw:['My offers','Offer withdrawn.']
    }[body.action]
    go(view);say(text);window.scrollTo(0,0)
   }
  }catch(e){fail(e.message+' Refresh to check the latest status.')}
  finally{lock.current=false;wait(false)}
 }
 useEffect(()=>{
  sync()
  const timer=setInterval(()=>tick(Date.now()+delta.current),10000)
  return ()=>clearInterval(timer)
 },[])
 const items=data?.items||[]
 const collected=items.filter(i=>i.state==='collected')
 const active=items.filter(i=>i.state==='reserved'&&i.end>now)
 const views={'Explore':items.filter(i=>i.state==='available'&&i.end>now),'Pickups':active,'My offers':items.filter(i=>i.posted),'History':items.filter(i=>['collected','withdrawn'].includes(i.state)||i.end<=now)}
 const rows=page==='Explore'?views.Explore.filter(i=>(kind==='All types'||i.diet===kind)&&(i.name+' '+i.area).toLowerCase().includes(query.toLowerCase().trim())).sort((a,b)=>order==='Ending soon'?a.end-b.end:b.count-a.count):views[page]
 function submit(e){
  e.preventDefault()
  const fields=Object.fromEntries(new FormData(e.currentTarget))
  sync({...fields,action:'post',mins:Number(fields.mins),count:Number(fields.count)})
 }
 return <div className="zx"><Header/><main>
 <div className="zx-bar"><div><div className="zx-tag"><MapPin size={16}/> Chennai · Interactive demo</div>
 <h1>Rescue board</h1><p>Fictional pickups only. Use sample details. This board resets after 24 hours without changes.</p></div>
 <button className="zx-btn" disabled={busy} onClick={()=>go('Offer food')}><Plus size={18}/>Offer food</button></div>
 <div className="zx-stats">{[[views.Explore.length,'Available'],[active.length,'Reserved'],[collected.reduce((n,i)=>n+i.count,0),'Portions collected']].map(([n,label])=><div key={label}><b>{n}</b> {label}</div>)}</div>
 <div className="zx-row tabs">{Object.keys(views).map(v=><button aria-pressed={v===page} key={v} onClick={()=>go(v)}>{v}</button>)}
 <button disabled={busy} onClick={()=>sync()}><RefreshCw size={16}/> Refresh</button></div>
 {error&&<p className="zx-error" role="alert">{error}</p>}
 <div role="status">{busy?'Updating board…':message}</div>
 {data&&(page==='Offer food'?<form className="zx-form" onSubmit={submit}><h2>Offer food</h2>
 <label>Food name<input name="name" required minLength={2} maxLength={60} placeholder="Vegetable pulao"/></label>
 <label>Portions<input type="number" name="count" required min="1" max="500" defaultValue="8"/></label>
 <label>Pickup area<select name="area">{data.areas.map(a=><option key={a}>{a}</option>)}</select></label>
 <label>Food type<select name="diet"><option>Veg</option><option>Non-veg</option></select></label>
 <label>Pickup window<select name="mins">{[30,60,120,180,240].map(m=><option key={m} value={m}>{m} minutes</option>)}</select></label>
 <label>Ingredient or allergen notes<input name="note" required maxLength={120} placeholder="Unknown if unverified"/></label>
 <button className="zx-btn" disabled={busy}>Publish demo offer <ArrowRight size={17}/></button><button type="button" onClick={()=>go('Explore')}>Cancel</button></form>:<>
 {page==='Explore'&&<div className="zx-filters"><input type="search" aria-label="Search food or area" placeholder="Search food or area" value={query} onChange={e=>search(e.target.value)}/>
 <select aria-label="Food type" value={kind} onChange={e=>diet(e.target.value)}><option>All types</option><option>Veg</option><option>Non-veg</option></select>
 <select aria-label="Sort offers" value={order} onChange={e=>sort(e.target.value)}><option>Ending soon</option><option>Most portions</option></select></div>}
 {!rows.length&&<p className="py-10">{{Explore:'No matching offers. Change the filters or add a demo offer.',Pickups:'Reserve a pickup from Explore to see it here.',History:'Completed, withdrawn and expired offers appear here.','My offers':'Use Offer food to create your first demo listing.'}[page]}</p>}
 <section className="zx-grid">{rows.map(i=>{
 const state=['available','reserved'].includes(i.state)&&i.end<=now?'expired':i.state
 const mins=Math.ceil((i.end-now)/60000)
 const action=(a,label,alt=false)=><button disabled={busy} className={'zx-btn '+(alt?'alt':'')} onClick={()=>sync({action:a,id:i.id})}>{label}</button>
 return <article key={i.id}><div className="zx-row"><span className="zx-tag">{i.diet==='Veg'?<Leaf size={16}/>:<Utensils size={16}/>}{i.diet}</span>
 <span className={mins<=60?'soon':''}>{['available','reserved'].includes(state)?<><Clock size={15}/> {mins} min left</>:state}</span></div>
 <h2>{i.name}</h2><strong>{i.count} portions · {i.area}</strong><p>{i.note}</p>
 <small>{i.collectedAt?'Collected':'Pickup by'} {stamp(i.collectedAt||i.end)} IST · {state}</small>
 <div className="zx-row">{page==='Explore'&&action('reserve','Reserve pickup')}{state==='reserved'&&<>{action('collect','Confirm collection')}{action('release','Release',true)}</>}{page==='My offers'&&state==='available'&&action('withdraw','Withdraw offer',true)}</div></article>
 })}</section></>)}
 </main></div>
}
