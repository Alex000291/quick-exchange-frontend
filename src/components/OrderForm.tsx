import { useState } from 'react'
import type { Side, WalletBalance } from '../types'

interface Props {
  onSubmit:     (side: Side, price: number, quantity: number) => Promise<void>
  wallet:       WalletBalance | null
  isLoggedIn:   boolean
  onLoginClick: () => void
}

export function OrderForm({ onSubmit, wallet, isLoggedIn, onLoginClick }: Props) {
  const [price, setPrice] = useState('')
  const [qty,   setQty]   = useState('')
  const [busy,  setBusy]  = useState(false)
  const [error, setError] = useState('')

  const p = parseFloat(price)
  const q = parseFloat(qty)

  const canBuy  = wallet && isFinite(p) && isFinite(q) && p > 0 && q > 0
    && wallet.USDT.available >= +(p * q).toFixed(8)
  const canSell = wallet && isFinite(p) && isFinite(q) && p > 0 && q > 0
    && wallet.BTC.available >= q

  const submit = async (side: Side) => {
    if (!isFinite(p) || !isFinite(q) || p <= 0 || q <= 0) return
    setError('')
    setBusy(true)
    try {
      const res = await onSubmit(side, p, q) as any
      if (res?.error) setError(res.error)
    } catch {
      setError('order failed')
    } finally {
      setBusy(false)
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="form">
        <div className="form-login-prompt">
          <span>Login to trade</span>
          <button className="auth-btn" onClick={onLoginClick}>LOGIN</button>
        </div>
      </div>
    )
  }

  return (
    <div className="form">
      <div className="form-fields">
        <label className="form-field">
          <span className="form-label">PRICE</span>
          <input
            type="number" value={price}
            onChange={e => setPrice(e.target.value)}
            placeholder="0.00" min="0" step="any"
          />
        </label>
        <label className="form-field">
          <span className="form-label">QTY</span>
          <input
            type="number" value={qty}
            onChange={e => setQty(e.target.value)}
            placeholder="0.0000" min="0" step="any"
          />
        </label>
      </div>

      {wallet && (
        <div className="form-hints">
          <span>USDT {wallet.USDT.available.toFixed(2)}</span>
          <span>BTC {wallet.BTC.available.toFixed(6)}</span>
        </div>
      )}

      {error && <div className="form-error">{error}</div>}

      <div className="form-btns">
        <button className="btn-buy"  onClick={() => submit('buy')}  disabled={busy || !canBuy}>BUY</button>
        <button className="btn-sell" onClick={() => submit('sell')} disabled={busy || !canSell}>SELL</button>
      </div>
    </div>
  )
}
