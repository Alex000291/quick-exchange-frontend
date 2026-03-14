import { useState } from 'react'
import type { Side } from '../types'

interface Props {
  onSubmit: (side: Side, price: number, quantity: number) => Promise<void>
}

export function OrderForm({ onSubmit }: Props) {
  const [price, setPrice] = useState('')
  const [qty, setQty] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (side: Side) => {
    const p = parseFloat(price)
    const q = parseFloat(qty)
    if (!isFinite(p) || !isFinite(q) || p <= 0 || q <= 0) return
    setBusy(true)
    await onSubmit(side, p, q)
    setBusy(false)
  }

  return (
    <div className="form">
      <div className="form-fields">
        <label className="form-field">
          <span className="form-label">PRICE</span>
          <input
            type="number"
            value={price}
            onChange={e => setPrice(e.target.value)}
            placeholder="0.00"
            min="0"
            step="any"
          />
        </label>
        <label className="form-field">
          <span className="form-label">QTY</span>
          <input
            type="number"
            value={qty}
            onChange={e => setQty(e.target.value)}
            placeholder="0.0000"
            min="0"
            step="any"
          />
        </label>
      </div>
      <div className="form-btns">
        <button className="btn-buy" onClick={() => submit('buy')} disabled={busy}>
          BUY
        </button>
        <button className="btn-sell" onClick={() => submit('sell')} disabled={busy}>
          SELL
        </button>
      </div>
    </div>
  )
}
