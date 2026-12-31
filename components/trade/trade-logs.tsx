"use client"

import { Empty, Failure, Panel } from "@/components/trade/ui"
import { useApi } from "@/hooks/use-api"
import type { Trade } from "@/hooks/use-trade"
import type { TradeLog } from "@/lib/api"
import { MODE_LABEL, SIDE_LABEL, dateTime } from "@/lib/trade"

export function TradeLogsPanel({ trade }: { trade: Trade }) {
  const { data, error } = useApi<TradeLog[]>(trade.base && `${trade.base}/logs?v=${trade.version}`)
  return (
    <Panel title="주문 시도와 거부 기록" note="최근 100건. 같은 이유는 하루에 한 줄로 모읍니다.">
      {error ? <Failure>{error}</Failure> : !data ? <Empty>불러오는 중...</Empty> : data.length === 0 ? <Empty>기록이 없습니다.</Empty> : (
        <ul className="max-h-96 divide-y overflow-y-auto text-sm">
          {data.map((log) => (
            <li key={log.id} className="py-2">
              <p className="text-xs text-muted-foreground">
                {dateTime(log.at)} · {MODE_LABEL[log.mode]}{log.stockCode && ` · ${log.stockCode}`}{log.side && ` ${SIDE_LABEL[log.side]}`}{log.repeatCount > 1 && ` · ${log.repeatCount}번`}
              </p>
              <p className="break-words">{log.message}</p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
