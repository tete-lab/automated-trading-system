"use client"

import { useMemo, useState } from "react"
import { format, subMonths } from "date-fns"
import type { Stock } from "@/components/dashboard/stock"
import { StockDaily } from "@/components/dashboard/stock-daily"
import { StockGraph } from "@/components/dashboard/stock-graph"
import { StockInfo } from "@/components/dashboard/stock-info"
import { StockInvestmentIndicators } from "@/components/dashboard/stock-investment-indicators"
import { StockSearch } from "@/components/dashboard/stock-search"
import { TradeSummary } from "@/components/trade/trade-summary"
import { useApi } from "@/hooks/use-api"
import type { DailyPrice, Fundamental } from "@/lib/api"

const CHART_MONTHS = 6

export default function TradingDashboard() {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null)
  const code = selectedStock?.stockCode

  const range = useMemo(() => {
    const today = new Date()
    return `startDate=${format(subMonths(today, CHART_MONTHS), "yyyy-MM-dd")}&endDate=${format(today, "yyyy-MM-dd")}`
  }, [])
  const prices = useApi<DailyPrice[]>(code ? `/v1/stock-daily/${code}?${range}` : null)
  const fundamental = useApi<Fundamental>(code ? `/v1/stock-fundamentals/${code}` : null)
  const clearSelection = () => setSelectedStock(null)

  return (
    <div className="min-h-screen bg-[#f2f4f6] dark:bg-background">
      <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-12 lg:p-6">
        <div className="lg:col-span-3">
          <StockSearch selectedStock={selectedStock} onStockSelect={setSelectedStock} onClearSelection={clearSelection} />
        </div>
        <div className="min-w-0 space-y-4 lg:col-span-6">
          <StockInfo
            selectedStock={selectedStock}
            prices={prices.data}
            onClearSelection={clearSelection}
          />
          <StockInvestmentIndicators selectedStock={selectedStock} fundamental={fundamental.data} loading={fundamental.loading} />
          <StockDaily selectedStock={selectedStock} prices={prices.data} loading={prices.loading} error={prices.error} />
          <StockGraph selectedStock={selectedStock} prices={prices.data} />
        </div>
        <div className="lg:col-span-3">
          <TradeSummary />
        </div>
      </div>
    </div>
  )
}
