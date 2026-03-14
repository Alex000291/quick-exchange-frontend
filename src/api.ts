import type { Snapshot, Side, Candle, Interval } from './types'

const BASE = 'http://localhost:3001'

export async function fetchSnapshot(): Promise<Snapshot> {
  const res = await fetch(`${BASE}/snapshot`)
  return res.json()
}

export async function placeOrder(side: Side, price: number, quantity: number) {
  const res = await fetch(`${BASE}/order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ side, price, quantity }),
  })
  return res.json()
}

export async function fetchKline(interval: Interval): Promise<Candle[]> {
  const res = await fetch(`${BASE}/kline?interval=${interval}`)
  return res.json()
}
