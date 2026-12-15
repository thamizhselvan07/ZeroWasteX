import { useState } from "react";
import { Leaf, ArrowRight, Eye, EyeOff } from "lucide-react";
import api,{getApiErrorMessage} from "../api";

export default function AccountForm({signup=false,onBack,onSwitch,onSuccess}) {
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [visible,reveal]=useState(false);
  async function submit(event) {
    event.preventDefault();
    if(busy)return;
    const body=Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);setError("");
    try {
      const {data}=await api.post(signup?"/signup":"/login",body);
      onSuccess(data);
    } catch(e){setError(getApiErrorMessage(e,"Please try again."));}
    finally {setBusy(false);}
  }
  return <main className="access">
    <section className="panel">
      <button className="wordmark" onClick={onBack}><Leaf/>ZeroWaste<span>X</span></button>
      <h1>{signup?"Create your account":"Welcome back"}</h1>
      <p>{signup?"Join your local food rescue network.":"Sign in to manage your donations and pickups."}</p>
      <form onSubmit={submit}>
        {signup&&<label>Full name<input required name="name" autoComplete="name" maxLength="90"/></label>}
        <label>Email address<input type="email" autoComplete="email" name="email" required/></label>
        {signup&&<label>Role<select name="role"><option value="volunteer">Volunteer</option><option value="donor">Food donor</option><option value="ngo">NGO</option></select></label>}
        <div><label htmlFor="password">Password</label>
          <div className="password"><input id="password" name="password" required minLength={signup?6:undefined} autoComplete={signup?"new-password":"current-password"} type={visible?"text":"password"}/>
            <button type="button" aria-label={visible?"Hide password":"Show password"} onClick={()=>reveal(!visible)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button>
          </div>{signup&&<small>Use at least six characters.</small>}
        </div>
        {error&&<p role="alert">{error}</p>}
        <button className="primary-action" disabled={busy}>{busy?"Connecting…":signup?"Create account":"Sign in"}<ArrowRight size={18}/></button>
      </form>
      <p>{signup?"Already a member?":"New to ZeroWasteX?"} <button onClick={onSwitch}>{signup?"Sign in":"Create account"}</button></p>
    </section>
  </main>
}
