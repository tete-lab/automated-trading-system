import { NextResponse, type NextRequest } from "next/server"

/** 로그인하지 않았으면 로그인 화면으로 보낸다. 실제 권한 검사는 서버 API가 한다. */
export function proxy(request: NextRequest) {
  if (request.cookies.has("ats_session")) return NextResponse.next()
  const login = new URL("/login", request.url)
  login.searchParams.set("next", request.nextUrl.pathname)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: ["/", "/account", "/history", "/settings", "/super-settings", "/trade", "/trade-schedule"],
}
