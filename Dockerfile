FROM node:20-alpine

# 1. pnpm 설치 (pnpm-lock.yaml을 만든 버전으로 고정)
RUN npm install -g pnpm@10.30.1

WORKDIR /app

# 2. pnpm 사용을 위한 파일 복사
COPY package.json pnpm-lock.yaml ./

# 3. pnpm으로 의존성 설치
RUN pnpm install --frozen-lockfile

# 4. 나머지 파일 복사
COPY . .

# 5. 빌드 명령어 (필요에 따라 조정)
RUN pnpm run build

CMD ["pnpm", "run", "start"]