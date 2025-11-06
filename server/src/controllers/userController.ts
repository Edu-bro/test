import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { UserModel } from '../models/User';

export const getProfile = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const stats = UserModel.getUserStats(userId);

    if (!stats.user) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    }

    // 비밀번호 제외
    const { password, ...userWithoutPassword } = stats.user;

    res.json({
      user: userWithoutPassword,
      stats: {
        completed_offers: stats.completed_offers,
        recent_transactions: stats.recent_transactions
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: '프로필을 불러오는 중 오류가 발생했습니다.' });
  }
};
