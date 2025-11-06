# Offerwall Service

구글 오퍼월과 유사한 리워드 광고 플랫폼입니다.

## 주요 기능

- 🔐 사용자 인증 (회원가입/로그인)
- 📱 오퍼월 - 다양한 오퍼 목록
- 💰 포인트 시스템 - 오퍼 완료시 포인트 적립
- 📊 사용자 대시보드 - 포인트 내역 및 통계
- 🛠️ 관리자 패널 - 오퍼 관리

## 기술 스택

### 백엔드
- Node.js + Express
- TypeScript
- SQLite (개발용)
- JWT 인증

### 프론트엔드
- React + TypeScript
- Vite
- TailwindCSS
- React Router

## 시작하기

### 설치
```bash
# 루트 의존성 설치
npm install

# 서버 의존성 설치
cd server && npm install

# 클라이언트 의존성 설치
cd ../client && npm install
```

### 개발 서버 실행
```bash
# 루트 디렉토리에서
npm run dev
```

이 명령어는 백엔드와 프론트엔드를 동시에 실행합니다.
- 백엔드: http://localhost:3000
- 프론트엔드: http://localhost:5173

## 프로젝트 구조

```
offerwall-service/
├── server/           # 백엔드 API
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── utils/
│   └── package.json
├── client/           # 프론트엔드 React 앱
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
└── package.json
```

## API 엔드포인트

### 인증
- `POST /api/auth/register` - 회원가입
- `POST /api/auth/login` - 로그인

### 오퍼
- `GET /api/offers` - 오퍼 목록 조회
- `POST /api/offers` - 오퍼 생성 (관리자)
- `POST /api/offers/:id/complete` - 오퍼 완료

### 사용자
- `GET /api/users/profile` - 사용자 프로필
- `GET /api/users/points` - 포인트 내역
- `GET /api/users/history` - 완료한 오퍼 내역

## 라이선스

MIT
