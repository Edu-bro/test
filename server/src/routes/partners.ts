import { Router } from 'express';
import {
  createPartner,
  getMyPartners,
  getPartnerDashboard,
  getOffersForSDK,
  completeOfferViaSDK
} from '../controllers/partnerController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// 파트너 관리 (인증 필요)
router.post('/', authenticateToken, createPartner);
router.get('/my', authenticateToken, getMyPartners);
router.get('/:id/dashboard', authenticateToken, getPartnerDashboard);

// SDK API (API 키 사용)
router.get('/sdk/offers', getOffersForSDK);
router.post('/sdk/complete', completeOfferViaSDK);

export default router;
