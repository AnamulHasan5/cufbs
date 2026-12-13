import Link from "next/link";
import type { CSSProperties } from "react";
import { CountUp } from "@/components/live/CountUp";
import { roleDemand } from "@/lib/market";
import type { TeammatePost } from "@/lib/types";

interface OrderBookProps {
  posts: readonly TeammatePost[];
  /** Replaces the home page heading with a plain label on the teammates page. */
  label?: string;
}

const ROWS = 4;

const depth = (value: number, max: number): CSSProperties => ({ "--d": max > 0 ? Math.max(0.18, value / max) : 0 }) as CSSProperties;

/** The teammate finder as an order book: roles in demand on one side, teams hiring on the other. */
export function OrderBook({ posts, label }: OrderBookProps) {
  const demand = roleDemand(posts).slice(0, ROWS);
  const maxDemand = Math.max(0, ...demand.map((d) => d.count));
  const asks = posts.slice(0, ROWS);

  return (
    <section className="sec" id="orderbook" aria-labelledby="ob-h">
      <div className="sec__head">
        {label ? (
          <h2 id="ob-h" className="label">
            {label}
          </h2>
        ) : (
          <>
            <p className="label">05 — Order book</p>
            <h2 id="ob-h" className="h2">
              Need a team?
              <br />
              Place an order.
            </h2>
          </>
        )}
      </div>
      <div className="book">
        <div className="book__side">
          <p className="book__title mono">
            <span>Bids</span>
            <span className="dim">Roles in demand</span>
          </p>
          {demand.length === 0 ? (
            <p className="book__empty mono">No open requests.</p>
          ) : (
            <ul>
              {demand.map((d) => (
                <li key={d.role} style={depth(d.count, maxDemand)}>
                  <b>{d.role}</b>
                  <span>{d.competitions.join(", ")}</span>
                  <em className="mono">×{d.count}</em>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="book__spread">
          <span className="mono dim">Open posts</span>
          <b>
            <CountUp to={posts.length} />
          </b>
          <Link className="btn btn--red" href="/teammates/new">
            Post to the board
          </Link>
        </div>
        <div className="book__side book__side--ask">
          <p className="book__title mono">
            <span>Asks</span>
            <span className="dim">Teams hiring</span>
          </p>
          {asks.length === 0 ? (
            <p className="book__empty mono">No teams hiring right now.</p>
          ) : (
            <ul>
              {asks.map((p, i) => (
                <li key={p.id} style={depth(ROWS - i, ROWS)}>
                  <b>
                    {p.authorName}
                    {p.sample && <span className="tag">Sample</span>}
                  </b>
                  <span>needs {p.rolesNeeded.join(" and ").toLowerCase()}</span>
                  <em className="mono">{p.competition}</em>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
