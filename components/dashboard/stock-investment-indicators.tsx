"use client"

import { HelpCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { formatNumber, type Stock } from "@/components/dashboard/stock"
import type { Fundamental } from "@/lib/api"

interface InvestmentIndicatorsProps {
  selectedStock: Stock | null
  fundamental?: Fundamental
  loading: boolean
}

const INDICATORS: { key: keyof Fundamental; label: string; suffix: string; help: string }[] = [
  { key: "per", label: "PER", suffix: "배", help: "주가수익비율 - 주가를 주당순이익으로 나눈 값입니다." },
  { key: "eps", label: "EPS", suffix: "원", help: "주당순이익 - 한 주가 벌어들인 순이익입니다." },
  { key: "psr", label: "PSR", suffix: "배", help: "주가매출비율 - 주가를 주당매출액으로 나눈 값입니다." },
  { key: "bps", label: "BPS", suffix: "원", help: "주당순자산 - 순자산을 주식 수로 나눈 값입니다." },
  { key: "pbr", label: "PBR", suffix: "배", help: "주가순자산비율 - 주가를 주당순자산으로 나눈 값입니다." },
  { key: "roe", label: "ROE", suffix: "%", help: "자기자본이익률 - 자기자본으로 얼마나 이익을 냈는지 나타냅니다." },
  { key: "divRate", label: "주당 배당금", suffix: "원", help: "한 주에 지급하는 배당금입니다." },
  { key: "divYield", label: "배당 수익률", suffix: "%", help: "주가 대비 배당금의 비율입니다." },
]

export function StockInvestmentIndicators({ selectedStock, fundamental, loading }: InvestmentIndicatorsProps) {
  const updatedAt = fundamental?.updatedAt && fundamental.updatedAt !== "null" ? fundamental.updatedAt.slice(0, 10) : null

  return (
    <Card className="rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">투자 지표</h3>
        {updatedAt && <span className="text-xs text-muted-foreground">{updatedAt} 기준</span>}
      </div>
      {!fundamental ? (
        <p className="py-8 text-center text-muted-foreground">
          {!selectedStock ? "종목을 선택하면 투자 지표가 표시됩니다." : loading ? "불러오는 중..." : "수집된 투자 지표가 없습니다."}
        </p>
      ) : (
        <TooltipProvider>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {INDICATORS.map(({ key, label, suffix, help }) => (
              <div key={key} className="flex items-center justify-between">
                <dt className="flex items-center gap-1 text-sm text-muted-foreground">
                  {label}
                  <Tooltip>
                    <TooltipTrigger aria-label={`${label} 설명`}>
                      <HelpCircle className="h-3 w-3" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs"><p className="text-xs leading-relaxed">{help}</p></TooltipContent>
                  </Tooltip>
                </dt>
                <dd className="font-semibold">{formatNumber(fundamental[key] as number | null, suffix)}</dd>
              </div>
            ))}
          </dl>
        </TooltipProvider>
      )}
    </Card>
  )
}
