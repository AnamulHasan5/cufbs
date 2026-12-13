import Link from "next/link";
import { FlapText } from "@/components/live/FlapText";
import { pad2 } from "@/lib/time";
import type { LeaderboardRow } from "@/lib/types";

interface MarketBoardProps {
  rows: readonly LeaderboardRow[];
}

const FLAP_STAGGER_MS = 90;

/** The top of the leaderboard, as a departures-style board. */
export function MarketBoard({ rows }: MarketBoardProps) {
  const top = rows.slice(0, 5);
  return (
    <section className="sec sec--board" id="board" aria-labelledby="board-h">
      <div className="sec__head">
        <p className="label">02 — Market board</p>
        <h2 id="board-h" className="h2">
          The leaderboard
          <br />
          never closes.
        </h2>
        <p className="note mono">Points from every competition FBS members enter</p>
      </div>
      {top.length === 0 ? (
        <p className="note mono">No points standings yet. See the Bizsphere 1.0 results on the full leaderboard.</p>
      ) : (
        <ol className="board">
          {top.map((row, i) => (
            <li key={row.holder}>
              <span className="rk">{pad2(i + 1)}</span>
              <FlapText className="flap" text={row.holder.toUpperCase()} delayMs={i * 2 * FLAP_STAGGER_MS} />
              <FlapText className="flap pts mono" text={row.points.toLocaleString("en")} delayMs={(i * 2 + 1) * FLAP_STAGGER_MS} />
              <span className={`chg${row.wins > 0 ? " up" : " flat"}`}>
                {row.wins > 0 ? `▲ ${row.wins} ${row.wins === 1 ? "win" : "wins"}` : "— 0 wins"}
                {row.sample && <span className="tag">Sample</span>}
              </span>
            </li>
          ))}
        </ol>
      )}
      <Link className="more" href="/leaderboard">
        Full leaderboard →
      </Link>
    </section>
  );
}
