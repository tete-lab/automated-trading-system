"use client"

import { OpenOrdersPanel } from "@/components/trade/orders"
import { Result } from "@/components/trade/trade-status"
import { Badge, Empty, Failure, Page, Panel, tradeFallback } from "@/components/trade/ui"
import { useApi } from "@/hooks/use-api"
import { useTrade } from "@/hooks/use-trade"
import type { TradeSignals } from "@/lib/api"
import { SIDE_LABEL, sideColor, won } from "@/lib/trade"

export default function TradeSchedulePage() {
  const trade = useTrade()
  const { data: signals, error } = useApi<TradeSignals>(trade.base && `${trade.base}/signals`)
  const waiting = signals?.signals.filter((s) => s.status === "WAITING")
  const fallback = tradeFallback(trade)

  return (
    <Page title="거래예정" description="자동 거래가 예정된 종목">
      <Panel title="주문을 기다리는 신호" note={signals?.baseDate ? `${signals.baseDate} 종가 기준 · 주문일 ${signals.tradeDate ?? "아직 확인하지 못함"}` : undefined}>
        {fallback ?? (error ? <Failure>{error}</Failure> : !waiting ? <Empty>불러오는 중...</Empty> : (
          <>
            {trade.data?.blockedReason && <p className="text-sm text-amber-800 dark:text-amber-300">지금은 주문하지 않습니다: {trade.data.blockedReason}</p>}
            {waiting.length === 0 ? <Empty>예정된 거래가 없습니다.</Empty> : (
              <ul className="divide-y">
                {waiting.map((signal) => (
                  <li key={signal.id} className="space-y-1 py-3">
                    <p className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate font-medium"><span className={sideColor(signal.decision)}>{signal.decision === "BUY" ? SIDE_LABEL.BUY : SIDE_LABEL.SELL}</span> {signal.stockName}</span>
                      {signal.actionable ? <span className="shrink-0 text-sm">종가 {won(signal.closePrice)}</span> : <Badge>팔 수량 없음</Badge>}
                    </p>
                    <p className="break-words text-xs text-muted-foreground">{signal.reason}</p>
                    {signal.statusReason && <p className="break-words text-xs text-amber-800 dark:text-amber-300">{signal.statusReason}</p>}
                  </li>
                ))}
              </ul>
            )}
          </>
        ))}
      </Panel>
      <Result trade={trade} />
      {trade.data && <OpenOrdersPanel trade={trade} orders={trade.data.openOrders} />}
    </Page>
  )
}
