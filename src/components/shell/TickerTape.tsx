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
      <b>{item.symbol}</b> {item.name} <i className={item.up ? "up" : "dn"}>{item.up ? "▲" : "▼"} {item.move}</i>
    </span>
  );
}

/** Club news remains still and can be scrolled by touch or keyboard. */
export function TickerTape({ items }: TickerTapeProps) {
  if (items.length === 0) return null;
  return (
    <div className="tape" role="region" aria-label="Club news" tabIndex={0}>
      <div className="tape__track">
        {items.map((item) => (
          <Item key={item.symbol + item.name} item={item} />
        ))}
      </div>
    </div>
  );
}
