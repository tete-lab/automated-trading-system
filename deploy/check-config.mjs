// 배포 스크립트가 화면을 교체하기 전에 새 이미지 안에서 실행한다(deploy/app.sh).
const fail = (message) => {
  console.error(message)
  process.exit(1)
}

let url
try {
  url = new URL("/api/v1/auth/me", process.env.ATS_API_URL)
} catch {
  fail("ATS_API_URL은 http://주소:포트 형식이어야 합니다.")
}
if (url.protocol !== "http:" && url.protocol !== "https:") fail("ATS_API_URL은 http:// 또는 https://로 시작해야 합니다.")

let status
try {
  status = (await fetch(url, { signal: AbortSignal.timeout(10_000) })).status
} catch {
  fail("ATS_API_URL의 백엔드에 연결할 수 없습니다. 컨테이너 안에서 접속할 수 있는 주소인지 확인하세요. (localhost는 화면 컨테이너 자신입니다)")
}
if (status !== 401) fail(`백엔드가 인증이 있는 버전이 아닙니다. (응답 ${status}) 백엔드를 먼저 배포하세요.`)
console.log("설정 검사 통과")
