import { NextResponse, type NextRequest } from "next/server"
import { SESSION_COOKIE, apiUrl, clearSession, errorResponse, isCrossSite } from "@/lib/server/session"

/** 화면의 요청에 로그인 토큰을 붙여 서버 API로 전달한다. /api/backend/v1/stocks -> {ATS_API_URL}/api/v1/stocks */
async function forward(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  if (isCrossSite(request)) return errorResponse(403, "허용되지 않은 요청입니다.")

  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) return errorResponse(401, "로그인이 필요합니다.")

  const { path } = await params
  if (path.some((part) => part === "." || part === "..")) return errorResponse(400, "잘못된 주소입니다.")

  let upstream: Response
  try {
    const url = apiUrl(`/api/${path.map(encodeURIComponent).join("/")}`)
    url.search = request.nextUrl.search
    const hasBody = request.method !== "GET" && request.method !== "DELETE"
    upstream = await fetch(url, {
      method: request.method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(hasBody ? { "Content-Type": request.headers.get("content-type") ?? "application/json" } : {}),
      },
      body: hasBody ? await request.text() : undefined,
      cache: "no-store",
      redirect: "manual",
    })
  } catch (error) {
    console.error("서버 API 요청 실패:", error)
    return errorResponse(502, "서버에 연결할 수 없습니다. 잠시 뒤에 다시 시도하세요.")
  }

  const response =
    upstream.status === 204
      ? new NextResponse(null, { status: 204 })
      : new NextResponse(upstream.body, {
          status: upstream.status,
          headers: { "Content-Type": upstream.headers.get("content-type") ?? "application/json" },
        })
  if (upstream.status === 401) clearSession(response)
  return response
}

export { forward as GET, forward as POST, forward as PUT, forward as DELETE }
