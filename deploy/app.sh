# 이 서비스에만 해당하는 배포 설정. deploy.sh가 읽는다.
APP_HOME=/home/ubuntu/automated-trading-system
IMAGE=ats-frontend
SERVICE=frontend
CONTAINER=automated-trading-system
HEALTH_URL=http://localhost:3002/login
HEALTH_CODE=200
REQUIRED_FILES=(.env)

# 새 이미지 안에서 ATS_API_URL이 맞는지, 인증이 있는 새 백엔드에 연결되는지 확인한다.
check_config() {
  candidate_compose run --rm --no-deps -T --entrypoint node "$SERVICE" deploy/check-config.mjs </dev/null
}

# 화면은 저장하는 데이터가 없어 언제든 이전 이미지로 되돌릴 수 있다.
reads_current_data() { return 0; }
UNREADABLE_HELP=
