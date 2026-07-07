import {
  CandlestickSeries,
  ColorType,
  HistogramSeries,
  LineSeries,
  createChart,
  type CandlestickData,
  type IChartApi,
  type ISeriesApi,
  type LineData,
  type UTCTimestamp,
} from 'lightweight-charts'
import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'
import type { Candle, ChartRange } from '../types/api'
import { Card } from './ui/Card'

const RANGE_OPTIONS: { value: ChartRange; label: string }[] = [
  { value: '1D', label: '1T' },
  { value: '1W', label: '1W' },
  { value: '1M', label: '1M' },
  { value: '6M', label: '6M' },
  { value: '1J', label: '1J' },
  { value: '5J', label: '5J' },
  { value: 'MAX', label: 'Max' },
]

// Zeiträume mit Tages-/Wochengranularität – hier ist eine SMA-Überlagerung sinnvoll interpretierbar.
const SMA_ELIGIBLE_RANGES: ChartRange[] = ['1M', '6M', '1J', '5J', 'MAX']

function sma(candles: Candle[], period: number): LineData[] {
  if (candles.length < period) return []
  const result: LineData[] = []
  let windowSum = 0
  for (let i = 0; i < candles.length; i++) {
    windowSum += candles[i].close
    if (i >= period) windowSum -= candles[i - period].close
    if (i >= period - 1) {
      result.push({ time: candles[i].time as UTCTimestamp, value: Math.round((windowSum / period) * 100) / 100 })
    }
  }
  return result
}

interface TooltipState {
  x: number
  y: number
  candle: Candle
}

