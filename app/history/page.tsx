import { NotConnected } from "@/components/not-connected"

export default function HistoryPage() {
  return (
    <div className="min-h-screen bg-[#f2f4f6] dark:bg-background">
      <div className="mx-auto max-w-7xl space-y-6 p-4 lg:p-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">일자별 거래내역</h1>
          <p className="mt-1 text-muted-foreground">날짜별 매수와 매도 결과</p>
        </div>
        <NotConnected title="거래내역" description="키움 연동이 끝나면 실제 거래내역이 표시됩니다." />
      </div>
    </div>
  )
}
