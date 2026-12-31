/** 서버 응답 형식. 백엔드의 *Res 클래스와 맞춘다. */
export interface Member { memberId: number; email: string; name: string; role: string }

export interface Account {
  accountId: number
  accountNum: string
  accountName: string | null
  isVirtual: "Y" | "N"
  isActive: "Y" | "N"
  buyRsi: number
  sellRsi: number
  hasApiKey: boolean
}

export interface StockItem { stockCode: string; stockName: string; market: string }

export interface DailyPrice {
  stockCode: string
  baseDate: string
  closePrice: number
  openPrice: number | null
  highPrice: number | null
  lowPrice: number | null
  volume: number | null
  volumePrice: number | null
  fluctuationRate: string | null
  individualBuy: string | null
  organBuy: string | null
  foreignerBuy: string | null
  sma20: number | null
  sma50: number | null
  ema12: number | null
  ema26: number | null
  rsi: number | null
  macd: number | null
}

// marketCap은 수집 경로에 따라 단위(원/억원)가 달라서 화면에 쓰지 않는다.
export interface Fundamental {
  per: number | null
  pbr: number | null
  psr: number | null
  eps: number | null
  bps: number | null
  roe: number | null
  divYield: number | null
  divRate: number | null
  updatedAt: string | null
}

export class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

/** path는 백엔드 주소에서 /api 뒤의 부분이다. 예: api("/v1/accounts") */
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api/backend${path}`, {
      method: init.method ?? "GET",
      headers: init.body === undefined ? undefined : { "Content-Type": "application/json" },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    })
  } catch {
    throw new ApiError(0, "네트워크 오류가 발생했습니다. 다시 시도하세요.")
  }

  if (response.status === 401) {
    window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`)
    throw new ApiError(401, "로그인이 필요합니다.")
  }
  const text = await response.text()
  const isJson = response.headers.get("content-type")?.includes("json")
  const data = isJson && text ? JSON.parse(text) : text
  if (!response.ok) {
    const fallback = response.status === 403 ? "이 기능을 쓸 권한이 없습니다." : "요청을 처리하지 못했습니다."
    throw new ApiError(response.status, (isJson && data?.message) || fallback)
  }
  return data as T
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "알 수 없는 오류가 발생했습니다."
}
