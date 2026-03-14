import type { Snapshot } from '../types'

interface Props {
  snapshot: Snapshot | null
}

export function OrderBook({ snapshot }: Props) {
  const asks = snapshot ? [...snapshot.asks].reverse() : []
  const bids = snapshot?.bids ?? []

  const midPrice = snapshot && snapshot.asks.length > 0 && snapshot.bids.length > 0
    ? ((snapshot.asks[0].price + snapshot.bids[0].price) / 2).toFixed(2)
    : '—'

  const maxQty = Math.max(...[...asks, ...bids].map(l => l.quantity), 1)
  const pct = (qty: number) => `${(qty / maxQty * 100).toFixed(2)}%`

  return (
    <div className="ob">
      <div className="ob-col-header">
        <span>PRICE</span>
        <span>QTY</span>
      </div>

      <div className="ob-asks">
        {asks.map((lvl, i) => (
          <div
            key={i}
            className="ob-row"
            style={{ background: `linear-gradient(to right, rgba(220,60,60,0.15) ${pct(lvl.quantity)}, transparent ${pct(lvl.quantity)})` }}
          >
            <span className="ob-price-ask">{lvl.price.toFixed(2)}</span>
            <span className="ob-qty">{lvl.quantity.toFixed(4)}</span>
          </div>
        ))}
      </div>

      <div className="ob-mid-bar">
        <span className="ob-mid-price">{midPrice}</span>
      </div>

      <div className="ob-bids">
        {bids.map((lvl, i) => (
          <div
            key={i}
            className="ob-row"
            style={{ background: `linear-gradient(to right, rgba(50,190,90,0.15) ${pct(lvl.quantity)}, transparent ${pct(lvl.quantity)})` }}
          >
            <span className="ob-price-bid">{lvl.price.toFixed(2)}</span>
            <span className="ob-qty">{lvl.quantity.toFixed(4)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
