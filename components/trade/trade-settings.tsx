"use client"

import { type FormEvent } from "react"
import { Panel, Result, tradeFallback } from "@/components/trade/ui"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSession } from "@/components/auth/session-provider"
import { useTrade } from "@/hooks/use-trade"
import type { TradeSetting } from "@/lib/api"

const COMBINE = [["OR", "둘 중 하나만 맞아도"], ["AND", "둘 다 맞아야"]]
type Row = { name: keyof TradeSetting; label: string; options?: string[][]; min?: number; max?: number }
const GROUPS: { title: string; note: string; rows: Row[] }[] = [
  {
    title: "신호", note: "장이 끝난 뒤 확정된 수정주가 일봉으로 판단해 다음 거래일에 주문합니다. RSI는 단순평균 방식이라 Wilder 방식을 쓰는 증권사 차트와 값이 다릅니다.",
    rows: [
      { name: "crossBasis", label: "골든/데드크로스 기준", options: [["SMA", "단기/장기 이동평균"], ["MACD", "MACD (추천 메일과 같음)"]] },
      { name: "shortPeriod", label: "단기 이동평균 (일)", min: 2, max: 59 },
      { name: "longPeriod", label: "장기 이동평균 (일)", min: 3, max: 60 },
      { name: "rsiPeriod", label: "RSI 기간 (일, 단순평균)", min: 2, max: 30 },
      { name: "buyRsi", label: "과매도 RSI (이하)", min: 1, max: 99 },
      { name: "sellRsi", label: "과매수 RSI (이상)", min: 1, max: 99 },
      { name: "buyCombine", label: "매수: 골든크로스와 과매도", options: COMBINE },
      { name: "sellCombine", label: "매도: 데드크로스와 과매수", options: COMBINE },
    ],
  },
  {
    title: "매도", note: "실제로 가진 수량 안에서만 팝니다. '계좌의 전체 보유'를 고르면 직접 산 주식도 자동으로 팝니다. 자동매매에서 제외한 종목은 보유 종목에서 다시 허용하기 전까지 직접 산 수량을 팔지 않습니다.",
    rows: [
      { name: "sellScope", label: "팔 대상", options: [["AUTO_ONLY", "자동매매가 산 수량만"], ["ALL", "계좌의 전체 보유"]] },
      { name: "sellOrderType", label: "매도 주문 방식", options: [["MARKET", "시장가"], ["LIMIT", "현재가 지정가"]] },
    ],
  },
  {
    title: "한도", note: "매수는 항상 현재가 지정가로 냅니다. 하루 주문 수와 하루 손실 한도에 닿으면 새로 사지 않고, 매도는 계속합니다.",
    rows: [
      { name: "perOrderAmount", label: "1회 매수 한도 (원)", min: 1 },
      { name: "dailyBuyAmount", label: "하루 매수 한도 (원)", min: 1 },
      { name: "perStockAmount", label: "종목당 한도 (원)", min: 1 },
      { name: "maxPositions", label: "최대 보유 종목 수", min: 1, max: 50 },
      { name: "dailyOrderCount", label: "하루 주문 수", min: 1, max: 100 },
      { name: "dailyLossLimit", label: "하루 손실 한도 (원)", min: 1 },
      { name: "maxQuoteAgeSec", label: "시세 허용 시간 (초)", min: 5, max: 300 },
      { name: "virtualCash", label: "모의 실행 가상 현금 (원)", min: 0 },
    ],
  },
]

export function TradeSettings() {
  const trade = useTrade()
  const { reloadAccounts } = useSession()
  const { data, account } = trade

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const body = Object.fromEntries(GROUPS.flatMap((g) => g.rows).map((row) => [row.name, row.options ? form.get(row.name) : Number(form.get(row.name))]))
    if (body.sellScope === "ALL" && data?.setting.sellScope !== "ALL" && !confirm("직접 산 주식도 매도 신호가 나오면 자동으로 팝니다. 자동매매에서 제외한 종목만 다시 허용하기 전까지 팔지 않습니다. 계속할까요?")) return
    if (await trade.act("/setting", "저장했습니다.", { method: "PUT", body })) reloadAccounts()
  }

  return (
    <Panel title="자동매매 규칙" note={account && `${account.accountName || "이름 없음"} · ${account.accountNum} (위쪽 메뉴에서 계좌를 바꿀 수 있습니다)`}>
      {tradeFallback(trade) ?? (data && (
        <form key={`${account?.accountId}-${JSON.stringify(data.setting)}`} onSubmit={save} className="space-y-6">
          {GROUPS.map((group) => (
            <fieldset key={group.title} className="space-y-3">
              <legend className="text-sm font-semibold">{group.title}</legend>
              <p className="text-xs text-muted-foreground">{group.note}</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {group.rows.map((row) => (
                  <div key={row.name} className="space-y-2">
                    <Label htmlFor={`trade-${row.name}`}>{row.label}</Label>
                    {row.options ? (
                      <select id={`trade-${row.name}`} name={row.name} defaultValue={String(data.setting[row.name])} className="h-9 w-full rounded-md border bg-transparent px-3 text-base sm:text-sm dark:bg-card">
                        {row.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    ) : (
                      <Input id={`trade-${row.name}`} name={row.name} type="number" inputMode="numeric" required step={1} min={row.min} max={row.max} defaultValue={data.setting[row.name]} />
                    )}
                  </div>
                ))}
              </div>
            </fieldset>
          ))}
          <Result trade={trade} />
          <Button type="submit" disabled={trade.pending} className="w-full">{trade.pending ? "저장 중..." : "규칙 저장"}</Button>
        </form>
      ))}
    </Panel>
  )
}
