"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { useApi } from "@/hooks/use-api"
import type { Account, Member } from "@/lib/api"

interface Session {
  member?: Member
  accounts?: Account[]
  accountsError?: string
  selectedAccount?: Account
  selectAccount: (accountId: number) => void
  reloadAccounts: () => void
}

const SessionContext = createContext<Session | null>(null)

/** 로그인한 회원과 그 회원의 계좌를 모든 화면이 같이 쓴다. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const signedIn = usePathname() !== "/login"
  const { data: member } = useApi<Member>(signedIn ? "/v1/auth/me" : null)
  const { data: accounts, error: accountsError, reload } = useApi<Account[]>(signedIn ? "/v1/accounts" : null)
  const [selectedId, setSelectedId] = useState<number>()

  const active = accounts?.filter((account) => account.isActive === "Y")
  const selectedAccount = active?.find((account) => account.accountId === selectedId) ?? active?.[0]

  return (
    <SessionContext.Provider
      value={{ member, accounts, accountsError, selectedAccount, selectAccount: setSelectedId, reloadAccounts: reload }}
    >
      {children}
    </SessionContext.Provider>
  )
}

export function useSession(): Session {
  const session = useContext(SessionContext)
  if (!session) throw new Error("useSession은 SessionProvider 안에서만 쓸 수 있습니다.")
  return session
}
