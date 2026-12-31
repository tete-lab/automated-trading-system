import type { Decision, OrderStatus, Side, TradeMode } from "@/lib/api"

export const MODE_LABEL: Record<TradeMode, string> = { OFF: "꺼짐", DRY_RUN: "모의 실행", MOCK: "키움 모의투자", LIVE: "실거래" }
export const SIDE_LABEL: Record<Side, string> = { BUY: "매수", SELL: "매도" }
export const DECISION_LABEL: Record<Decision, string> = { BUY: "매수", SELL: "매도", NONE: "신호 없음", CONFLICT: "신호 충돌", EXCLUDED: "판단 제외" }
export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  SENDING: "전송 중", ACCEPTED: "접수", PARTIAL: "일부 체결", FILLED: "체결", CANCELED: "취소", EXPIRED: "장 마감",
  REJECTED: "거부", THROTTLED: "요청 초과로 거부", UNPLACED: "접수되지 않음", NOT_SENT: "보내지 않음", UNKNOWN: "확인 필요",
}

/** 값이 없으면 0이 아니라 "-"로 보여준다. */
export const number = (value: number | null | undefined) => (value == null ? "-" : value.toLocaleString("ko-KR", { maximumFractionDigits: 2 }))
export const won = (value: number | null | undefined) => (value == null ? "-" : `${Math.round(value).toLocaleString("ko-KR")}원`)
export const signedWon = (value: number | null | undefined) => (value != null && value > 0 ? `+${won(value)}` : won(value))
/** 서버 시각은 한국 시각이고 시간대 표시가 없으므로 글자 그대로 자른다. */
export const dateTime = (value: string) => `${value.slice(5, 10).replace("-", "/")} ${value.slice(11, 16)}`

export const profitColor = (value: number | null | undefined) =>
  !value ? "" : value > 0 ? "text-[color:var(--rise-red)]" : "text-[color:var(--fall-blue)] dark:text-blue-400"
export const sideColor = (side: Side | Decision | null) =>
  side === "BUY" ? "text-[color:var(--rise-red)]" : side === "SELL" ? "text-[color:var(--fall-blue)] dark:text-blue-400" : "text-muted-foreground"
