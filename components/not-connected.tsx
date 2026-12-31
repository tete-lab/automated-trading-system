import { Unplug } from "lucide-react"
import { Card } from "@/components/ui/card"

/** 아직 연동되지 않아 보여줄 데이터가 없는 영역. 가짜 숫자를 대신 보여주지 않는다. */
export function NotConnected({ title, description }: { title: string; description: string }) {
  return (
    <Card className="rounded-2xl p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-foreground">{title}</h2>
        <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">연동 전</span>
      </div>
      <div className="flex flex-col items-center gap-3 py-8 text-center text-muted-foreground">
        <Unplug className="h-8 w-8 opacity-50" aria-hidden />
        <p className="text-sm">{description}</p>
      </div>
    </Card>
  )
}
