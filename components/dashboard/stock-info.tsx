"use client"

import { Card } from "@/components/ui/card"
import { StockClear } from "@/components/dashboard/stock-clear"
import { formatNumber, signColor, type Stock } from "@/components/dashboard/stock"
import type { DailyPrice } from "@/lib/api"

interface StockInfoProps {
  selectedStock: Stock | null
  prices?: DailyPrice[]
  onClearSelection: () => void
}

export function StockInfo({ selectedStock, prices, onClearSelection }: StockInfoProps) {
  const today = prices?.at(-1)
  const previous = prices?.at(-2)
  const change = today && previous ? today.closePrice - previous.closePrice : null
  const percent = change !== null && previous?.closePrice ? (change / previous.closePrice) * 100 : null
  const sign = change !== null && change > 0 ? "+" : ""

  return (
    <Card className="rounded-2xl p-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">
            {selectedStock?.stockName ?? "종목을 선택하세요"}
            {selectedStock && <span className="ml-2 text-lg font-normal text-muted-foreground">({selectedStock.stockCode})</span>}
          </h2>
          {selectedStock && (
            <StockClear onClear={onClearSelection} variant="outline" size="sm">선택 해제 ✕</StockClear>
          )}
        </div>
        {today && (
          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold">{formatNumber(today.closePrice, "원")}</span>
            {change !== null && percent !== null && (
              <span className={`text-lg font-medium ${signColor(change)}`}>
                {sign}{change.toLocaleString()} ({sign}{percent.toFixed(2)}%)
              </span>
            )}
          </div>
        )}
        <p className="text-sm text-muted-foreground">
          {!selectedStock
            ? "좌측에서 종목을 선택하면 상세 정보가 표시됩니다."
            : today
              ? `${today.baseDate} 종가 · 거래량 ${formatNumber(today.volume, "주")}`
              : null}
        </p>
      </div>
    </Card>
  )
}
