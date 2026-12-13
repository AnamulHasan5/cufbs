import type { CSSProperties } from "react";
import { buildCandles } from "@/lib/market";

const CANDLES = buildCandles();

/** Decorative candle chart for the hero. Drawn on the server; CSS grows it in. */
export function Candles() {
  return (
    <svg className="candles" viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true">
      {CANDLES.map((c, i) => {
        const colour = c.up ? "#ff4136" : "#5a5853";
        const style = { "--i": i } as CSSProperties;
        return (
          <g key={i}>
            <line className="wick" x1={c.wickX} x2={c.wickX} y1={c.high} y2={c.low} stroke={colour} style={style} />
            <rect x={c.x} width={c.width} y={c.top} height={c.height} fill={colour} style={style} />
          </g>
        );
      })}
    </svg>
  );
}
