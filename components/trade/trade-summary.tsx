"use client"

import Link from "next/link"
import { Badge, Failure, Panel, Result, StopButton, tradeFallback } from "@/components/trade/ui"
import { useTrade } from "@/hooks/use-trade"
import { MODE_LABEL, dateTime, profitColor, signedWon, won } from "@/lib/trade"

/** 첫 화면에 보이는 자동매매 요약 */
export function TradeSummary() {
  const trade = useTrade()
  const { data } = trade
  const skipped = data?.holdings.filter((item) => item.sellSkippedReason) ?? []
  return (
    <Panel title="자동매매" action={<StopButton trade={trade} />}>
      {tradeFallback(trade) ?? (data && (
        <div className="space-y-3 text-sm">
          <p className="flex flex-wrap gap-2">
            <Badge tone={data.mode === "LIVE" ? "danger" : data.mode === "OFF" ? "plain" : "good"}>{MODE_LABEL[data.mode]}</Badge>
            {data.stopped && <Badge tone="danger">정지됨</Badge>}
          </p>
          {data.blockedReason && <p className="text-muted-foreground">{data.blockedReason}</p>}
          {data.stoppedPositions.length > 0 && <Failure>자동매매를 멈춘 종목이 {data.stoppedPositions.length}개 있습니다. 자동매매 화면에서 확인하세요.</Failure>}
          {skipped.length > 0 && (
            <div role="status" className="space-y-1 rounded-lg bg-amber-100 p-3 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
              <p className="font-medium">자동 매도 판단 안 함 {skipped.length}종목</p>
              <ul className="space-y-1 text-xs">
                {skipped.map((item) => <li key={item.stockCode} className="break-words">{item.stockName}: {item.sellSkippedReason}</li>)}
              </ul>
              <p className="text-xs">그동안 매도 신호가 나오지 않습니다.{data.mode !== "DRY_RUN" && " 팔아야 하면 키움에서 직접 파세요."}</p>
            </div>
          )}
          {data.syncError && <Failure>{data.syncErrorAt && dateTime(data.syncErrorAt)} 잔고 가져오기 실패: {data.syncError}</Failure>}
          <p className="text-xs text-muted-foreground">{data.balance ? `키움 잔고 기준 ${dateTime(data.balance.syncedAt)}` : "아직 가져온 잔고가 없습니다."}</p>
          <dl className="space-y-1">
            <div className="flex justify-between gap-2"><dt className="text-muted-foreground">추정 자산</dt><dd>{won(data.balance?.totalAsset)}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-muted-foreground">평가손익</dt><dd className={profitColor(data.balance?.profit)}>{signedWon(data.balance?.profit)}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-muted-foreground">끝나지 않은 주문</dt><dd>{data.openOrders.length}건</dd></div>
          </dl>
          <Link href="/trade" className="block rounded-lg border py-2 text-center font-medium hover:bg-accent">자동매매 열기</Link>
        </div>
      ))}
      <Result trade={trade} />
    </Panel>
  )
}
