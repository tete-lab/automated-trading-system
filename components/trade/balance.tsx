import { Badge, Empty, Failure, Panel } from "@/components/trade/ui"
import { Button } from "@/components/ui/button"
import type { Trade } from "@/hooks/use-trade"
import type { TradeDashboard } from "@/lib/api"
import { dateTime, number, profitColor, signedWon, won } from "@/lib/trade"
import { cn } from "@/lib/utils"

function Item({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("mt-1 break-words font-semibold tabular-nums sm:text-lg", className)}>{value}</dd>
    </div>
  )
}

export function BalancePanel({ data }: { data: TradeDashboard }) {
  const { balance, today, setting } = data
  return (
    <Panel title="잔고와 손익" note={balance ? `키움 기준 ${dateTime(balance.syncedAt)}` : undefined}>
      {data.syncError && <Failure>{data.syncErrorAt && dateTime(data.syncErrorAt)} 가져오기 실패: {data.syncError}{balance && " 아래는 마지막으로 가져온 값입니다."}</Failure>}
      {balance ? (
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Item label="추정 자산" value={won(balance.totalAsset)} />
          <Item label="주문 가능" value={won(balance.orderable)} />
          <Item label="주식 평가" value={won(balance.evalAmount)} />
          <Item label="평가손익" value={`${signedWon(balance.profit)} (${number(balance.profitRate)}%)`} className={profitColor(balance.profit)} />
        </dl>
      ) : (
        <Empty>{data.hasApiKey ? "아직 가져온 잔고가 없습니다. '잔고 가져오기'를 누르세요." : "설정에서 키움 API 키를 등록하면 잔고를 가져올 수 있습니다."}</Empty>
      )}
      <dl className="grid grid-cols-2 gap-4 border-t pt-4 lg:grid-cols-4">
        <Item label="오늘 자동 매수" value={`${won(today.buyAmount)} / ${won(setting.dailyBuyAmount)}`} />
        <Item label="오늘 자동 주문" value={`${today.orderCount} / ${setting.dailyOrderCount}건`} />
        <Item label="자동매매 보유" value={`${today.positionCount} / ${setting.maxPositions}종목`} />
        <Item label="오늘 자동매매 실현손익" value={signedWon(today.realizedProfit)} className={profitColor(today.realizedProfit)} />
      </dl>
      <p className="text-xs text-muted-foreground">실현손익은 수수료와 세금을 뺀 예상 금액입니다.{data.virtualCashLeft !== null && ` 모의 실행의 남은 가상 현금: ${won(data.virtualCashLeft)}`}</p>
    </Panel>
  )
}

export function HoldingsPanel({ trade, data, onSelect }: { trade: Trade; data: TradeDashboard; onSelect?: (stock: { stockCode: string; stockName: string }) => void }) {
  const allowSell = (code: string, name: string) => {
    if (confirm(`${name}은(는) 자동매매에서 제외한 종목입니다. 제외할 때 있던 수량과 직접 산 수량까지 자동으로 팔도록 다시 허용할까요? 기다리는 매도 신호가 있으면 바로 팔 수 있습니다.`)) void trade.act(`/positions/${code}/allow-sell`, `${name}은(는) 매도 신호가 나오면 전체 보유 수량을 자동으로 팝니다.`)
  }
  return (
    <Panel title="보유 종목">
      {data.holdings.length === 0 ? (
        <Empty>{data.balance ? "보유 종목이 없습니다." : "키움 잔고를 가져오면 표시됩니다."}</Empty>
      ) : (
        <ul className="divide-y">
          {data.holdings.map((item) => (
            <li key={item.stockCode} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                {onSelect ? (
                  <button type="button" className="block max-w-full truncate text-left font-medium underline-offset-4 hover:underline" onClick={() => onSelect(item)}>{item.stockName}</button>
                ) : (
                  <p className="truncate font-medium">{item.stockName}</p>
                )}
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                  {item.stockCode}
                  {item.qty !== null && <span>{number(item.qty)}주 · 현재가 {won(item.currentPrice)}</span>}
                  {item.qty === null && !item.simulated && <Badge tone="warn">키움 잔고에 없음</Badge>}
                  {item.autoQty > 0 && <Badge>{item.simulated ? "모의 실행" : "자동매매"} {number(item.autoQty)}주 · 매입 {won(item.autoCost)}</Badge>}
                  {item.sellSkippedReason && <Badge tone="warn">자동 매도 판단 안 함</Badge>}
                </p>
                {item.sellSkippedReason && <p className="mt-1 break-words text-xs text-amber-800 dark:text-amber-300">{item.sellSkippedReason}</p>}
                {item.sellExcluded && (
                  <div className="mt-2 space-y-2">
                    <p className="break-words text-xs text-muted-foreground">자동매매에서 제외한 종목이라 제외할 때 있던 수량과 직접 산 수량은 자동으로 팔지 않습니다.</p>
                    <Button size="sm" variant="outline" disabled={trade.pending} onClick={() => allowSell(item.stockCode, item.stockName)}>자동 매도 다시 허용</Button>
                  </div>
                )}
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <p className="font-medium">{won(item.evalAmount)}</p>
                <p className={cn("text-sm", profitColor(item.profit))}>{signedWon(item.profit)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
