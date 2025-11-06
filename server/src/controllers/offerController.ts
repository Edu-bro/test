import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { OfferModel } from '../models/Offer';

export const getAllOffers = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    let offers;

    if (userId) {
      // 로그인한 사용자: 완료하지 않은 오퍼만
      offers = OfferModel.getAvailableForUser(userId);
    } else {
      // 비로그인 사용자: 모든 활성 오퍼
      offers = OfferModel.getAll();
    }

    res.json({ offers });
  } catch (error) {
    console.error('Get offers error:', error);
    res.status(500).json({ error: '오퍼 목록을 불러오는 중 오류가 발생했습니다.' });
  }
};

export const getOfferById = (req: AuthRequest, res: Response) => {
  try {
    const offerId = parseInt(req.params.id);
    const offer = OfferModel.getById(offerId);

    if (!offer) {
      return res.status(404).json({ error: '오퍼를 찾을 수 없습니다.' });
    }

    res.json({ offer });
  } catch (error) {
    console.error('Get offer error:', error);
    res.status(500).json({ error: '오퍼를 불러오는 중 오류가 발생했습니다.' });
  }
};

export const completeOffer = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const offerId = parseInt(req.params.id);

    const success = OfferModel.completeOffer(userId, offerId);

    if (!success) {
      return res.status(400).json({ error: '오퍼를 완료할 수 없습니다.' });
    }

    const offer = OfferModel.getById(offerId);
    res.json({
      message: '오퍼를 완료했습니다!',
      points_earned: offer?.reward_points
    });
  } catch (error) {
    console.error('Complete offer error:', error);
    res.status(500).json({ error: '오퍼 완료 중 오류가 발생했습니다.' });
  }
};

export const createOffer = (req: AuthRequest, res: Response) => {
  try {
    const { title, description, reward_points, category, action_type, action_url, image_url, max_completions } = req.body;

    if (!title || !description || !reward_points || !category || !action_type) {
      return res.status(400).json({ error: '필수 필드를 모두 입력해주세요.' });
    }

    const offerId = OfferModel.create({
      title,
      description,
      reward_points,
      category,
      action_type,
      action_url,
      image_url,
      max_completions
    });

    res.status(201).json({
      message: '오퍼가 생성되었습니다.',
      offer_id: offerId
    });
  } catch (error) {
    console.error('Create offer error:', error);
    res.status(500).json({ error: '오퍼 생성 중 오류가 발생했습니다.' });
  }
};

export const updateOffer = (req: AuthRequest, res: Response) => {
  try {
    const offerId = parseInt(req.params.id);
    const updates = req.body;

    const success = OfferModel.update(offerId, updates);

    if (!success) {
      return res.status(404).json({ error: '오퍼를 찾을 수 없습니다.' });
    }

    res.json({ message: '오퍼가 수정되었습니다.' });
  } catch (error) {
    console.error('Update offer error:', error);
    res.status(500).json({ error: '오퍼 수정 중 오류가 발생했습니다.' });
  }
};

export const deleteOffer = (req: AuthRequest, res: Response) => {
  try {
    const offerId = parseInt(req.params.id);
    const success = OfferModel.delete(offerId);

    if (!success) {
      return res.status(404).json({ error: '오퍼를 찾을 수 없습니다.' });
    }

    res.json({ message: '오퍼가 삭제되었습니다.' });
  } catch (error) {
    console.error('Delete offer error:', error);
    res.status(500).json({ error: '오퍼 삭제 중 오류가 발생했습니다.' });
  }
};
