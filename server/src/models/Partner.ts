import db from '../utils/database';
import crypto from 'crypto';

export interface Partner {
  id: number;
  user_id: number;
  api_key: string;
  name: string;
  website_url: string;
  description: string | null;
  revenue_share: number; // 개발자 수익 비율 (기본 80%)
  total_revenue: number;
  total_completions: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PartnerCreate {
  user_id: number;
  name: string;
  website_url: string;
  description?: string;
  revenue_share?: number;
}

export interface PartnerRevenue {
  partner_id: number;
  offer_id: number;
  user_id: number;
  total_revenue: number;
  partner_share: number;
  platform_share: number;
  completion_count: number;
}

export class PartnerModel {
  static generateApiKey(): string {
    return 'pk_' + crypto.randomBytes(32).toString('hex');
  }

  static create(partner: PartnerCreate): { id: number; api_key: string } {
    const apiKey = this.generateApiKey();
    const revenueShare = partner.revenue_share || 80; // 기본 80%

    const stmt = db.prepare(`
      INSERT INTO partners (user_id, api_key, name, website_url, description, revenue_share)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      partner.user_id,
      apiKey,
      partner.name,
      partner.website_url,
      partner.description || null,
      revenueShare
    );

    return {
      id: result.lastInsertRowid as number,
      api_key: apiKey
    };
  }

  static findByApiKey(apiKey: string): Partner | undefined {
    const stmt = db.prepare('SELECT * FROM partners WHERE api_key = ? AND is_active = 1');
    return stmt.get(apiKey) as Partner | undefined;
  }

  static findByUserId(userId: number): Partner[] {
    const stmt = db.prepare('SELECT * FROM partners WHERE user_id = ?');
    return stmt.all(userId) as Partner[];
  }

  static findById(id: number): Partner | undefined {
    const stmt = db.prepare('SELECT * FROM partners WHERE id = ?');
    return stmt.get(id) as Partner | undefined;
  }

  static getRevenueStats(partnerId: number): PartnerRevenue[] {
    const stmt = db.prepare(`
      SELECT
        pc.partner_id,
        pc.offer_id,
        pc.user_id,
        o.reward_points as total_revenue,
        CAST(o.reward_points * p.revenue_share / 100.0 AS INTEGER) as partner_share,
        CAST(o.reward_points * (100 - p.revenue_share) / 100.0 AS INTEGER) as platform_share,
        COUNT(*) as completion_count
      FROM partner_completions pc
      JOIN offers o ON pc.offer_id = o.id
      JOIN partners p ON pc.partner_id = p.id
      WHERE pc.partner_id = ?
      GROUP BY pc.offer_id
      ORDER BY pc.completed_at DESC
    `);
    return stmt.all(partnerId) as PartnerRevenue[];
  }

  static getDashboardStats(partnerId: number) {
    const partner = this.findById(partnerId);

    const totalStats = db.prepare(`
      SELECT
        COUNT(*) as total_completions,
        SUM(o.reward_points) as total_revenue,
        SUM(CAST(o.reward_points * p.revenue_share / 100.0 AS INTEGER)) as partner_revenue,
        COUNT(DISTINCT pc.user_id) as unique_users
      FROM partner_completions pc
      JOIN offers o ON pc.offer_id = o.id
      JOIN partners p ON pc.partner_id = p.id
      WHERE pc.partner_id = ?
    `).get(partnerId) as any;

    const recentCompletions = db.prepare(`
      SELECT
        pc.*,
        o.title as offer_title,
        o.reward_points,
        u.username
      FROM partner_completions pc
      JOIN offers o ON pc.offer_id = o.id
      JOIN users u ON pc.user_id = u.id
      WHERE pc.partner_id = ?
      ORDER BY pc.completed_at DESC
      LIMIT 20
    `).all(partnerId);

    return {
      partner,
      total_completions: totalStats.total_completions || 0,
      total_revenue: totalStats.total_revenue || 0,
      partner_revenue: totalStats.partner_revenue || 0,
      platform_revenue: (totalStats.total_revenue || 0) - (totalStats.partner_revenue || 0),
      unique_users: totalStats.unique_users || 0,
      recent_completions: recentCompletions
    };
  }

  static recordCompletion(partnerId: number, userId: number, offerId: number): boolean {
    try {
      const stmt = db.prepare(`
        INSERT INTO partner_completions (partner_id, user_id, offer_id)
        VALUES (?, ?, ?)
      `);
      stmt.run(partnerId, userId, offerId);

      // 파트너 통계 업데이트
      db.prepare(`
        UPDATE partners
        SET total_completions = total_completions + 1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(partnerId);

      return true;
    } catch (error) {
      console.error('Error recording completion:', error);
      return false;
    }
  }

  static update(id: number, updates: Partial<PartnerCreate>): boolean {
    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(updates).forEach(([key, value]) => {
      fields.push(`${key} = ?`);
      values.push(value);
    });

    if (fields.length === 0) return false;

    values.push(id);
    const stmt = db.prepare(`
      UPDATE partners
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    const result = stmt.run(...values);
    return result.changes > 0;
  }
}
