"use client"

import { useState } from "react"
import { format, subDays } from "date-fns"
import { OrderRow } from "@/components/trade/orders"
import { Badge, Empty, Failure, Page, Panel, tradeFallback } from "@/components/trade/ui"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useApi } from "@/hooks/use-api"
import { useTrade } from "@/hooks/use-trade"
import type { TradeHistory } from "@/lib/api"
import { number, sideColor, won } from "@/lib/trade"

export default function HistoryPage() {
  const trade = useTrade()
  const [from, setFrom] = useState(() => format(subDays(new Date(), 30), "yyyy-MM-dd"))
  const [to, setTo] = useState(() => format(new Date(), "yyyy-MM-dd"))
  const { data, error } = useApi<TradeHistory>(trade.base && from && to ? `${trade.base}/history?from=${from}&to=${to}` : null)
  const fallback = tradeFallback(trade)

  return (
    <Page title="일자별 거래내역" description="날짜별 매수와 매도 결과">
      <Panel title="기간" note="키움 주문은 이 서버가 동기화한 날부터 쌓입니다. 그 전 내역은 나오지 않습니다.">
        <div className="grid grid-cols-2 gap-3 sm:max-w-md">
          <div className="min-w-0 space-y-2"><Label htmlFor="from">시작일</Label><Input id="from" type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></div>
          <div className="min-w-0 space-y-2"><Label htmlFor="to">종료일</Label><Input id="to" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></div>
        </div>
        {fallback ?? (error && <Failure>{error}</Failure>)}
      </Panel>
      {!fallback && !error && (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 lg:gap-6">
          <Panel title="키움 주문과 체결" note="직접 낸 주문도 포함합니다.">
            {!data ? <Empty>불러오는 중...</Empty> : data.brokerOrders.length === 0 ? <Empty>이 기간의 주문이 없습니다.</Empty> : (
              <ul className="divide-y">
                {data.brokerOrders.map((order) => (
                  <li key={`${order.orderDate}-${order.orderNo}`} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{order.stockName}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{order.orderDate} {order.orderTime?.slice(0, 5)} · <span className={sideColor(order.side)}>{order.kind}</span> · 주문 {number(order.qty)}주{order.price > 0 && ` ${won(order.price)}`}</p>
                    </div>
                    <div className="shrink-0 text-right text-sm tabular-nums">
                      <p>{order.filledQty > 0 ? `체결 ${number(order.filledQty)}주` : "체결 없음"}</p>
                      {order.filledQty > 0 && <p className="text-xs text-muted-foreground">{won(order.filledPrice)}</p>}
                      {order.remainingQty > 0 && <p className="text-xs text-muted-foreground">미체결 {number(order.remainingQty)}주</p>}
                      {order.auto && <Badge>자동매매</Badge>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="자동매매 주문" note="모의 실행 기록과 거부된 주문도 포함합니다.">
            {!data ? <Empty>불러오는 중...</Empty> : data.autoOrders.length === 0 ? <Empty>이 기간의 자동 주문이 없습니다.</Empty> : <ul className="divide-y">{data.autoOrders.map((order) => <OrderRow key={order.id} order={order} />)}</ul>}
          </Panel>
        </div>
      )}
    </Page>
  )
}
