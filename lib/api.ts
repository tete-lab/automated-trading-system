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

export type TradeMode = "OFF" | "DRY_RUN" | "MOCK" | "LIVE"
export type Side = "BUY" | "SELL"
export type Decision = "BUY" | "SELL" | "NONE" | "CONFLICT" | "EXCLUDED"
export type OrderStatus = "SENDING" | "ACCEPTED" | "PARTIAL" | "FILLED" | "CANCELED" | "EXPIRED" | "REJECTED" | "THROTTLED" | "UNPLACED" | "NOT_SENT" | "UNKNOWN"

export interface TradeSetting {
  sellScope: "AUTO_ONLY" | "ALL"
  crossBasis: "SMA" | "MACD"
  shortPeriod: number
  longPeriod: number
  rsiPeriod: number
  buyRsi: number
  sellRsi: number
  buyCombine: "OR" | "AND"
  sellCombine: "OR" | "AND"
  sellOrderType: "LIMIT" | "MARKET"
  perOrderAmount: number
  dailyBuyAmount: number
  dailyOrderCount: number
  perStockAmount: number
  maxPositions: number
  dailyLossLimit: number
  maxQuoteAgeSec: number
  virtualCash: number
}

export interface Balance {
  deposit: number | null
  orderable: number | null
  purchaseAmount: number | null
  evalAmount: number | null
  profit: number | null
  profitRate: number | null
  totalAsset: number | null
  syncedAt: string
}

/** 키움 잔고에 없는 종목이면 qty부터 profit까지 null이다. simulated는 자동매매분이 모의 실행 기록인지. */
export interface Holding {
  stockCode: string
  stockName: string
  qty: number | null
  currentPrice: number | null
  purchaseAmount: number | null
  evalAmount: number | null
  profit: number | null
  autoQty: number
  autoCost: number
  simulated: boolean
  /** 자동으로 팔 수 있는 종목인데 판단하지 않았으면 그 이유 */
  sellSkippedReason: string | null
  /** 팔 대상이 전체 보유지만, 자동매매에서 제외한 종목이라 직접 산 수량은 팔지 않으면 true */
  sellExcluded: boolean
}

export interface TradeOrder {
  id: number
  mode: TradeMode
  stockCode: string
  stockName: string
  side: Side
  orderType: "LIMIT" | "MARKET"
  qty: number
  price: number
  status: OrderStatus
  message: string | null
  reason: string
  filledQty: number
  filledPrice: number
  orderDate: string
  requestedAt: string
  brokerOrderNo: string | null
}

export interface TradeDashboard {
  mode: TradeMode
  stopped: boolean
  schedulerEnabled: boolean
  liveEnabledOnServer: boolean
  virtualAccount: boolean
  hasApiKey: boolean
  blockedReason: string | null
  setting: TradeSetting
  balance: Balance | null
  syncError: string | null
  syncErrorAt: string | null
  holdings: Holding[]
  today: { buyAmount: number; orderCount: number; realizedProfit: number; positionCount: number; lossHalted: boolean }
  signalBaseDate: string | null
  openOrders: TradeOrder[]
  /** 장부를 믿을 수 없어 자동매매를 멈춘 종목 */
  stoppedPositions: { stockCode: string; stockName: string; mode: TradeMode; reason: string; stoppedAt: string }[]
  /** 모의 실행이 아니면 null */
  virtualCashLeft: number | null
}

export interface TradeSignal {
  id: number
  baseDate: string
  stockCode: string
  stockName: string
  fromAccount: boolean
  rankNo: number | null
  tradeValue: number | null
  decision: Decision
  reason: string
  closePrice: number | null
  shortValue: number | null
  longValue: number | null
  rsi: number | null
  status: "NONE" | "WAITING" | "ORDERED" | "EXPIRED"
  statusReason: string | null
  actionable: boolean
  /** 자동으로 팔 수 있는 보유 종목인데 판단하지 않았으면 true */
  sellSkipped: boolean
}

export interface TradeSignals { baseDate: string | null; tradeDate: string | null; signals: TradeSignal[] }

export interface BrokerOrder {
  orderDate: string
  orderTime: string | null
  orderNo: string
  stockCode: string
  stockName: string
  side: Side | null
  kind: string
  qty: number
  price: number
  filledQty: number
  filledPrice: number
  remainingQty: number
  auto: boolean
}

export interface TradeHistory { autoOrders: TradeOrder[]; brokerOrders: BrokerOrder[] }

export interface TradeLog {
  id: number
  at: string
  firstAt: string
  mode: TradeMode
  stockCode: string | null
  side: Side | null
  code: string
  message: string
  repeatCount: number
}

export interface TradeChartData {
  shortLabel: string
  longLabel: string
  shortLine: { date: string; value: number }[]
  longLine: { date: string; value: number }[]
  signals: { date: string; decision: Decision; reason: string }[]
  fills: { date: string; side: Side; qty: number; price: number; mode: TradeMode | null }[]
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
