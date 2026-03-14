import { useEffect, useRef, useCallback } from 'react'
import {
  createChart,
  CandlestickSeries,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type UTCTimestamp,
} from 'lightweight-charts'
import type { Candle, Interval } from '../types'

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

interface Props {
  candles: Candle[]
  interval: Interval
  onIntervalChange: (i: Interval) => void
}

export function KlineChart({ candles, interval, onIntervalChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef     = useRef<IChartApi | null>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const seriesRef    = useRef<ISeriesApi<'Candlestick'> | null>(null as any)
  const candlesRef   = useRef<Candle[]>(candles)
  candlesRef.current = candles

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

    chartRef.current  = chart
    seriesRef.current = series

    return () => {
      chart.remove()
      chartRef.current  = null
      seriesRef.current = null
    }
  }, [])

  // Push data updates
  useEffect(() => {
    const series = seriesRef.current
    if (!series || candles.length === 0) return
    series.setData(toChartData(candles))
  }, [candles])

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
