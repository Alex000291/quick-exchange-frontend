import type { Snapshot, Side, Candle, Interval, WalletBalance, UserOrder, TradeMarker } from './types'
import { authHeader } from './auth'

const BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? 'http://localhost:3001'

export async function fetchSnapshot(): Promise<Snapshot> {
  const res = await fetch(`${BASE}/snapshot`)
  return res.json()
}

export async function placeOrder(side: Side, price: number, quantity: number) {
  const res = await fetch(`${BASE}/order`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    credentials: 'include',
    body: JSON.stringify({ side, price, quantity }),
  })
  return res.json()
}

export async function fetchKline(interval: Interval): Promise<Candle[]> {
  const res = await fetch(`${BASE}/kline?interval=${interval}`)
  return res.json()
}

export async function fetchWallet(): Promise<WalletBalance> {
  const res = await fetch(`${BASE}/wallet`, { headers: authHeader(), credentials: 'include' })
  if (!res.ok) throw new Error('wallet fetch failed')
  return res.json()
}

export async function fetchMyOrders(): Promise<UserOrder[]> {
  const res = await fetch(`${BASE}/orders/me`, {
    headers: authHeader(),
    credentials: 'include',
  })
  if (!res.ok) throw new Error('orders fetch failed')
  return res.json()
}

export async function fetchMyTrades(): Promise<TradeMarker[]> {
  const res = await fetch(`${BASE}/trades/me`, {
    headers: authHeader(),
    credentials: 'include',
  })
  if (!res.ok) throw new Error('trades fetch failed')
  return res.json()
}

export async function cancelOrder(orderId: string): Promise<void> {
  const res = await fetch(`${BASE}/order/${orderId}`, {
    method:  'DELETE',
    headers: authHeader(),
    credentials: 'include',
  })
  if (!res.ok) throw new Error('cancel failed')
}
