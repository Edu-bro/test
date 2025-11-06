import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './utils/database';

// Routes
import authRoutes from './routes/auth';
import offerRoutes from './routes/offers';
import userRoutes from './routes/users';
import partnerRoutes from './routes/partners';

// 환경변수 로드
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어
app.use(cors());
app.use(express.json());

// 데이터베이스 초기화
initDatabase();

// 라우트
app.use('/api/auth', authRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/users', userRoutes);
app.use('/api/partners', partnerRoutes);

// 헬스체크
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Offerwall API is running' });
});

// 404 핸들러
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// 에러 핸들러
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 API documentation: http://localhost:${PORT}/api`);
});
