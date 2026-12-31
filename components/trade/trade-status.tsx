"use client"

import { useState, type FormEvent } from "react"
import { OctagonX, RefreshCw } from "lucide-react"
import { Badge, Failure, Panel } from "@/components/trade/ui"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Trade } from "@/hooks/use-trade"
import type { TradeDashboard, TradeMode } from "@/lib/api"
import { MODE_LABEL } from "@/lib/trade"
import { cn } from "@/lib/utils"

const MODES: { mode: TradeMode; description: string }[] = [
  { mode: "OFF", description: "분석만 하고 주문하지 않습니다" },
  { mode: "DRY_RUN", description: "주문을 보내지 않고 기록만 합니다" },
  { mode: "MOCK", description: "키움 모의투자 서버로 주문합니다" },
  { mode: "LIVE", description: "실제 돈으로 주문합니다" },
]

function unavailable(mode: TradeMode, data: TradeDashboard): string | null {
  if (mode === "OFF" || mode === "DRY_RUN") return null
  if (!data.hasApiKey) return "API 키 없음"
  if (mode === "MOCK") return data.virtualAccount ? null : "모의투자 계좌 아님"
  if (data.virtualAccount) return "모의투자 계좌임"
  return data.liveEnabledOnServer ? null : "서버에서 허용 안 됨"
}

export function TradeStatus({ trade, data }: { trade: Trade; data: TradeDashboard }) {
  const [confirming, setConfirming] = useState<"mode" | "resume" | null>(null)
  const { act, pending, message } = trade

  const chooseMode = (mode: TradeMode) => {
    if (mode === data.mode) return
    if (mode === "LIVE") return setConfirming("mode")
    setConfirming(null)
    void act("/mode", `${MODE_LABEL[mode]}(으)로 바꿨습니다.`, { body: { mode } })
  }
  const resume = () => (data.mode === "LIVE" ? setConfirming("resume") : void act("/resume", "정지를 풀었습니다.", { body: {} }))

  const confirmLive = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const confirmAccountNum = String(new FormData(event.currentTarget).get("accountNum") ?? "")
    const done = confirming === "mode"
      ? await act("/mode", "실거래를 켰습니다.", { body: { mode: "LIVE", confirmAccountNum } })
      : await act("/resume", "실거래를 다시 시작했습니다.", { body: { confirmAccountNum } })
    if (done) setConfirming(null)
  }

  return (
    <Panel
      title="거래 모드"
      note={`${trade.account?.accountName || "이름 없음"} · ${trade.account?.accountNum}`}
      action={
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" disabled={pending || !data.hasApiKey} onClick={() => act("/sync", "키움에서 가져왔습니다.")}>
            <RefreshCw className="h-4 w-4" /> 잔고 가져오기
          </Button>
          {data.stopped ? (
            <Button variant="outline" size="sm" disabled={pending} onClick={resume}>정지 해제</Button>
          ) : (
            <Button size="sm" disabled={pending} className="bg-red-600 text-white hover:bg-red-700" onClick={() => act("/stop", "정지했습니다. 이미 접수된 주문은 아래에서 따로 취소하세요.")}>
              <OctagonX className="h-4 w-4" /> 즉시 정지
            </Button>
          )}
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={data.mode === "LIVE" ? "danger" : data.mode === "OFF" ? "plain" : "good"}>{MODE_LABEL[data.mode]}</Badge>
        {data.stopped && <Badge tone="danger">정지됨</Badge>}
        {data.today.lossHalted && <Badge tone="warn">오늘 손실 한도 도달 · 매수 중지</Badge>}
        {data.blockedReason
          ? <span className="text-sm text-muted-foreground">지금은 주문하지 않습니다: {data.blockedReason}</span>
          : <span className="text-sm text-muted-foreground">장중에 1분마다 신호와 한도를 확인해 주문합니다.</span>}
      </div>

      <div role="group" aria-label="거래 모드 선택" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {MODES.map(({ mode, description }) => {
          const reason = unavailable(mode, data)
          return (
            <button
              key={mode}
              type="button"
              aria-pressed={data.mode === mode}
              disabled={pending || reason !== null}
              onClick={() => chooseMode(mode)}
              className={cn(
                "rounded-xl border-2 p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                data.mode === mode ? (mode === "LIVE" ? "border-red-500" : "border-blue-500") : "border-border hover:bg-accent",
              )}
            >
              <span className="block text-sm font-semibold">{MODE_LABEL[mode]}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{reason ?? description}</span>
            </button>
          )
        })}
      </div>

      {confirming && (
        <form onSubmit={confirmLive} className="space-y-3 rounded-xl border-2 border-red-500 p-4">
          <p className="text-sm font-semibold text-red-700 dark:text-red-300">실거래에서는 실제 돈으로 자동 주문합니다.</p>
          <p className="text-sm text-muted-foreground">계속하려면 이 계좌의 계좌번호를 직접 입력하세요: {trade.account?.accountNum}</p>
          <div className="space-y-2">
            <Label htmlFor="accountNum">계좌번호 확인</Label>
            <Input id="accountNum" name="accountNum" required autoComplete="off" />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={pending} className="bg-red-600 text-white hover:bg-red-700">{confirming === "mode" ? "실거래 켜기" : "실거래 다시 시작"}</Button>
            <Button type="button" variant="outline" onClick={() => setConfirming(null)}>그만두기</Button>
          </div>
        </form>
      )}
      <Result trade={trade} />
    </Panel>
  )
}

export function Result({ trade: { message } }: { trade: Trade }) {
  if (!message) return null
  return message.error ? <Failure>{message.text}</Failure> : <p role="status" className="text-sm text-green-700 dark:text-green-400">{message.text}</p>
}