export function StockChart({ symbol, currency }: { symbol: string; currency: string }) {
  const [range, setRange] = useState<ChartRange>('6M')
  const [chartType, setChartType] = useState<'candlestick' | 'line'>('candlestick')
  const [showVolume, setShowVolume] = useState(true)
  const [showSma, setShowSma] = useState(true)
  const [candles, setCandles] = useState<Candle[]>([])
  const [loading, setLoading] = useState(true)
  const [tooltip, setTooltip] = useState<TooltipState | null>(null)

  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const lineSeriesRef = useRef<ISeriesApi<'Line'> | null>(null)
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null)
  const sma50SeriesRef = useRef<ISeriesApi<'Line'> | null>(null)
  const sma200SeriesRef = useRef<ISeriesApi<'Line'> | null>(null)
  // Hält die aktuellen Kerzen für die Crosshair-Callback-Closure (die nur einmal erstellt wird).
  const candlesRef = useRef<Candle[]>([])

  useEffect(() => {
    setLoading(true)
    api
      .candles(symbol, range)
      .then(setCandles)
      .finally(() => setLoading(false))
  }, [symbol, range])

  useEffect(() => {
    candlesRef.current = candles
  }, [candles])

  // Chart einmalig aufbauen.
  useEffect(() => {
    if (!containerRef.current) return

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#94a3b8',
        fontSize: 12,
      },
      grid: {
        vertLines: { color: '#1e293b' },
        horzLines: { color: '#1e293b' },
      },
      rightPriceScale: { borderColor: '#263248', scaleMargins: { top: 0.08, bottom: 0.28 } },
      timeScale: { borderColor: '#263248', timeVisible: true, secondsVisible: false },
      crosshair: { mode: 0 },
      autoSize: true,
    })

    chartRef.current = chart

    const handleMove = (param: Parameters<Parameters<IChartApi['subscribeCrosshairMove']>[0]>[0]) => {
      if (!param.point || !param.time || param.point.x < 0) {
        setTooltip(null)
        return
      }
      const series = candleSeriesRef.current ?? lineSeriesRef.current
      if (!series) return
      const data = param.seriesData.get(series) as CandlestickData | LineData | undefined
      if (!data) {
        setTooltip(null)
        return
      }
      const time = data.time as number
      const original = candlesRef.current.find((c) => c.time === time)
      if (!original) return
      setTooltip({ x: param.point.x, y: param.point.y, candle: original })
    }

    chart.subscribeCrosshairMove(handleMove)

    return () => {
      chart.unsubscribeCrosshairMove(handleMove)
      chart.remove()
      chartRef.current = null
      candleSeriesRef.current = null
      lineSeriesRef.current = null
      volumeSeriesRef.current = null
      sma50SeriesRef.current = null
      sma200SeriesRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Serien je nach Auswahl (Typ/Volumen/SMA) neu aufbauen und befüllen.
  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return

    if (candleSeriesRef.current) {
      chart.removeSeries(candleSeriesRef.current)
      candleSeriesRef.current = null
    }
    if (lineSeriesRef.current) {
      chart.removeSeries(lineSeriesRef.current)
      lineSeriesRef.current = null
    }
    if (volumeSeriesRef.current) {
      chart.removeSeries(volumeSeriesRef.current)
      volumeSeriesRef.current = null
    }
    if (sma50SeriesRef.current) {
      chart.removeSeries(sma50SeriesRef.current)
      sma50SeriesRef.current = null
    }
    if (sma200SeriesRef.current) {
      chart.removeSeries(sma200SeriesRef.current)
      sma200SeriesRef.current = null
    }

    if (candles.length === 0) return

    if (chartType === 'candlestick') {
      const series = chart.addSeries(CandlestickSeries, {
        upColor: '#22c55e',
        downColor: '#ef4444',
        borderVisible: false,
        wickUpColor: '#22c55e',
        wickDownColor: '#ef4444',
      })
      series.setData(
        candles.map((c) => ({
          time: c.time as UTCTimestamp,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        })),
      )
      candleSeriesRef.current = series
    } else {
      const series = chart.addSeries(LineSeries, { color: '#38bdf8', lineWidth: 2 })
      series.setData(candles.map((c) => ({ time: c.time as UTCTimestamp, value: c.close })))
      lineSeriesRef.current = series
    }

    if (showVolume) {
      const volumeSeries = chart.addSeries(HistogramSeries, {
        priceFormat: { type: 'volume' },
        priceScaleId: 'volume',
      })
      chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } })
      volumeSeries.setData(
        candles.map((c) => ({
          time: c.time as UTCTimestamp,
          value: c.volume,
          color: c.close >= c.open ? 'rgba(34,197,94,0.5)' : 'rgba(239,68,68,0.5)',
        })),
      )
      volumeSeriesRef.current = volumeSeries
    }

    if (showSma && SMA_ELIGIBLE_RANGES.includes(range)) {
      const sma50Data = sma(candles, 50)
      const sma200Data = sma(candles, 200)
      if (sma50Data.length > 0) {
        const s = chart.addSeries(LineSeries, { color: '#f59e0b', lineWidth: 1, priceLineVisible: false })
        s.setData(sma50Data)
        sma50SeriesRef.current = s
      }
      if (sma200Data.length > 0) {
        const s = chart.addSeries(LineSeries, { color: '#a78bfa', lineWidth: 1, priceLineVisible: false })
        s.setData(sma200Data)
        sma200SeriesRef.current = s
      }
    }

    chart.timeScale().fitContent()
  }, [candles, chartType, showVolume, showSma, range])

  return (
    <Card title="Chart">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                range === opt.value ? 'bg-positive/15 text-positive' : 'text-slate-400 hover:bg-surface'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setChartType('candlestick')}
              className={`rounded-md px-2 py-1 ${chartType === 'candlestick' ? 'bg-surface text-slate-100' : 'hover:text-slate-200'}`}
            >
              Kerzen
            </button>
            <button
              type="button"
              onClick={() => setChartType('line')}
              className={`rounded-md px-2 py-1 ${chartType === 'line' ? 'bg-surface text-slate-100' : 'hover:text-slate-200'}`}
            >
              Linie
            </button>
          </div>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={showSma} onChange={(e) => setShowSma(e.target.checked)} />
            SMA 50/200
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={showVolume} onChange={(e) => setShowVolume(e.target.checked)} />
            Volumen
          </label>
        </div>
      </div>

      <div className="relative">
        <div ref={containerRef} className="h-[380px] w-full" />
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-500">
            Lade Kursdaten…
          </div>
        )}
        {tooltip && (
          <div
            className="pointer-events-none absolute z-10 rounded-md border border-surface-border bg-surface px-3 py-2 text-xs shadow-xl"
            style={{
              left: Math.min(tooltip.x + 12, (containerRef.current?.clientWidth ?? 400) - 160),
              top: Math.max(tooltip.y - 10, 0),
            }}
          >
            <div className="mb-1 font-semibold text-slate-200">
              {new Date(tooltip.candle.time * 1000).toLocaleString('de-DE')}
            </div>
            <div className="grid grid-cols-2 gap-x-3 text-slate-400">
              <span>
                O: <span className="text-slate-200">{tooltip.candle.open.toFixed(2)}</span>
              </span>
              <span>
                H: <span className="text-slate-200">{tooltip.candle.high.toFixed(2)}</span>
              </span>
              <span>
                L: <span className="text-slate-200">{tooltip.candle.low.toFixed(2)}</span>
              </span>
              <span>
                C: <span className="text-slate-200">{tooltip.candle.close.toFixed(2)}</span>
              </span>
              <span className="col-span-2">
                Vol: <span className="text-slate-200">{tooltip.candle.volume.toLocaleString('de-DE')}</span>
              </span>
            </div>
            <div className="mt-1 text-[11px] text-slate-500">{currency}</div>
          </div>
        )}
      </div>
    </Card>
  )
}
