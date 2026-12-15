import {ArrowUpRight,ArrowRight,Leaf,MapPin,PackageCheck,CalendarClock,HandHeart} from 'lucide-react'
import '../rescue.css'

export function Header(){
 return <header className="zx-head"><a href="/" className="zx-logo"><Leaf fill="#c2ec86"/>ZeroWaste<span>X</span></a>
 <nav><a href="/login">Sign in</a><a className="zx-btn" href="/signup">Join free <ArrowUpRight size={17}/></a></nav></header>
}
function Basket(){
 return <svg viewBox="0 0 510 440" aria-hidden="true" className="zx-art">
 <circle cx="260" cy="219" r="204" fill="#dcf0b4"/>
 <ellipse cx="256" cy="389" rx="186" ry="17" fill="#b4d888"/>
 <g transform="rotate(24 320 230)"><rect x="291" y="22" width="70" height="310" rx="35" fill="#ed9b3b"/>{[65,103,141,179].map(y=><path key={y} d={`M301 ${y+15}l42 -26`} stroke="#ffdd8d" strokeWidth="15" strokeLinecap="round"/>)}</g>
 <path d="M201 260Q40 167 94 80Q184 81 201 260" fill="#32804e"/>
 <path d="M207 264Q145 60 241 39Q280 117 207 264" fill="#0a533d"/>
 <path d="M200 250L125 120M206 245L227 87" stroke="#b0db70" strokeWidth="5"/>
 <circle cx="277" cy="170" r="53" fill="#fc673e"/><path d="M276 135l-35 -15 25 -3 -9 -22 22 17 23 -16 -11 23 21 7z" fill="#176440"/>
 <g transform="rotate(-5 250 290)"><path d="M97 193H406L372 376Q370 391 351 391H150Q131 391 129 372Z" fill="#13533e"/>
 <rect x="84" y="184" width="334" height="36" rx="11" fill="#207953"/>
 <path d="M161 207 Q250 347 342 207" fill="none" stroke="#f9ebc0" strokeWidth="14" strokeLinecap="round"/>
 <path d="M220 321Q222 312 249 337Q274 306 282 325Q293 341 249 365Q208 341 220 321" fill="#ceef8a"/></g>
 <circle cx="400" cy="344" r="49" fill="#ffb430"/><path d="M395 301Q387 256 435 258Q433 295 395 301" fill="#28774c"/>
 <path d="M54 219l8 23 23 8-23 8-8 23-8-23-23-8 23-8zM439 96l7 21 21 7-21 7-7 21-7-21-21-7 21-7z" fill="#f79a3c"/>
 </svg>
}
export default function LandingPage(){
 return <div className="zx"><Header/><main>
 <section className="zx-hero"><div><div className="zx-tag"><MapPin size={16}/> Community food rescue</div>
 <h1>Surplus food.<br/><em>Shared locally.</em></h1>
 <p>Offer extra portions, find food nearby or volunteer for a pickup. See each handoff through from listing to collection.</p>
 <div className="zx-row"><a className="zx-btn" href="/demo">Try a rescue <ArrowRight size={20}/></a><a href="/signup" className="zx-btn alt">Start sharing</a></div>
 <small>Explore six fictional Chennai listings without an account.</small></div><Basket/></section>
 <section className="zx-grid steps">{[[HandHeart,'Offer food','Add portions, a pickup area and a collection deadline.'],[CalendarClock,'Reserve a pickup','Choose a listing you can collect within the window.'],[PackageCheck,'Confirm collection','Mark the handoff complete and track collected portions.']].map(([Icon,title,desc],i)=><article key={title}><Icon/><h2>{i+1}. {title}</h2><p>{desc}</p></article>)}</section>
 </main></div>
}
