import { useMemo, useState } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { StockClear } from "@/components/dashboard/stock-clear"
import { formatNumber, type Stock } from "@/components/dashboard/stock"
import { useApi } from "@/hooks/use-api"
import type { DailyPrice } from "@/lib/api"
import { cn } from "@/lib/utils"

type Category = "buy" | "sell" | "all"

const MAX_ROWS = 100

interface StockSearchProps {
  selectedStock: Stock | null
  onStockSelect: (stock: Stock) => void
  onClearSelection: () => void
}

export function StockSearch({ selectedStock, onStockSelect, onClearSelection }: StockSearchProps) {
  const [category, setCategory] = useState<Category>("buy")
  const [query, setQuery] = useState("")

  const stocks = useApi<Stock[]>("/v1/stocks")
  const latest = useApi<{ baseDate: string | null }>("/v1/stock-daily/latest-date")
  const baseDate = latest.data?.baseDate
  const recommended = useApi<DailyPrice[]>(
    category !== "all" && baseDate ? `/v1/stock-daily/recommend/${category}?baseDate=${baseDate}` : null,
  )

  const rows = useMemo(() => {
    const byCode = new Map(stocks.data?.map((stock) => [stock.stockCode, stock]))
    const list: { stock: Stock; daily?: DailyPrice }[] =
      category === "all"
        ? (stocks.data ?? []).map((stock) => ({ stock }))
        : (recommended.data ?? []).map((daily) => ({
            stock: byCode.get(daily.stockCode) ?? { stockCode: daily.stockCode, stockName: daily.stockCode, market: "" },
            daily,
          }))
    const keyword = query.trim().toLowerCase()
    return keyword
      ? list.filter(({ stock }) => stock.stockName.toLowerCase().includes(keyword) || stock.stockCode.includes(keyword))
      : list
  }, [category, query, stocks.data, recommended.data])

  const error = stocks.error ?? latest.error ?? recommended.error
  const loading = stocks.loading || latest.loading || recommended.loading

  return (
    <Card className="rounded-2xl p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">종목 검색</h3>
          {selectedStock && <StockClear onClear={onClearSelection} variant="ghost" size="sm" />}
        </div>

        <Select value={category} onValueChange={(value: Category) => setCategory(value)}>
          <SelectTrigger className="w-full rounded-lg bg-transparent" aria-label="종목 분류">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="buy">매수 추천 (골든크로스)</SelectItem>
            <SelectItem value="sell">매도 추천 (데드크로스)</SelectItem>
            <SelectItem value="all">전체 종목</SelectItem>
          </SelectContent>
        </Select>

        <Input
          placeholder="종목명 또는 종목코드로 검색..."
          aria-label="종목명 또는 종목코드"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full rounded-lg bg-transparent"
        />

        <p className="text-sm text-muted-foreground">
          {category !== "all" && baseDate && `${baseDate} 기준 · `}
          {!loading && !error && `${rows.length.toLocaleString()}개`}
          {rows.length > MAX_ROWS && ` 중 ${MAX_ROWS}개 표시`}
        </p>

        <div className="max-h-[70vh] space-y-2 overflow-y-auto">
          {error ? (
            <p role="alert" className="py-4 text-center text-sm text-red-600">{error}</p>
          ) : loading ? (
            <p className="py-4 text-center text-muted-foreground">불러오는 중...</p>
          ) : rows.length === 0 ? (
            <p className="py-4 text-center text-muted-foreground">
              {query ? "검색 결과가 없습니다." : category !== "all" && !baseDate ? "수집된 시세가 없습니다." : "해당하는 종목이 없습니다."}
            </p>
          ) : (
            rows.slice(0, MAX_ROWS).map(({ stock, daily }) => {
              const selected = selectedStock?.stockCode === stock.stockCode
              return (
                <button
                  key={stock.stockCode}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onStockSelect(stock)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg border p-3 text-left transition-colors",
                    selected ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200 dark:bg-blue-900/20 dark:ring-blue-700" : "bg-card hover:bg-accent",
                  )}
                >
                  <span>
                    <span className="block font-medium text-foreground">{stock.stockName}</span>
                    <span className="text-sm text-muted-foreground">{stock.stockCode} {stock.market}</span>
                  </span>
                  {daily && (
                    <span className="text-right">
                      <span className="block font-medium text-foreground">{formatNumber(daily.closePrice, "원")}</span>
                      <span className="text-sm text-muted-foreground">RSI {formatNumber(daily.rsi)}</span>
                    </span>
                  )}
                </button>
              )
            })
          )}
        </div>
      </div>
    </Card>
  )
}
