import type { StockItem } from "@/lib/api"

/** 대시보드에서 고른 종목 */
export type Stock = StockItem

export const formatNumber = (value: number | null | undefined, suffix = "") =>
  value === null || value === undefined ? "-" : `${value.toLocaleString("ko-KR")}${suffix}`

/** 오르면 빨강, 내리면 파랑 */
export const signColor = (value: number) =>
  value > 0 ? "text-red-500" : value < 0 ? "text-blue-500" : "text-muted-foreground"
