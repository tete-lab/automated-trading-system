"use client"

import { BalancePanel, HoldingsPanel } from "@/components/trade/balance"
import { Result } from "@/components/trade/trade-status"
import { Page, Panel, tradeFallback } from "@/components/trade/ui"
import { Button } from "@/components/ui/button"
import { useTrade } from "@/hooks/use-trade"

export default function AccountPage() {
  const trade = useTrade()
  const { data, account } = trade
  return (
    <Page title="잔고" description="계좌별 보유 종목 및 수익률 현황">
      <Panel
        title={account?.accountName || "계좌"}
        note={account?.accountNum}
        action={data && <Button size="sm" variant="outline" disabled={trade.pending || !data.hasApiKey} onClick={() => trade.act("/sync", "키움에서 가져왔습니다.")}>{trade.pending ? "가져오는 중..." : "잔고 가져오기"}</Button>}
      >
        {tradeFallback(trade) ?? <Result trade={trade} />}
      </Panel>
      {data && <><BalancePanel data={data} /><HoldingsPanel data={data} /></>}
    </Page>
  )
}
