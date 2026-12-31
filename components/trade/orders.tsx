import { Badge, Empty, Panel } from "@/components/trade/ui"
import { Button } from "@/components/ui/button"
import type { Trade } from "@/hooks/use-trade"
import type { OrderStatus, TradeOrder } from "@/lib/api"
import { MODE_LABEL, ORDER_STATUS_LABEL, SIDE_LABEL, dateTime, number, sideColor, won } from "@/lib/trade"
import { cn } from "@/lib/utils"

const tone = (status: OrderStatus) =>
  status === "UNKNOWN" ? "danger" : status === "REJECTED" || status === "NOT_SENT" ? "warn" : status === "FILLED" ? "good" : "plain"

export function OrderRow({ order, trade }: { order: TradeOrder; trade?: Trade }) {
  const cancel = () => {
    if (confirm(`${order.stockName} ${SIDE_LABEL[order.side]} 주문의 남은 수량을 취소할까요?`)) void trade?.act(`/orders/${order.id}/cancel`, "취소를 접수했습니다.")
  }
  const notPlaced = () => {
    if (confirm("키움 앱에서 이 주문이 접수되지 않은 것을 확인했나요? 접수된 주문을 잘못 처리하면 수량이 맞지 않게 됩니다.")) {
      void trade?.act(`/orders/${order.id}/not-placed`, "접수되지 않은 주문으로 처리했습니다.")
    }
  }
  return (
    <li className="space-y-2 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium"><span className={sideColor(order.side)}>{SIDE_LABEL[order.side]}</span> {order.stockName}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {dateTime(order.requestedAt)} · {number(order.qty)}주 · {order.orderType === "MARKET" ? `시장가 (주문할 때 ${won(order.price)})` : `지정가 ${won(order.price)}`}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <Badge tone={tone(order.status)}>{ORDER_STATUS_LABEL[order.status]}</Badge>
          <span className="text-xs text-muted-foreground">{MODE_LABEL[order.mode]}</span>
        </div>
      </div>
      {order.filledQty > 0 && <p className="text-sm tabular-nums">체결 {number(order.filledQty)}주 · 평균 {won(order.filledPrice)}</p>}
      <p className="break-words text-xs text-muted-foreground">이유: {order.reason}</p>
      {order.message && <p className={cn("break-words text-xs", order.status === "UNKNOWN" ? "text-red-700 dark:text-red-300" : "text-muted-foreground")}>{order.message}</p>}
      {trade && (order.status === "ACCEPTED" || order.status === "PARTIAL") && <Button size="sm" variant="outline" disabled={trade.pending} onClick={cancel}>주문 취소</Button>}
      {trade && order.status === "UNKNOWN" && <Button size="sm" variant="outline" disabled={trade.pending} onClick={notPlaced}>접수되지 않은 것으로 처리</Button>}
    </li>
  )
}

export function OpenOrdersPanel({ trade, orders }: { trade: Trade; orders: TradeOrder[] }) {
  return (
    <Panel title="끝나지 않은 자동 주문" note="정지해도 이미 접수된 주문은 남습니다.">
      {orders.length === 0 ? <Empty>끝나지 않은 주문이 없습니다.</Empty> : <ul className="divide-y">{orders.map((order) => <OrderRow key={order.id} order={order} trade={trade} />)}</ul>}
    </Panel>
  )
}
