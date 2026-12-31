"use client"

import { useEffect, useState } from "react"
import { useSession } from "@/components/auth/session-provider"
import { useApi } from "@/hooks/use-api"
import { api, errorMessage, type TradeDashboard } from "@/lib/api"

const REFRESH_MS = 30_000

/** 선택한 계좌의 자동매매 현황. 화면을 보고 있는 동안 30초마다 저장된 값을 다시 읽는다. */
export function useTrade() {
  const { accounts, accountsError, selectedAccount } = useSession()
  const base = selectedAccount ? `/v1/trade/accounts/${selectedAccount.accountId}` : null
  const { data, error, reload } = useApi<TradeDashboard>(base)
  const [version, setVersion] = useState(0)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<{ error: boolean; text: string }>()
  const [stopping, setStopping] = useState(false)

  const refresh = () => {
    reload()
    setVersion((v) => v + 1)
  }

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") {
        reload()
        setVersion((v) => v + 1)
      }
    }, REFRESH_MS)
    return () => clearInterval(timer)
  }, [reload])

  useEffect(() => setMessage(undefined), [base])

  /** 서버에 요청하고 결과를 보여준 뒤 화면을 다시 읽는다. 성공하면 true */
  const act = async (path: string, done: string, init: { method?: string; body?: unknown } = {}): Promise<boolean> => {
    if (!base) return false
    setPending(true)
    setMessage(undefined)
    try {
      const result = await api<{ message?: string } | string>(`${base}${path}`, { method: "POST", ...init })
      setMessage({ error: false, text: (typeof result === "object" && result?.message) || done })
      return true
    } catch (e) {
      setMessage({ error: true, text: errorMessage(e) })
      return false
    } finally {
      setPending(false)
      refresh()
    }
  }

  /** 즉시 정지. 다른 요청이 끝나지 않았거나 현황을 읽지 못해도 바로 보낸다. */
  const stop = async () => {
    if (!base) return
    setStopping(true)
    try {
      await api(`${base}/stop`, { method: "POST" })
      setMessage({ error: false, text: "정지했습니다. 이미 접수된 주문은 따로 취소하세요." })
    } catch (e) {
      setMessage({ error: true, text: `정지하지 못했습니다. 다시 누르세요. ${errorMessage(e)}` })
    } finally {
      setStopping(false)
      refresh()
    }
  }

  return { stop, stopping, account: selectedAccount, accountsLoaded: !!accounts, accountsError, base, data, error, version, pending, message, act, refresh }
}

export type Trade = ReturnType<typeof useTrade>
