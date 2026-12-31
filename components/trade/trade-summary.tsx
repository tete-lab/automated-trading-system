"use client"

import Link from "next/link"
import { Badge, Panel, tradeFallback } from "@/components/trade/ui"
import { useTrade } from "@/hooks/use-trade"
import { MODE_LABEL, profitColor, signedWon, won } from "@/lib/trade"

/** 첫 화면에 보이는 자동매매 요약 */
export function TradeSummary() {
  const trade = useTrade()
  const { data } = trade
  return (
    <Panel title="자동매매">
      {tradeFallback(trade) ?? (data && (
        <div className="space-y-3 text-sm">
          <p className="flex flex-wrap gap-2">
            <Badge tone={data.mode === "LIVE" ? "danger" : data.mode === "OFF" ? "plain" : "good"}>{MODE_LABEL[data.mode]}</Badge>
            {data.stopped && <Badge tone="danger">정지됨</Badge>}
          </p>
          {data.blockedReason && <p className="text-muted-foreground">{data.blockedReason}</p>}
          <dl className="space-y-1">
            <div className="flex justify-between gap-2"><dt className="text-muted-foreground">추정 자산</dt><dd>{won(data.balance?.totalAsset)}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-muted-foreground">평가손익</dt><dd className={profitColor(data.balance?.profit)}>{signedWon(data.balance?.profit)}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-muted-foreground">끝나지 않은 주문</dt><dd>{data.openOrders.length}건</dd></div>
          </dl>
          <Link href="/trade" className="block rounded-lg border py-2 text-center font-medium hover:bg-accent">자동매매 열기</Link>
        </div>
      ))}
    </Panel>
  )
}
