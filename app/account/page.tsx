"use client"

import Link from "next/link"
import { useSession } from "@/components/auth/session-provider"
import { NotConnected } from "@/components/not-connected"
import { Card } from "@/components/ui/card"

export default function AccountPage() {
  const { accounts, accountsError, selectedAccount } = useSession()

  return (
    <div className="min-h-screen bg-[#f2f4f6] dark:bg-background">
      <div className="mx-auto max-w-7xl space-y-6 p-4 lg:p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-2xl font-bold text-foreground">잔고</h1>
            <p className="mt-1 text-muted-foreground">계좌별 보유 종목 및 수익률 현황</p>
          </div>
          <Card className="gap-1 border-l-4 border-l-blue-500 px-4 py-2">
            <span className="text-xs text-muted-foreground">현재 선택된 계좌</span>
            {selectedAccount ? (
              <span>
                <span className="text-lg font-bold">{selectedAccount.accountName || "이름 없음"}</span>
                <span className="ml-2 text-sm text-muted-foreground">{selectedAccount.accountNum}</span>
              </span>
            ) : accountsError ? (
              <span role="alert" className="text-sm text-red-600">{accountsError}</span>
            ) : accounts ? (
              <Link href="/settings" className="text-sm text-blue-600 underline">설정에서 계좌를 등록하세요</Link>
            ) : (
              <span className="text-sm text-muted-foreground">불러오는 중...</span>
            )}
          </Card>
        </div>
        <NotConnected title="잔고와 보유 종목" description="키움 연동이 끝나면 실제 잔고, 보유 종목, 수익률이 표시됩니다." />
      </div>
    </div>
  )
}
