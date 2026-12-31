import { Badge, Panel } from "@/components/trade/ui"
import { Button } from "@/components/ui/button"
import type { Trade } from "@/hooks/use-trade"
import type { TradeDashboard } from "@/lib/api"
import { MODE_LABEL, dateTime } from "@/lib/trade"

/** 자동매매가 산 수량을 믿을 수 없어 매매를 멈춘 종목 */
export function StoppedPositions({ trade, data }: { trade: Trade; data: TradeDashboard }) {
  if (data.stoppedPositions.length === 0) return null
  const release = (code: string, name: string) => {
    if (confirm(`${name}을(를) 자동매매에서 제외할까요? 지금 가진 수량은 자동으로 팔지 않고, 다음 신호부터 새로 거래합니다.`)) void trade.act(`/positions/${code}/release`, "자동매매에서 제외했습니다.")
  }
  return (
    <Panel title="확인이 필요한 종목" note="장부와 키움이 달라 자동 매수와 매도를 멈췄습니다. 키움에서 보유 수량을 확인하고, 필요하면 직접 파세요.">
      <ul className="divide-y">
        {data.stoppedPositions.map((item) => (
          <li key={`${item.mode}-${item.stockCode}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 font-medium">{item.stockName} <Badge tone="danger">자동매매 멈춤</Badge></p>
              <p className="mt-1 break-words text-sm text-muted-foreground">{item.reason}</p>
              <p className="mt-1 text-xs text-muted-foreground">{MODE_LABEL[item.mode]} · {dateTime(item.stoppedAt)}</p>
            </div>
            <Button size="sm" variant="outline" disabled={trade.pending} onClick={() => release(item.stockCode, item.stockName)}>자동매매에서 제외</Button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
