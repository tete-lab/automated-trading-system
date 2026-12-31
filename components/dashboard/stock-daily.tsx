"use client"

import { Card } from "@/components/ui/card"
import { formatNumber, signColor, type Stock } from "@/components/dashboard/stock"
import type { DailyPrice } from "@/lib/api"

interface StockDailyProps {
  selectedStock: Stock | null
  prices?: DailyPrice[]
  loading: boolean
  error?: string
}

const HEADERS = ["일자", "종가", "등락률", "거래량(주)", "거래대금(원)", "시가", "고가", "저가", "MACD", "RSI", "개인", "외국인", "기관"]

/** 투자자별 매매동향처럼 문자열로 저장된 숫자 */
function Signed({ value, suffix = "" }: { value: string | null; suffix?: string }) {
  const number = value === null || value.trim() === "" ? NaN : Number(value.replaceAll(",", ""))
  if (Number.isNaN(number)) return <>-</>
  return <span className={signColor(number)}>{number > 0 ? "+" : ""}{number.toLocaleString()}{suffix}</span>
}

export function StockDaily({ selectedStock, prices, loading, error }: StockDailyProps) {
  return (
    <Card className="rounded-2xl p-6">
      <h3 className="font-semibold">{selectedStock ? `${selectedStock.stockName} 일자별 시세` : "일자별 시세"}</h3>
      {!prices?.length ? (
        <p role={error ? "alert" : undefined} className="py-8 text-center text-muted-foreground">
          {!selectedStock ? "종목을 선택하면 일자별 시세가 표시됩니다." : loading ? "불러오는 중..." : error ?? "수집된 시세가 없습니다."}
        </p>
      ) : (
        <div className="max-h-80 overflow-auto">
          <table className="w-full min-w-max text-xs">
            <thead className="sticky top-0 z-10 bg-muted">
              <tr>
                {HEADERS.map((header, index) => (
                  <th key={header} className={`px-3 py-2 font-medium whitespace-nowrap ${index === 0 ? "text-left" : "text-right"}`}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {prices.toReversed().map((day) => (
                <tr key={day.baseDate} className="border-b border-border text-right whitespace-nowrap text-foreground hover:bg-muted/30">
                  <td className="px-3 py-2 text-left">{day.baseDate}</td>
                  <td className="px-3 py-2">{formatNumber(day.closePrice)}</td>
                  <td className="px-3 py-2"><Signed value={day.fluctuationRate} suffix="%" /></td>
                  <td className="px-3 py-2">{formatNumber(day.volume)}</td>
                  <td className="px-3 py-2">{formatNumber(day.volumePrice)}</td>
                  <td className="px-3 py-2">{formatNumber(day.openPrice)}</td>
                  <td className="px-3 py-2">{formatNumber(day.highPrice)}</td>
                  <td className="px-3 py-2">{formatNumber(day.lowPrice)}</td>
                  <td className="px-3 py-2">{formatNumber(day.macd)}</td>
                  <td className="px-3 py-2">{formatNumber(day.rsi)}</td>
                  <td className="px-3 py-2"><Signed value={day.individualBuy} /></td>
                  <td className="px-3 py-2"><Signed value={day.foreignerBuy} /></td>
                  <td className="px-3 py-2"><Signed value={day.organBuy} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
