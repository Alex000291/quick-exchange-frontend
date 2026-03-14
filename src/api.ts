import type { Snapshot, Side, Candle, Interval, WalletBalance, UserOrder, TradeMarker } from './types'
import { authHeader } from './auth'

const BASE = 'http://localhost:3001'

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
  const h = authHeader()
  console.log('[fetchWallet] token present:', 'Authorization' in h)
  const res = await fetch(`${BASE}/wallet`, { headers: h, credentials: 'include' })
  if (!res.ok) {
    const body = await res.text()
    console.log('[fetchWallet] 401 body:', body)
    throw new Error('wallet fetch failed')
  }
  return res.json()
}

export async function deposit(asset: 'USDT' | 'BTC', amount: number): Promise<WalletBalance> {
  const res = await fetch(`${BASE}/wallet/deposit`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    credentials: 'include',
    body: JSON.stringify({ asset, amount }),
  })
  if (!res.ok) throw new Error('deposit failed')
  const data = await res.json() as { balance: WalletBalance }
  return data.balance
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
