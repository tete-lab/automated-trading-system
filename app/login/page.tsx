"use client"

import { Suspense, useState, type FormEvent } from "react"
import { useSearchParams } from "next/navigation"

const inputClass =
  "w-full rounded-lg border border-input bg-background px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"

/** 로그인 뒤 이동할 곳. 다른 사이트 주소는 쓰지 않는다. */
function safeNext(next: string | null): string {
  return next && /^\/[a-z-]*$/.test(next) && next !== "/login" ? next : "/"
}

function LoginForm() {
  const next = safeNext(useSearchParams().get("next"))
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(undefined)
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      })
      if (response.ok) {
        window.location.assign(next)
        return
      }
      const body = await response.json().catch(() => null)
      setError(body?.message ?? "로그인하지 못했습니다.")
    } catch {
      setError("네트워크 오류가 발생했습니다. 다시 시도하세요.")
    }
    setPending(false)
  }

  return (
    // 스크립트가 늦게 떠도 비밀번호가 주소창에 남지 않도록 method를 POST로 둔다.
    <form className="space-y-4" method="post" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-foreground">이메일</label>
        <input type="email" id="email" name="email" autoComplete="username" required className={inputClass} placeholder="example@email.com" />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium text-foreground">비밀번호</label>
        <input type="password" id="password" name="password" autoComplete="current-password" required className={inputClass} placeholder="••••••••" />
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-primary py-2.5 font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "로그인 중..." : "로그인"}
      </button>
    </form>
  )
}

export default function LoginPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-md">
        <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
          <h1 className="mb-6 text-2xl font-bold text-foreground">로그인</h1>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
