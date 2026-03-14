export type Side = 'buy' | 'sell'
export type Interval = '1m' | '1h'

export interface Level {
  price: number
  quantity: number
}

export interface Snapshot {
  bids: Level[]
  asks: Level[]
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
