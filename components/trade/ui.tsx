import Link from "next/link"
import type { ReactNode } from "react"
import { OctagonX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { Trade } from "@/hooks/use-trade"
import { cn } from "@/lib/utils"

export function Page({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f2f4f6] dark:bg-background">
      <div className="mx-auto max-w-7xl space-y-4 p-4 lg:space-y-6 lg:p-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          <p className="mt-1 text-muted-foreground">{description}</p>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Panel({ title, note, action, children, className }: { title: string; note?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Card className={cn("min-w-0 gap-4 rounded-2xl p-4 sm:p-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold text-foreground">{title}</h2>
          {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
        </div>
        {action}
      </div>
      {children}
    </Card>
  )
}

export const Empty = ({ children }: { children: ReactNode }) => <p className="py-6 text-center text-sm text-muted-foreground">{children}</p>
export const Failure = ({ children }: { children: ReactNode }) => <p role="alert" className="text-sm text-red-600 dark:text-red-400">{children}</p>

export function Badge({ tone = "plain", children }: { tone?: "plain" | "warn" | "danger" | "good"; children: ReactNode }) {
  const tones = {
    plain: "bg-muted text-muted-foreground",
    warn: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
    danger: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
    good: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
  }
  return <span className={cn("inline-block shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>
}

/** 현황을 불러오는 중이거나 실패해도 쓸 수 있어야 하므로 다른 요청의 상태로 막지 않는다. */
export function StopButton({ trade }: { trade: Trade }) {
  if (!trade.account || trade.data?.stopped) return null
  return (
    <Button size="sm" disabled={trade.stopping} className="bg-red-600 text-white hover:bg-red-700" onClick={trade.stop}>
      <OctagonX className="h-4 w-4" /> {trade.stopping ? "정지하는 중..." : "즉시 정지"}
    </Button>
  )
}

export function Result({ trade: { message } }: { trade: Trade }) {
  if (!message) return null
  return message.error ? <Failure>{message.text}</Failure> : <p role="status" className="text-sm text-green-700 dark:text-green-400">{message.text}</p>
}

/** 계좌가 없거나 아직 못 읽었을 때 대신 보여줄 내용. 보여줄 것이 있으면 null */
export function tradeFallback(trade: Trade): ReactNode {
  if (trade.accountsError) return <Failure>{trade.accountsError}</Failure>
  if (trade.accountsLoaded && !trade.account) {
    return (
      <Empty>
        사용 중인 계좌가 없습니다. <Link href="/settings" className="text-blue-600 underline dark:text-blue-400">설정에서 계좌를 등록하세요</Link>
      </Empty>
    )
  }
  if (trade.error) return <Failure>{trade.error}</Failure>
  if (!trade.data) return <Empty>불러오는 중...</Empty>
  return null
}
