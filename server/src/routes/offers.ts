import { Router } from 'express';
import {
  getAllOffers,
  getOfferById,
  completeOffer,
  createOffer,
  updateOffer,
  deleteOffer
} from '../controllers/offerController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', getAllOffers);
router.get('/:id', getOfferById);
router.post('/:id/complete', authenticateToken, completeOffer);

// 관리자 전용
router.post('/', authenticateToken, requireAdmin, createOffer);
router.put('/:id', authenticateToken, requireAdmin, updateOffer);
router.delete('/:id', authenticateToken, requireAdmin, deleteOffer);

export default router;
