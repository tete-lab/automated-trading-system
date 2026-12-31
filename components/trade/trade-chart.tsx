"use client"

import { useEffect, useMemo, useRef } from "react"
import { format, subMonths } from "date-fns"
import { CandlestickSeries, ColorType, LineSeries, createChart, createSeriesMarkers, type SeriesMarker, type Time } from "lightweight-charts"
import { Empty, Failure, Panel } from "@/components/trade/ui"
import { useApi } from "@/hooks/use-api"
import type { DailyPrice, TradeChartData } from "@/lib/api"
import { DECISION_LABEL, MODE_LABEL, SIDE_LABEL, number, sideColor, won } from "@/lib/trade"

const RED = "#e15241"
const BLUE = "#2e64d8"

/** 수집된 일봉 위에 신호가 나온 날과 체결된 날을 표시한다. */
export function TradeChart({ base, stock }: { base: string; stock: { stockCode: string; stockName: string } }) {
  const [from, to] = useMemo(() => {
    const today = new Date()
    return [format(subMonths(today, 6), "yyyy-MM-dd"), format(today, "yyyy-MM-dd")]
  }, [])
  const prices = useApi<DailyPrice[]>(`/v1/stock-daily/${stock.stockCode}?startDate=${from}&endDate=${to}`)
  const overlay = useApi<TradeChartData>(`${base}/chart/${stock.stockCode}?from=${from}&to=${to}`)
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!container.current || !prices.data?.length || !overlay.data) return
    const chart = createChart(container.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: "#888" },
      grid: { vertLines: { visible: false }, horzLines: { color: "rgba(128,128,128,0.15)" } },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false, rightOffset: 5 }, // 마지막 날 표시 글자가 잘리지 않게 둔다
    })
    const candles = prices.data.filter((d) => d.openPrice !== null && d.highPrice !== null && d.lowPrice !== null)
    const series = chart.addSeries(CandlestickSeries, { upColor: RED, downColor: BLUE, borderVisible: false, wickUpColor: RED, wickDownColor: BLUE, priceFormat: { type: "price", precision: 0, minMove: 1 } })
    series.setData(candles.map((d) => ({ time: d.baseDate, open: d.openPrice!, high: d.highPrice!, low: d.lowPrice!, close: d.closePrice })))
    const line = (points: TradeChartData["shortLine"], color: string) =>
      chart.addSeries(LineSeries, { color, lineWidth: 2, priceLineVisible: false, lastValueVisible: false }).setData(points.map((p) => ({ time: p.date, value: p.value })))
    line(overlay.data.shortLine, "#d97706")
    line(overlay.data.longLine, "#7c3aed")

    const days = new Set(candles.map((d) => d.baseDate))
    const markers: SeriesMarker<Time>[] = [
      ...overlay.data.signals.map((s) => ({
        time: s.date as Time, position: s.decision === "BUY" ? "belowBar" as const : "aboveBar" as const, shape: s.decision === "BUY" ? "arrowUp" as const : "arrowDown" as const,
        color: s.decision === "BUY" ? RED : BLUE, text: `${DECISION_LABEL[s.decision]} 신호`,
      })),
      ...overlay.data.fills.map((f) => ({
        time: f.date as Time, position: f.side === "BUY" ? "belowBar" as const : "aboveBar" as const, shape: "circle" as const,
        color: f.side === "BUY" ? RED : BLUE, text: `${SIDE_LABEL[f.side]} 체결`,
      })),
    ].filter((m) => days.has(m.time as string)).sort((a, b) => String(a.time).localeCompare(String(b.time))) // 일봉이 아직 없는 날은 아래 목록에만 나온다
    createSeriesMarkers(series, markers)
    chart.timeScale().fitContent()
    return () => chart.remove()
  }, [prices.data, overlay.data])

  const error = prices.error ?? overlay.error
  const events = overlay.data && [
    ...overlay.data.signals.map((s) => ({ date: s.date, side: s.decision, text: `${DECISION_LABEL[s.decision]} 신호 · ${s.reason}` })),
    ...overlay.data.fills.map((f) => ({ date: f.date, side: f.side, text: `${SIDE_LABEL[f.side]} 체결 ${number(f.qty)}주 · ${won(f.price)} · ${f.mode ? `자동매매(${MODE_LABEL[f.mode]})` : "직접 주문"}` })),
  ].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <Panel title={`${stock.stockName} 추이`} note={overlay.data && <><span className="text-amber-600">■ {overlay.data.shortLabel}</span> <span className="ml-2 text-violet-600 dark:text-violet-400">■ {overlay.data.longLabel}</span></>}>
      {error ? <Failure>{error}</Failure>
        : !prices.data || !overlay.data ? <Empty>불러오는 중...</Empty>
        : prices.data.length === 0 ? <Empty>수집된 시세가 없는 종목입니다.</Empty>
        : <div ref={container} role="img" aria-label={`${stock.stockName} 최근 6개월 일봉과 신호, 체결 시점`} className="h-80 w-full" />}
      {events && (events.length === 0 ? <p className="text-xs text-muted-foreground">이 기간에 신호나 체결이 없습니다.</p> : (
        <ul className="max-h-48 space-y-1 overflow-y-auto text-xs">
          {events.map((event, index) => <li key={index} className="break-words"><span className="tabular-nums text-muted-foreground">{event.date}</span> <span className={sideColor(event.side)}>{event.text}</span></li>)}
        </ul>
      ))}
    </Panel>
  )
}
