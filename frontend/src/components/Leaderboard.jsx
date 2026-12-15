import { Trophy, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api";

export default function Leaderboard({ compact=false }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(()=>{
    const controller = new AbortController();
    let timer;
    async function load() {
      try {
        const {data}=await api.get("/api/leaderboard",{signal:controller.signal});
        if (!Array.isArray(data.leaderboard)) throw Error();
        setRows(data.leaderboard);
        setError(false);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) timer=setTimeout(load,30000);
      }
    }
    load();
    return ()=>{controller.abort(); clearTimeout(timer);};
  },[retry]);
  return <section className="panel ranking" aria-label="Volunteer rankings">
    <div className="panel-title">
      <Trophy size={21}/><h2>{compact?"Top volunteers":"Volunteer rankings"}</h2>
      {compact&&<a href="/leaderboard">View all <ArrowUpRight size={16}/></a>}
    </div>
    {error&&<p role="alert">Rankings could not refresh. <button className="underline" onClick={()=>setRetry(n=>n+1)}>Retry</button></p>}
    {!rows&&!error&&<p role="status">Loading rankings…</p>}
    {rows?.length===0&&<p>Rankings appear after the first completed pickup.</p>}
    {rows?.length>0&&<table>
      <thead><tr><th scope="col">Rank</th><th scope="col">Volunteer</th><th scope="col">Pickups</th><th scope="col">Urgent</th><th scope="col">Points</th></tr></thead>
      <tbody>{rows.slice(0,compact?5:25).map((row,i)=><tr key={row.user_id||i}>
        <td><span>{row.rank||i+1}</span></td><th scope="row">{row.name||"Volunteer"}</th>
        <td>{row.pickups??0}</td><td>{row.urgent_rescues??0}</td><td>{row.points??0}</td>
      </tr>)}</tbody>
    </table>}
  </section>;
}
