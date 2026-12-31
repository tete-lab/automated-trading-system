"use client"

import { useState, type FormEvent } from "react"
import { format } from "date-fns"
import { useSession } from "@/components/auth/session-provider"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api, errorMessage } from "@/lib/api"

type Result = { status: "success" | "error"; message: string }

export default function SuperSettings() {
  const { member } = useSession()
  const today = format(new Date(), "yyyy-MM-dd")
  const [stockCode, setStockCode] = useState("")
  const [startDate, setStartDate] = useState(today)
  const [endDate, setEndDate] = useState(today)
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<Result>()

  const run = async (path: string) => {
    setPending(true)
    setResult(undefined)
    try {
      setResult({ status: "success", message: await api<string>(path, { method: "POST" }) })
    } catch (error) {
      setResult({ status: "error", message: errorMessage(error) })
    }
    setPending(false)
  }

  const handleFetchPeriod = (event: FormEvent) => {
    event.preventDefault()
    if (startDate > endDate) {
      setResult({ status: "error", message: "시작일이 종료일보다 늦을 수 없습니다." })
      return
    }
    const query = new URLSearchParams({
      stockCode: stockCode.trim(),
      startDate: startDate.replaceAll("-", ""),
      endDate: endDate.replaceAll("-", ""),
    })
    run(`/v1/sync/fetch/kis/daily-period?${query}`)
  }

  if (member && member.role !== "ADMIN") {
    return <p className="p-10 text-center text-muted-foreground">관리자만 볼 수 있는 화면입니다.</p>
  }

  return (
    <div className="min-h-screen bg-[#f2f4f6] dark:bg-background">
      <div className="mx-auto max-w-4xl space-y-6 p-4 lg:p-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">마스터 설정</h1>
          <p className="mt-1 text-muted-foreground">한국투자증권 시세 수집</p>
        </div>

        <Card className="rounded-2xl p-6">
          <form onSubmit={handleFetchPeriod} className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold">종목별 기간 시세 가져오기</h2>
              <p className="text-sm text-muted-foreground">한 종목의 지정한 기간 시세를 한국투자증권에서 가져와 저장합니다.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="stock-code">종목코드</Label>
                <Input id="stock-code" required pattern="[0-9A-Za-z]{6}" title="6자리 종목코드" placeholder="예: 005930" value={stockCode} onChange={(e) => setStockCode(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="start-date">시작일</Label>
                <Input id="start-date" type="date" required max={today} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-date">종료일</Label>
                <Input id="end-date" type="date" required max={today} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
            <Button type="submit" disabled={pending} className="w-full">{pending ? "실행 중..." : "시세 가져오기"}</Button>
          </form>
        </Card>

        <Card className="rounded-2xl p-6">
          <h2 className="text-lg font-semibold">오늘 전체 종목 수집</h2>
          <p className="text-sm text-muted-foreground">
            아직 수집하지 않은 종목의 오늘 시세를 가져옵니다. 서버에서 몇 분 동안 실행되며, 평일 오후에는 자동으로도 실행됩니다.
          </p>
          <Button variant="outline" disabled={pending} onClick={() => run("/admin/sync/run-manual")}>전체 수집 시작</Button>
        </Card>

        {result && (
          <p
            role={result.status === "error" ? "alert" : "status"}
            className={`rounded-lg border p-4 text-sm ${
              result.status === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-green-200 bg-green-50 text-green-700"
            }`}
          >
            {result.message}
          </p>
        )}
      </div>
    </div>
  )
}
