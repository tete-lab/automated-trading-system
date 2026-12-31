import { NextResponse, type NextRequest } from "next/server"
import { clearSession, errorResponse, isCrossSite } from "@/lib/server/session"

export async function POST(request: NextRequest) {
  if (isCrossSite(request)) return errorResponse(403, "허용되지 않은 요청입니다.")
  const response = NextResponse.json({ ok: true })
  clearSession(response)
  return response
}
