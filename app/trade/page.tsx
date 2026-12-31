"use client"

import { useEffect, useRef, useState } from "react"
import { BalancePanel, HoldingsPanel } from "@/components/trade/balance"
import { OpenOrdersPanel } from "@/components/trade/orders"
import { SignalsPanel } from "@/components/trade/signals"
import { TradeChart } from "@/components/trade/trade-chart"
import { TradeLogsPanel } from "@/components/trade/trade-logs"
import { TradeStatus } from "@/components/trade/trade-status"
import { StoppedPositions } from "@/components/trade/stopped-positions"
import { Empty, Page, Panel, Result, StopButton, tradeFallback } from "@/components/trade/ui"
import { useTrade } from "@/hooks/use-trade"

export default function TradePage() {
  const trade = useTrade()
  const { data, base } = trade
  const [stock, setStock] = useState<{ stockCode: string; stockName: string }>()
  const chart = useRef<HTMLDivElement>(null)
  const fallback = tradeFallback(trade)

  // 휴대폰에서는 차트가 목록 아래에 있으므로 종목을 고르면 보이는 곳으로 옮긴다.
  useEffect(() => {
    if (stock && chart.current && chart.current.getBoundingClientRect().top > window.innerHeight / 2) {
      chart.current.scrollIntoView({ block: "start", behavior: "smooth" })
    }
  }, [stock])

  return (
    <Page title="자동매매" description="한투 시세로 신호를 만들고 키움으로 주문합니다">
      {fallback || !data || !base ? <Panel title="거래 모드" action={<StopButton trade={trade} />}>{fallback}<Result trade={trade} /></Panel> : (
        <>
          <TradeStatus trade={trade} data={data} />
          <StoppedPositions trade={trade} data={data} />
          <BalancePanel data={data} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
            <HoldingsPanel trade={trade} data={data} onSelect={setStock} />
            <OpenOrdersPanel trade={trade} orders={data.openOrders} />
          </div>
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 lg:gap-6">
            <SignalsPanel trade={trade} selected={stock?.stockCode} onSelect={setStock} />
            <div ref={chart} className="min-w-0 scroll-mt-20">
              {stock ? <TradeChart key={`${base}-${stock.stockCode}`} base={base} stock={stock} /> : <Panel title="종목 추이"><Empty>신호나 보유 종목에서 종목을 고르면 차트가 나옵니다.</Empty></Panel>}
            </div>
          </div>
          <TradeLogsPanel trade={trade} />
        </>
      )}
    </Page>
  )
}
