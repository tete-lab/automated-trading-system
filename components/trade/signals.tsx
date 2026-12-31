"use client"

import { useState } from "react"
import { Badge, Empty, Failure, Panel } from "@/components/trade/ui"
import { Button } from "@/components/ui/button"
import { useApi } from "@/hooks/use-api"
import type { Trade } from "@/hooks/use-trade"
import type { TradeSignal, TradeSignals } from "@/lib/api"
import { DECISION_LABEL, number, sideColor, won } from "@/lib/trade"
import { cn } from "@/lib/utils"

const FILTERS = {
  // 매도 신호가 나올 수 없는 보유 종목도 놓치지 않게 함께 보여준다.
  active: { label: "신호 있음", match: (s: TradeSignal) => s.sellSkipped || s.decision === "BUY" || s.decision === "SELL" || s.decision === "CONFLICT" },
  mine: { label: "내 거래 종목", match: (s: TradeSignal) => s.fromAccount },
  top: { label: "거래대금 상위", match: (s: TradeSignal) => s.rankNo !== null },
  all: { label: "전체", match: () => true },
}

function StatusBadge({ signal }: { signal: TradeSignal }) {
  if (signal.status === "ORDERED") return <Badge tone="good">주문함</Badge>
  if (signal.status === "EXPIRED") return <Badge>주문 없이 끝남</Badge>
  if (signal.status === "WAITING") return signal.actionable ? <Badge tone="warn">주문 대기</Badge> : <Badge>팔 수량 없음</Badge>
  if (signal.sellSkipped) return <Badge tone="warn">자동 매도 판단 안 함</Badge>
  return null
}

export function SignalsPanel({ trade, selected, onSelect }: { trade: Trade; selected?: string; onSelect: (signal: TradeSignal) => void }) {
  const [filter, setFilter] = useState<keyof typeof FILTERS>("active")
  const { data, error } = useApi<TradeSignals>(trade.base && `${trade.base}/signals?v=${trade.version}`)
  const [last, setLast] = useState<{ base: string | null; data: TradeSignals }>()
  if (data && last?.data !== data) setLast({ base: trade.base, data })
  // 새로 읽는 동안 목록이 깜빡이지 않게 같은 계좌의 이전 값을 보여준다.
  const shown = data ?? (last?.base === trade.base ? last.data : undefined)
  const rows = shown?.signals.filter(FILTERS[filter].match) ?? []

  return (
    <Panel
      title="분석 대상과 신호"
      note={shown?.baseDate ? `${shown.baseDate} 종가 기준${shown.tradeDate ? ` · ${shown.tradeDate}에만 주문` : " · 주문할 날을 아직 확인하지 못함"}` : undefined}
      action={<Button size="sm" variant="outline" disabled={trade.pending} onClick={() => trade.act("/analyze", "다시 분석했습니다.")}>다시 분석</Button>}
    >
      <div role="group" aria-label="신호 보기" className="flex flex-wrap gap-2">
        {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={cn("rounded-full border px-3 py-1.5 text-xs font-medium", filter === key ? "border-foreground bg-foreground text-background" : "text-muted-foreground hover:bg-accent")}
          >
            {FILTERS[key].label} {shown ? shown.signals.filter(FILTERS[key].match).length : ""}
          </button>
        ))}
      </div>
      {error ? <Failure>{error}</Failure> : !shown ? <Empty>불러오는 중...</Empty>
        : shown.signals.length === 0 ? <Empty>아직 분석한 결과가 없습니다. '다시 분석'을 누르거나 다음 자동 분석을 기다리세요.</Empty>
        : rows.length === 0 ? <Empty>해당하는 종목이 없습니다.</Empty> : (
          <ul className="max-h-[640px] divide-y overflow-y-auto">
            {rows.map((signal) => (
              <li key={signal.id}>
                <button
                  type="button"
                  aria-pressed={selected === signal.stockCode}
                  onClick={() => onSelect(signal)}
                  className={cn("w-full space-y-1 rounded-lg px-2 py-3 text-left hover:bg-accent", selected === signal.stockCode && "bg-accent")}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate font-medium">{signal.stockName} <span className="text-xs font-normal text-muted-foreground">{signal.stockCode}</span></span>
                    <span className={cn("shrink-0 text-sm font-semibold", sideColor(signal.decision))}>{DECISION_LABEL[signal.decision]}</span>
                  </span>
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    {signal.rankNo && <span>거래대금 {signal.rankNo}위</span>}
                    {signal.fromAccount && <span>내 거래 종목</span>}
                    <span>종가 {won(signal.closePrice)}</span>
                    <span>RSI {number(signal.rsi)}</span>
                    <StatusBadge signal={signal} />
                  </span>
                  <span className="block break-words text-xs">{signal.reason}</span>
                  {signal.statusReason && <span className="block break-words text-xs text-amber-800 dark:text-amber-300">주문 상태: {signal.statusReason}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
    </Panel>
  )
}
