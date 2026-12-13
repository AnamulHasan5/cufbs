import type { Metadata } from "next";
import { BizsphereResults } from "@/components/page/BizsphereResults";
import { PageHead } from "@/components/page/PageHead";
import { buildLeaderboard, getAchievements } from "@/lib/data/repo";
import { pad2 } from "@/lib/time";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Points and wins from every competition FBS members enter.",
};

export default async function LeaderboardPage() {
  const achievements = await getAchievements();
  const board = buildLeaderboard(achievements);
  const history = [...achievements].sort((a, b) => b.year - a.year || b.points - a.points);

  return (
    <>
      <PageHead
        label="Market board / all time"
        title="The leaderboard."
        lead="Published competition results and club standings. Prizes are separate from leaderboard points."
      />
      <BizsphereResults />
      <section className="body" aria-labelledby="standings-h">
        <h2 id="standings-h" className="label">Standings</h2>
        {board.length === 0 ? (
          <p className="empty mono">No points standings published yet.</p>
        ) : (
          <table className="lb">
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Team or member</th>
                <th scope="col" className="num">Points</th>
                <th scope="col" className="num hide-sm">Wins</th>
                <th scope="col" className="hide-sm">Latest result</th>
              </tr>
            </thead>
            <tbody>
              {board.map((row, i) => (
                <tr key={row.holder}>
                  <td className="n dim">{pad2(i + 1)}</td>
                  <td className="h">
                    {row.holder}
                    {row.sample && <span className="tag">Sample</span>}
                  </td>
                  <td className="n num">{row.points.toLocaleString("en")}</td>
                  <td className="n num hide-sm">{row.wins}</td>
                  <td className="hide-sm dim">{row.latest}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {history.length > 0 && (
        <section className="body" aria-labelledby="results-h">
          <h2 id="results-h" className="label">Every result</h2>
          <table className="lb">
            <thead>
              <tr>
                <th scope="col">Year</th>
                <th scope="col">Result</th>
                <th scope="col" className="hide-sm">Competition</th>
                <th scope="col" className="num">Points</th>
              </tr>
            </thead>
            <tbody>
              {history.map((a) => (
                <tr key={a.id}>
                  <td className="mono dim">{a.year}</td>
                  <td>
                    <b>{a.holder}</b> · {a.title}
                  </td>
                  <td className="hide-sm dim">{a.event}</td>
                  <td className="mono num up">+{a.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
