import { ArrowRight, Boxes, PackageCheck, ListChecks, HandHeart, Clock3 } from "lucide-react";
import Leaderboard from "../components/Leaderboard";
import MapView from "../components/MapView";
import PageShell from "../components/PageShell";
import { useAppContext } from "../context/AppContext";
import { isCompletedStatus } from "../utils/food";

export default function DashboardPage({navigate}) {
  const {foods, activityFeed, selectedFoodId, setSelectedFoodId, stats, userLocation, loadingState} = useAppContext();
  const now = Date.now();
  const offers = foods.filter(item=>item.status==="available" && Date.parse(item.expiry_time)>now)
    .sort((a,b)=>Date.parse(a.expiry_time)-Date.parse(b.expiry_time));
  const counts = [
    ["Available",offers.length,"#167454"],
    ["Requested",stats.requestedCount,"#d28a20"],
    ["Completed",foods.filter(f=>isCompletedStatus(f.status)).length,"#426489"],
    ["Closed window",foods.filter(f=>f.status==="available").length-offers.length,"#88948f"],
    ["Draft",stats.draftCount,"#9b84ad"]
  ].filter(([,value],i)=>i<3||value);
  const metrics = [
    [Boxes,"Available offers",offers.length,"/discover"],
    [HandHeart,"Requested",stats.requestedCount,"/pickup"],
    [PackageCheck,"Completed pickups",stats.completedCount,"/leaderboard"],
    [ListChecks,"My requests",stats.myActiveRequests,"/my-requests"]
  ];
  return <PageShell eyebrow="Community overview" title="Rescue dashboard"
    description="Track food offers, pickup requests and completed handoffs."
    action={<button className="primary-action" onClick={()=>navigate("/pickup")}>Find a pickup <ArrowRight size={17}/></button>}>
    <section className="metrics" aria-label="Network totals">
      {metrics.map(([Icon,label,value,path])=><div className="panel metric" key={path}>
        <div><span>{label}</span><strong>{loadingState.foods&&!foods.length?"—":value}</strong></div><Icon/>
      </div>)}
    </section>
    <section className="overview">
      <MapView foods={offers} onSelectFood={setSelectedFoodId} selectedFoodId={selectedFoodId} userLocation={userLocation}/>
      <div className="overview-side">
        <section className="panel breakdown">
          <div className="panel-title"><h2>Listing status</h2><span>{foods.length} total</span></div>
          <div className="segments" aria-hidden="true">{counts.map(([label,n,color])=><span key={label} style={{background:color,flex:n}}/>)}</div>
          {counts.map(([label,n,color])=><div key={label} className="status-row"><i style={{background:color}}/>{label}<strong>{n}</strong></div>)}
        </section>
        <section className="panel deadlines">
          <div className="panel-title"><Clock3 size={18}/><h2>Next deadlines</h2></div>
          {offers.slice(0,3).map(f=><button key={f.id} onClick={()=>{setSelectedFoodId(f.id);navigate("/pickup")}}>
            <span>{f.name}</span><time dateTime={f.expiry_time}>{Math.ceil((Date.parse(f.expiry_time)-now)/60000)} min</time>
          </button>)}
          {!offers.length&&<p>No open pickup windows.</p>}
        </section>
      </div>
    </section>
    <div className="summary-grid">
      <Leaderboard compact/>
      <section className="panel timeline">
        <div className="panel-title"><h2>Recent activity</h2></div>
        {!activityFeed.length&&<p>No recent activity.</p>}
        {activityFeed.slice(0,5).map(a=><div key={a.id}><span>{a.message}</span>
          {a.created_at&&<time dateTime={a.created_at}>{new Date(a.created_at).toLocaleString("en-IN",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}</time>}</div>)}
      </section>
    </div>
  </PageShell>;
}
