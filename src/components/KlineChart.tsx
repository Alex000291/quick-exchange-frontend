import { useEffect, useRef, useCallback } from 'react'
import {
  createChart,
  createSeriesMarkers,
  CandlestickSeries,
  type IChartApi,
  type ISeriesApi,
  type ISeriesMarkersPluginApi,
  type CandlestickData,
  type SeriesMarker,
  type UTCTimestamp,
} from 'lightweight-charts'
// ISeriesMarkersPluginApi is used only for type-erased ref above
import type { Candle, Interval, TradeMarker } from '../types'

const INTERVALS: Interval[] = ['1m', '1h']
const WINDOWS = [50, 100, 200] as const

function toChartData(candles: Candle[]): CandlestickData[] {
  return candles.map(c => ({
    time:  Math.floor(c.time / 1000) as UTCTimestamp,
    open:  c.open,
    high:  c.high,
    low:   c.low,
    close: c.close,
  }))
}

const INTERVAL_SEC: Record<Interval, number> = { '1m': 60, '1h': 3600 }

function buildMarkers(trades: TradeMarker[], interval: Interval): SeriesMarker<UTCTimestamp>[] {
  const step = INTERVAL_SEC[interval]
  // Group by aligned-time + side, accumulate total qty
  const map = new Map<string, { time: UTCTimestamp; side: 'buy' | 'sell'; totalQty: number; price: number }>()
  for (const t of trades) {
    const aligned = (Math.floor(t.time / 1000 / step) * step) as UTCTimestamp
    const key = `${aligned}-${t.side}`
    const existing = map.get(key)
    if (existing) { existing.totalQty += t.qty; existing.price = t.price }
    else map.set(key, { time: aligned, side: t.side, totalQty: t.qty, price: t.price })
  }
  return [...map.values()].map(({ time, side, totalQty, price }) => ({
    time,
    position: side === 'buy' ? 'belowBar' : 'aboveBar',
    color:    side === 'buy' ? '#26a69a'  : '#ef5350',
    shape:    side === 'buy' ? 'arrowUp'  : 'arrowDown',
    text:     `${side === 'buy' ? 'B' : 'S'} ${totalQty.toFixed(4)} @ ${price.toFixed(0)}`,
  } as SeriesMarker<UTCTimestamp>))
}

interface Props {
  candles:          Candle[]
  interval:         Interval
  onIntervalChange: (i: Interval) => void
  tradeMarkers?:    TradeMarker[]
}

export function KlineChart({ candles, interval, onIntervalChange, tradeMarkers = [] }: Props) {
  const containerRef  = useRef<HTMLDivElement>(null)
  const chartRef      = useRef<IChartApi | null>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const seriesRef     = useRef<ISeriesApi<'Candlestick'> | null>(null as any)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersApiRef = useRef<ISeriesMarkersPluginApi<any> | null>(null)
  const candlesRef    = useRef<Candle[]>(candles)
  candlesRef.current  = candles

  const setWindow = useCallback((n: number | 'all') => {
    const chart = chartRef.current
    if (!chart) return
    if (n === 'all') { chart.timeScale().fitContent(); return }
    const len = candlesRef.current.length
    if (len === 0) return
    chart.timeScale().setVisibleLogicalRange({
      from: Math.max(0, len - n),
      to:   len - 1,
    })
  }, [])

  // Create chart once on mount
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const chart = createChart(container, {
      autoSize: true,
      layout: {
        background:  { color: '#0a0a0a' },
        textColor:   '#555',
        fontSize:    11,
        fontFamily:  'Menlo, Consolas, Monaco, monospace',
      },
      grid: {
        vertLines: { color: '#141414' },
        horzLines: { color: '#141414' },
      },
      crosshair: {
        vertLine: { color: '#333', labelBackgroundColor: '#111' },
        horzLine: { color: '#333', labelBackgroundColor: '#111' },
      },
      rightPriceScale: { borderColor: '#1e1e1e' },
      timeScale: {
        borderColor:     '#1e1e1e',
        timeVisible:     true,
        secondsVisible:  false,
      },
    })

    const series = chart.addSeries(CandlestickSeries, {
      upColor:         '#e0e0e0',
      downColor:       '#3a3a3a',
      borderUpColor:   '#e0e0e0',
      borderDownColor: '#888888',
      wickUpColor:     '#e0e0e0',
      wickDownColor:   '#888888',
    })

    const markersApi = createSeriesMarkers(series, [])
    chartRef.current      = chart
    seriesRef.current     = series
    markersApiRef.current = markersApi

    return () => {
      markersApi.detach()
      chart.remove()
      chartRef.current      = null
      seriesRef.current     = null
      markersApiRef.current = null
    }
  }, [])

  // Push data updates
  useEffect(() => {
    const series = seriesRef.current
    if (!series || candles.length === 0) return
    series.setData(toChartData(candles))
  }, [candles])

  // Update trade markers whenever trades / interval change
  useEffect(() => {
    const api = markersApiRef.current
    if (!api) return
    api.setMarkers(buildMarkers(tradeMarkers, interval))
  }, [tradeMarkers, interval])

  return (
    <div className="chart-panel">
      <div className="chart-toolbar">
        <div className="toolbar-group">
          {INTERVALS.map(iv => (
            <button
              key={iv}
              className={`iv-btn${interval === iv ? ' active' : ''}`}
              onClick={() => onIntervalChange(iv)}
            >
              {iv}
            </button>
          ))}
        </div>
        <div className="toolbar-sep" />
        <div className="toolbar-group">
          {WINDOWS.map(n => (
            <button key={n} className="iv-btn" onClick={() => setWindow(n)}>{n}</button>
          ))}
          <button className="iv-btn" onClick={() => setWindow('all')}>ALL</button>
        </div>
      </div>
      <div ref={containerRef} className="chart-wrap" />
    </div>
  )
}
