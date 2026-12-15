import { useState } from "react";
import { LayoutDashboard, Compass, PackageCheck, MapPin, Trophy, Leaf, Plus, Menu, X } from "lucide-react";

const links = [
  ["/dashboard", "Dashboard", LayoutDashboard],
  ["/discover", "Discover", Compass],
  ["/pickup", "Pickups", MapPin],
  ["/my-requests", "My requests", PackageCheck],
  ["/leaderboard", "Leaderboard", Trophy],
];

export default function Navbar({ pathname, currentUser, onNavigate, onLogout }) {
  const [open, toggle] = useState(false);
  const go = path => { toggle(false); if (pathname !== path) onNavigate(path); };
  const current = path => pathname === path ? "page" : undefined;
  return <header className="workspace-bar" onKeyDown={e => {
    if (e.key === "Escape" && open) { toggle(false); document.getElementById("menu-trigger").focus(); }
  }}>
    <div className="workspace-width nav-line">
      <button className="wordmark" onClick={() => go("/dashboard")}><Leaf size={24}/>ZeroWaste<span>X</span></button>
      <button className="menu-trigger" id="menu-trigger" aria-expanded={open} aria-controls="workspace-links" aria-label={open?"Close menu":"Open menu"} onClick={()=>toggle(!open)}>{open?<X/>:<Menu/>}</button>
      <nav id="workspace-links" className={open?"expanded":""} aria-label="Main navigation">
        {links.map(([path,label,Icon])=><button key={path} aria-current={current(path)} onClick={()=>go(path)}><Icon size={17}/>{label}</button>)}
        <button className="mobile-link" onClick={()=>go("/profile")}>Profile</button>
        <button className="mobile-link" onClick={onLogout}>Sign out</button>
      </nav>
      <button className="donate" aria-current={current("/add-food")} onClick={()=>go("/add-food")}><Plus size={18}/>Donate food</button>
      <button className="initials" aria-label="Profile" title={currentUser.name} aria-current={current("/profile")} onClick={()=>go("/profile")}>
        {currentUser.name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join("").toUpperCase()}
      </button>
    </div>
  </header>;
}
