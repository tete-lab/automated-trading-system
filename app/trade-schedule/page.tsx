import { NotConnected } from "@/components/not-connected"

export default function TradeSchedulePage() {
  return (
    <div className="min-h-screen bg-[#f2f4f6] dark:bg-background">
      <div className="mx-auto max-w-7xl space-y-6 p-4 lg:p-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">거래예정</h1>
          <p className="mt-1 text-muted-foreground">자동 거래가 예정된 종목</p>
        </div>
        <NotConnected title="거래예정" description="키움 주문 연동이 끝나면 예정된 거래가 표시됩니다." />
      </div>
    </div>
  )
}
