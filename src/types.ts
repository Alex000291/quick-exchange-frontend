export type Side = 'buy' | 'sell'
export type Interval = '1m' | '1h'

export interface Level {
  price: number
  quantity: number
}

export interface Snapshot {
  bids:      Level[]
  asks:      Level[]
  lastPrice: number | null
  timestamp: number
}

export interface Candle {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface Balance      { available: number; locked: number }
export interface WalletBalance { USDT: Balance; BTC: Balance }

export interface UserOrder {
  id: string
  side: Side
  price: number
  quantity: number
  filled: number
  status: string
  timestamp: number
}

export interface TradeMarker {
  time:  number   // ms
  side:  Side
  price: number
  qty:   number
}
