import "server-only"
import { NextResponse, type NextRequest } from "next/server"

export const SESSION_COOKIE = "ats_session"

/** 서버 API 주소. 브라우저에는 노출하지 않고 이 Next.js 서버만 사용한다. */
export function apiUrl(path: string): URL {
  const base = process.env.ATS_API_URL
  if (!base) {
    throw new Error("환경변수 ATS_API_URL이 없습니다. 서버 API 주소를 넣어주세요. (예: http://localhost:8080)")
  }
  return new URL(path, base)
}

export function setSession(request: NextRequest, response: NextResponse, token: string, expires: Date) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true, // 화면의 스크립트가 토큰을 읽지 못한다
    sameSite: "strict", // 다른 사이트에서 온 요청에는 쿠키가 붙지 않는다
    secure: isHttps(request),
    path: "/",
    expires,
  })
}

export function clearSession(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 })
}

/** 다른 사이트가 사용자 몰래 보낸 요청인지 확인한다. */
export function isCrossSite(request: NextRequest): boolean {
  const site = request.headers.get("sec-fetch-site")
  return site !== null && site !== "same-origin" && site !== "none"
}

export function errorResponse(status: number, message: string) {
  return NextResponse.json({ message }, { status })
}

function isHttps(request: NextRequest): boolean {
  const forwarded = request.headers.get("x-forwarded-proto")
  return (forwarded ? forwarded.split(",")[0].trim() : request.nextUrl.protocol.replace(":", "")) === "https"
}
