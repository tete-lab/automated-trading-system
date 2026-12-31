
# 🚀 Automated Trading System

Next.js 기반 한국(키움증권) 주식 자동매매 시스템

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat&logo=next.js)
![React](https://img.shields.io/badge/React-19.2-blue?style=flat&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat&logo=typescript)

## ✨ 주요 기능

- **📊 대시보드**: 매수/매도 추천 종목, 일자별 시세, 차트, 투자 지표 (서버에 수집된 데이터)
- **🔐 로그인**: 로그인한 회원만 볼 수 있고, 본인 계좌만 표시
- **⚙️ 설정 관리**: 키움 계좌와 API 키 등록, 관리자용 시세 수집
- **🤖 자동매매**: 모드 전환과 즉시 정지, 키움 잔고와 체결, 신호와 이유, 종목 추이, 매매 규칙 설정 (백엔드에 `db/002_autotrade.sql`이 적용된 2단계 버전 필요. 백엔드를 먼저 배포)

## 🛠️ 기술 스택

- **Frontend**: Next.js 16, React 19, TypeScript
- **Backend**: Java, SpringBoot, JPA
- **DB**: Mysql, Redis
- **UI**: Tailwind CSS, Radix UI, shadcn/ui
- **Charts**: Recharts, Lightweight Charts
- **API**: 키움증권 OpenAPI

## ▶️ 실행

브라우저는 이 Next.js 서버만 호출하고, Next.js 서버가 로그인 토큰을 붙여 백엔드 API를 호출합니다.
토큰은 스크립트가 읽을 수 없는 쿠키에만 저장됩니다.

```bash
cp .env.example .env.local   # ATS_API_URL에 백엔드 주소
pnpm install
pnpm dev                     # http://localhost:3002
```

## 🚚 배포와 되돌리기

`main`에 푸시하면 바로 운영에 배포됩니다. 처음 한 번은 **백엔드를 먼저 배포한 뒤**, 머지하기 전에
서버의 `/home/ubuntu/automated-trading-system/.env`에 `ATS_API_URL`을 넣어야 합니다.
화면 컨테이너 안에서 접속할 주소이므로 `localhost`가 아니라 백엔드 서버의 주소를 씁니다.
백엔드는 서버가 응답하는지(`401`)만 확인하고 바로 이어서 화면을 배포합니다. 로그인, 수집(평일 16:30), 메일(평일 18:00)은
화면까지 배포한 뒤에 확인합니다. 전체 순서는 백엔드 README의 "처음 배포하는 순서"를 따릅니다.

- 커밋마다 새 폴더(`releases/<커밋>`)에서 빌드하므로 지운 파일이 섞이지 않고, 서버의 `.env`는 그대로 둡니다.
- 교체하기 전에 새 이미지로 백엔드 연결을 확인합니다. 실패하면 돌고 있는 화면은 그대로입니다.
- 새 화면이 뜨지 않으면 이전 이미지로 자동 복구하고, 배포는 실패로 끝납니다. 실패한 배포가 만든 폴더와 이미지는 지웁니다.
- 배포와 되돌리기는 서버에서 한 번에 하나만 실행됩니다.
- Actions 로그에는 정해진 문구만 나옵니다. 자세한 오류와 앱 로그는 서버의 `/home/ubuntu/automated-trading-system/deploy/logs/`(본인만 읽기)에 있습니다.
- `.env` 값에 `$`, `#`, 역슬래시(`\`)가 있으면 작은따옴표로 감쌉니다. 따옴표가 잘못되면 교체 전에 멈추고 줄 번호를 알려줍니다.

배포에 성공한 뒤 되돌리려면 이전 커밋을 푸시하지 말고 서버에서 아래 명령을 실행합니다. 한 번 더 실행하면 방금 버전으로 돌아옵니다.
```bash
bash /home/ubuntu/automated-trading-system/deploy/deploy.sh rollback
```
로그인이 없던 이전 화면은 새 백엔드와 맞지 않으므로 백엔드도 함께 되돌립니다. 순서는 백엔드 README의 "되돌리기"를 따릅니다.

## 🚦️ 현재 화면 (30% 완료)
![img.png](history/20260104.png)

## 📜 문의
- 작업에 관련된 내용은 https://blog.tetelab.dev 에 올리고 있음
- ktgstar@gmail.com