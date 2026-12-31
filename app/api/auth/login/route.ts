import { NextResponse, type NextRequest } from "next/server"
import { apiUrl, errorResponse, isCrossSite, setSession } from "@/lib/server/session"

export async function POST(request: NextRequest) {
  if (isCrossSite(request)) return errorResponse(403, "허용되지 않은 요청입니다.")

  let upstream: Response
  try {
    upstream = await fetch(apiUrl("/api/v1/auth/login"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
      cache: "no-store",
    })
  } catch (error) {
    console.error("로그인 요청 실패:", error)
    return errorResponse(502, "서버에 연결할 수 없습니다. 잠시 뒤에 다시 시도하세요.")
  }

  const body = await upstream.json().catch(() => null)
  if (!upstream.ok || !body?.accessToken) {
    return errorResponse(upstream.ok ? 502 : upstream.status, body?.message ?? "로그인하지 못했습니다.")
  }

  // 토큰은 쿠키에만 담고 화면에는 돌려주지 않는다.
  const response = NextResponse.json({ ok: true })
  setSession(request, response, body.accessToken, new Date(body.expiresAt))
  return response
}
