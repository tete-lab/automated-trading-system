
# 🚀 Automated Trading System

Next.js 기반 한국(키움증권) 주식 자동매매 시스템

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat&logo=next.js)
![React](https://img.shields.io/badge/React-19.2-blue?style=flat&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat&logo=typescript)

## ✨ 주요 기능

- **📊 대시보드**: 매수/매도 추천 종목, 일자별 시세, 차트, 투자 지표 (서버에 수집된 데이터)
- **🔐 로그인**: 로그인한 회원만 볼 수 있고, 본인 계좌만 표시
- **⚙️ 설정 관리**: 키움 계좌와 API 키 등록, 관리자용 시세 수집
- **🔌 연동 전**: 자동매매, 잔고, 거래내역, 거래예정은 키움 연동 뒤 제공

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

배포: `main`에 푸시하면 바로 운영에 배포됩니다. 처음 한 번은 머지 전에
서버의 `/home/ubuntu/automated-trading-system/.env`에 `ATS_API_URL`을 넣어야 합니다. 백엔드를 먼저 배포하세요.

## 🚦️ 현재 화면 (30% 완료)
![img.png](history/20260104.png)

## 📜 문의
- 작업에 관련된 내용은 https://blog.tetelab.dev 에 올리고 있음
- ktgstar@gmail.com