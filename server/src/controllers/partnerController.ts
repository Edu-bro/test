import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { PartnerModel } from '../models/Partner';
import { OfferModel } from '../models/Offer';

// 파트너 등록
export const createPartner = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { name, website_url, description } = req.body;

    if (!name || !website_url) {
      return res.status(400).json({ error: '이름과 웹사이트 URL은 필수입니다.' });
    }

    const result = PartnerModel.create({
      user_id: userId,
      name,
      website_url,
      description
    });

    res.status(201).json({
      message: '파트너 등록이 완료되었습니다.',
      partner_id: result.id,
      api_key: result.api_key
    });
  } catch (error) {
    console.error('Create partner error:', error);
    res.status(500).json({ error: '파트너 등록 중 오류가 발생했습니다.' });
  }
};

// 내 파트너 목록
export const getMyPartners = (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const partners = PartnerModel.findByUserId(userId);

    res.json({ partners });
  } catch (error) {
    console.error('Get partners error:', error);
    res.status(500).json({ error: '파트너 목록을 불러오는 중 오류가 발생했습니다.' });
  }
};

// 파트너 대시보드 통계
export const getPartnerDashboard = (req: AuthRequest, res: Response) => {
  try {
    const partnerId = parseInt(req.params.id);
    const userId = req.user!.id;

    const partner = PartnerModel.findById(partnerId);
    if (!partner) {
      return res.status(404).json({ error: '파트너를 찾을 수 없습니다.' });
    }

    // 본인의 파트너인지 확인 (또는 관리자)
    if (partner.user_id !== userId && !req.user!.is_admin) {
      return res.status(403).json({ error: '접근 권한이 없습니다.' });
    }

    const stats = PartnerModel.getDashboardStats(partnerId);

    res.json(stats);
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: '대시보드를 불러오는 중 오류가 발생했습니다.' });
  }
};

// SDK를 통한 오퍼 목록 조회 (API 키 사용)
export const getOffersForSDK = (req: AuthRequest, res: Response) => {
  try {
    const apiKey = req.headers['x-api-key'] as string;

    if (!apiKey) {
      return res.status(401).json({ error: 'API 키가 필요합니다.' });
    }

    const partner = PartnerModel.findByApiKey(apiKey);
    if (!partner) {
      return res.status(401).json({ error: '유효하지 않은 API 키입니다.' });
    }

    const offers = OfferModel.getAll();

    res.json({
      partner_id: partner.id,
      offers
    });
  } catch (error) {
    console.error('Get SDK offers error:', error);
    res.status(500).json({ error: '오퍼 목록을 불러오는 중 오류가 발생했습니다.' });
  }
};

// SDK를 통한 오퍼 완료 (API 키 사용)
export const completeOfferViaSDK = (req: AuthRequest, res: Response) => {
  try {
    const apiKey = req.headers['x-api-key'] as string;
    const { offer_id, user_identifier } = req.body;

    if (!apiKey) {
      return res.status(401).json({ error: 'API 키가 필요합니다.' });
    }

    const partner = PartnerModel.findByApiKey(apiKey);
    if (!partner) {
      return res.status(401).json({ error: '유효하지 않은 API 키입니다.' });
    }

    if (!offer_id || !user_identifier) {
      return res.status(400).json({ error: '오퍼 ID와 사용자 식별자가 필요합니다.' });
    }

    // 임시 사용자 ID 생성 (실제로는 파트너별 사용자 관리 필요)
    // 여기서는 user_identifier를 해시하여 임시 user_id로 사용
    const tempUserId = Math.abs(hashString(user_identifier));

    const offer = OfferModel.getById(offer_id);
    if (!offer) {
      return res.status(404).json({ error: '오퍼를 찾을 수 없습니다.' });
    }

    // 파트너 완료 기록
    const success = PartnerModel.recordCompletion(partner.id, tempUserId, offer_id);

    if (!success) {
      return res.status(400).json({ error: '이미 완료한 오퍼이거나 오류가 발생했습니다.' });
    }

    // 수익 계산
    const partnerRevenue = Math.floor(offer.reward_points * partner.revenue_share / 100);
    const platformRevenue = offer.reward_points - partnerRevenue;

    res.json({
      message: '오퍼가 완료되었습니다.',
      offer_id,
      reward_points: offer.reward_points,
      partner_revenue: partnerRevenue,
      platform_revenue: platformRevenue
    });
  } catch (error) {
    console.error('Complete SDK offer error:', error);
    res.status(500).json({ error: '오퍼 완료 중 오류가 발생했습니다.' });
  }
};

// 간단한 해시 함수
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash;
}
