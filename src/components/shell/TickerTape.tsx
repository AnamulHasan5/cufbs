export interface TapeItem {
  symbol: string;
  name: string;
  move: string;
  up: boolean;
}

interface TickerTapeProps {
  items: readonly TapeItem[];
}

function Item({ item }: { item: TapeItem }) {
  return (
    <span className="tk">
      <b>{item.symbol}</b> {item.name} <i className={item.up ? "up" : "dn"}>{item.move}</i>
    </span>
  );
}

/**
 * Club news on a loop. The track is duplicated so the marquee is seamless; the
 * second pass is hidden from assistive tech, and reduced motion turns the wire
 * into a plain horizontal scroller.
 */
export function TickerTape({ items }: TickerTapeProps) {
  if (items.length === 0) return null;
  return (
    <div className="tape" role="region" aria-label="Club news">
      <div className="tape__viewport" tabIndex={0} aria-label="News items" role="group">
        <div className="tape__track">
          <div className="tape__run">
            {items.map((item) => (
              <Item key={item.symbol + item.name} item={item} />
            ))}
          </div>
          <div className="tape__run" aria-hidden="true">
            {items.map((item) => (
              <Item key={`copy-${item.symbol}-${item.name}`} item={item} />
            ))}
          </div>
        </div>
      </div>
      <label className="tape__control">
        <input className="sr" type="checkbox" />
        <span className="tape__pause" aria-hidden="true">Pause</span>
        <span className="tape__resume" aria-hidden="true">Resume</span>
        <span className="sr">Pause or resume club news</span>
      </label>
    </div>
  );
}
