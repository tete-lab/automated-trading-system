"use client"

import { useCallback, useEffect, useState } from "react"
import { api, errorMessage } from "@/lib/api"

/** 서버 데이터를 읽는다. path가 null이면 요청하지 않는다. */
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<{ path: string | null; data?: T; error?: string }>({ path: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (path === null) return
    let current = true
    api<T>(path).then(
      (data) => current && setState({ path, data }),
      (error) => current && setState({ path, error: errorMessage(error) }),
    )
    return () => {
      current = false
    }
  }, [path, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  // 다른 주소로 바뀌는 동안 이전 데이터를 보여주지 않는다.
  const fresh = path !== null && state.path === path
  return {
    data: fresh ? state.data : undefined,
    error: fresh ? state.error : undefined,
    loading: path !== null && !fresh,
    reload,
  }
}
