import PageShell from "../components/PageShell";
import Leaderboard from "../components/Leaderboard";

export default function LeaderboardPage() {
  return <PageShell eyebrow="Community" title="Leaderboard" description="Volunteers ranked by points earned for completed pickups, quantities and urgent rescues.">
    <Leaderboard/>
  </PageShell>;
}
