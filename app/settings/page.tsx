"use client"

import { useState, type FormEvent } from "react"
import { Edit2, Plus, Trash2 } from "lucide-react"
import { useSession } from "@/components/auth/session-provider"
import { NotConnected } from "@/components/not-connected"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api, errorMessage, type Account } from "@/lib/api"

type Message = { error: boolean; text: string }

export default function Settings() {
  const { accounts, accountsError, reloadAccounts } = useSession()
  const [editing, setEditing] = useState<Account | null>(null)
  const [message, setMessage] = useState<Message>()

  const change = async (action: () => Promise<unknown>, done: string): Promise<boolean> => {
    setMessage(undefined)
    try {
      await action()
      setMessage({ error: false, text: done })
      reloadAccounts()
      return true
    } catch (error) {
      setMessage({ error: true, text: errorMessage(error) })
      return false
    }
  }

  const handleDelete = async (account: Account) => {
    if (!confirm(`${account.accountName || account.accountNum} 계좌를 삭제할까요? 등록한 API 키도 함께 지워집니다.`)) return
    const deleted = await change(() => api(`/v1/accounts/${account.accountId}`, { method: "DELETE" }), "계좌를 삭제했습니다.")
    if (deleted && editing?.accountId === account.accountId) setEditing(null)
  }

  const handleToggle = (account: Account) => {
    const isActive = account.isActive === "Y" ? "N" : "Y"
    return change(
      () => api(`/v1/accounts/${account.accountId}`, { method: "PUT", body: { isActive } }),
      isActive === "Y" ? "계좌를 활성화했습니다." : "계좌를 비활성화했습니다.",
    )
  }

  return (
    <div className="min-h-screen bg-[#f2f4f6] dark:bg-background">
      <div className="mx-auto max-w-6xl p-4 lg:p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">설정</h1>
          <p className="mt-1 text-muted-foreground">키움 계좌와 API 키 등록</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <AccountForm
              key={editing?.accountId ?? "new"}
              account={editing}
              message={message}
              onSave={async (body) => {
                const saved = await change(
                  () =>
                    editing
                      ? api(`/v1/accounts/${editing.accountId}`, { method: "PUT", body })
                      : api("/v1/accounts", { method: "POST", body }),
                  "저장했습니다.",
                )
                if (saved) setEditing(null)
                return saved
              }}
            />
            <NotConnected title="거래 Lock" description="자동 거래를 멈추는 스위치입니다. 키움 주문 연동과 함께 제공됩니다." />
          </div>

          <Card className="h-fit rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">등록된 계좌</h2>
              <Button variant="ghost" size="sm" onClick={() => setEditing(null)}><Plus className="h-4 w-4" /> 새 계좌</Button>
            </div>
            {accountsError ? (
              <p role="alert" className="py-8 text-center text-sm text-red-600">{accountsError}</p>
            ) : !accounts ? (
              <p className="py-8 text-center text-sm text-muted-foreground">불러오는 중...</p>
            ) : accounts.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">등록된 계좌가 없습니다.</p>
            ) : (
              <ul className="space-y-3">
                {accounts.map((account) => (
                  <li
                    key={account.accountId}
                    className={`space-y-3 rounded-xl border-2 p-4 ${account.isActive === "Y" ? "border-green-200" : "border-border opacity-80"}`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium">{account.accountName || "이름 없음"}</p>
                        <p className="text-xs text-muted-foreground">{account.accountNum}{account.isVirtual === "Y" && " · 모의투자"}</p>
                        <p className="text-xs text-muted-foreground">API 키 {account.hasApiKey ? "등록됨" : "없음"}</p>
                      </div>
                      <div className="flex">
                        <Button variant="ghost" size="icon" aria-label="계좌 수정" onClick={() => setEditing(account)}><Edit2 className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" aria-label="계좌 삭제" className="text-red-500" onClick={() => handleDelete(account)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="w-full" onClick={() => handleToggle(account)}>
                      {account.isActive === "Y" ? "비활성화" : "활성화"}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

interface AccountFormProps {
  account: Account | null
  message?: Message
  onSave: (body: Record<string, unknown>) => Promise<boolean>
}

function AccountForm({ account, message, onSave }: AccountFormProps) {
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const element = event.currentTarget
    const form = new FormData(element)
    const text = (name: string) => String(form.get(name) ?? "").trim()
    setPending(true)
    const saved = await onSave({
      ...(account ? {} : { accountNum: text("accountNum") }),
      accountName: text("accountName"),
      apiKey: text("apiKey"),
      secretKey: text("secretKey"),
      buyRsi: Number(text("buyRsi")),
      sellRsi: Number(text("sellRsi")),
      isVirtual: form.get("isVirtual") ? "Y" : "N",
    })
    setPending(false)
    if (saved && !account) element.reset()
  }

  const keyHint = account?.hasApiKey ? "등록됨. 바꿀 때만 입력하세요" : "입력해주세요"

  return (
    <Card className="rounded-2xl p-6">
      <form method="post" onSubmit={handleSubmit} className="space-y-5">
        <h2 className="text-lg font-semibold">{account ? "계좌 수정" : "새 계좌 등록"}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="계좌번호" name="accountNum" required maxLength={20} disabled={!!account} defaultValue={account?.accountNum} />
          <Field label="계좌 이름" name="accountName" required maxLength={50} defaultValue={account?.accountName ?? ""} />
          <Field label="키움 App Key" name="apiKey" type="password" autoComplete="off" placeholder={keyHint} />
          <Field label="키움 Secret Key" name="secretKey" type="password" autoComplete="off" placeholder={keyHint} />
          <Field label="매수 RSI (이하)" name="buyRsi" type="number" required min={0} max={100} defaultValue={account?.buyRsi ?? 30} />
          <Field label="매도 RSI (이상)" name="sellRsi" type="number" required min={0} max={100} defaultValue={account?.sellRsi ?? 70} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isVirtual" defaultChecked={account?.isVirtual === "Y"} /> 모의투자 계좌
        </label>
        <p className="text-xs text-muted-foreground">API 키는 암호화해 저장하며, 저장한 뒤에는 화면에 다시 표시하지 않습니다.</p>
        {message && (
          <p role={message.error ? "alert" : "status"} className={`text-sm ${message.error ? "text-red-600" : "text-green-600"}`}>{message.text}</p>
        )}
        <Button type="submit" disabled={pending} className="w-full">{pending ? "저장 중..." : "저장"}</Button>
      </form>
    </Card>
  )
}

function Field({ label, name, ...props }: { label: string; name: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} {...props} />
    </div>
  )
}
