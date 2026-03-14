import { useState } from 'react'
import type { WalletBalance, UserOrder } from '../types'

type Tab = 'balance' | 'orders'

interface Props {
  wallet:      WalletBalance | null
  orders:      UserOrder[]
  isLoggedIn:  boolean
  onDeposit:   (asset: 'USDT' | 'BTC') => void
  onCancel:    (orderId: string) => void
}

export function BottomPanel({ wallet, orders, isLoggedIn, onDeposit, onCancel }: Props) {
  const [tab, setTab] = useState<Tab>('balance')

  if (!isLoggedIn) {
    return (
      <div className="bottom-panel">
        <div className="bottom-empty">Login to view balance &amp; orders</div>
      </div>
    )
  }

  return (
    <div className="bottom-panel">
      <div className="bottom-tabs">
        <button className={`btab${tab === 'balance' ? ' active' : ''}`} onClick={() => setTab('balance')}>BALANCE</button>
        <button className={`btab${tab === 'orders'  ? ' active' : ''}`} onClick={() => setTab('orders')}>ORDERS</button>
      </div>

      {tab === 'balance' && (
        <div className="balance-tab">
          {wallet?.USDT && wallet?.BTC ? (
            <table className="balance-table">
              <thead>
                <tr><th>ASSET</th><th>AVAILABLE</th><th>LOCKED</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td className="asset-name">USDT</td>
                  <td>{wallet.USDT.available.toFixed(2)}</td>
                  <td className="locked">{wallet.USDT.locked.toFixed(2)}</td>
                </tr>
                <tr>
                  <td className="asset-name">BTC</td>
                  <td>{wallet.BTC.available.toFixed(6)}</td>
                  <td className="locked">{wallet.BTC.locked.toFixed(6)}</td>
                </tr>
              </tbody>
            </table>
          ) : (
            <div className="bottom-empty">Loading…</div>
          )}
          <div className="deposit-btns">
            <button className="dep-btn" onClick={() => onDeposit('USDT')}>+ 10 000 USDT</button>
            <button className="dep-btn" onClick={() => onDeposit('BTC')}>+ 1 BTC</button>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="orders-tab">
          {orders.length === 0 ? (
            <div className="bottom-empty">No open orders</div>
          ) : (
            <table className="orders-table">
              <thead>
                <tr><th>SIDE</th><th>PRICE</th><th>QTY</th><th>FILLED</th><th>STATUS</th><th></th></tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td className={o.side === 'buy' ? 'side-buy' : 'side-sell'}>{o.side.toUpperCase()}</td>
                    <td>{o.price.toFixed(2)}</td>
                    <td>{o.quantity.toFixed(4)}</td>
                    <td>{o.filled.toFixed(4)}</td>
                    <td className="order-status">{o.status}</td>
                    <td>
                      <button className="cancel-btn" onClick={() => onCancel(o.id)}>✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
