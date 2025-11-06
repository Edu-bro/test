import db from '../utils/database';

export interface Offer {
  id: number;
  title: string;
  description: string;
  reward_points: number;
  category: string;
  action_type: string;
  action_url: string | null;
  image_url: string | null;
  is_active: boolean;
  max_completions: number | null;
  current_completions: number;
  created_at: string;
  updated_at: string;
}

export interface OfferCreate {
  title: string;
  description: string;
  reward_points: number;
  category: string;
  action_type: string;
  action_url?: string;
  image_url?: string;
  max_completions?: number;
}

export class OfferModel {
  static getAll(includeInactive: boolean = false): Offer[] {
    let query = 'SELECT * FROM offers';
    if (!includeInactive) {
      query += ' WHERE is_active = 1';
    }
    query += ' ORDER BY created_at DESC';

    const stmt = db.prepare(query);
    return stmt.all() as Offer[];
  }

  static getById(id: number): Offer | undefined {
    const stmt = db.prepare('SELECT * FROM offers WHERE id = ?');
    return stmt.get(id) as Offer | undefined;
  }

  static getAvailableForUser(userId: number): Offer[] {
    const stmt = db.prepare(`
      SELECT o.* FROM offers o
      WHERE o.is_active = 1
      AND o.id NOT IN (
        SELECT offer_id FROM user_offers WHERE user_id = ?
      )
      AND (o.max_completions IS NULL OR o.current_completions < o.max_completions)
      ORDER BY o.reward_points DESC
    `);
    return stmt.all(userId) as Offer[];
  }

  static create(offer: OfferCreate): number {
    const stmt = db.prepare(`
      INSERT INTO offers (title, description, reward_points, category, action_type, action_url, image_url, max_completions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      offer.title,
      offer.description,
      offer.reward_points,
      offer.category,
      offer.action_type,
      offer.action_url || null,
      offer.image_url || null,
      offer.max_completions || null
    );
    return result.lastInsertRowid as number;
  }

  static completeOffer(userId: number, offerId: number): boolean {
    try {
      const offer = this.getById(offerId);
      if (!offer || !offer.is_active) {
        return false;
      }

      // 이미 완료했는지 확인
      const existing = db.prepare('SELECT id FROM user_offers WHERE user_id = ? AND offer_id = ?').get(userId, offerId);
      if (existing) {
        return false;
      }

      // 트랜잭션 시작
      const transaction = db.transaction(() => {
        // user_offers에 기록
        db.prepare(`
          INSERT INTO user_offers (user_id, offer_id)
          VALUES (?, ?)
        `).run(userId, offerId);

        // 포인트 적립
        db.prepare('UPDATE users SET points = points + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
          .run(offer.reward_points, userId);

        // 트랜잭션 기록
        db.prepare(`
          INSERT INTO transactions (user_id, offer_id, points, type, description)
          VALUES (?, ?, ?, 'earn', ?)
        `).run(userId, offerId, offer.reward_points, `오퍼 완료: ${offer.title}`);

        // 오퍼 완료 횟수 증가
        db.prepare('UPDATE offers SET current_completions = current_completions + 1 WHERE id = ?')
          .run(offerId);
      });

      transaction();
      return true;
    } catch (error) {
      console.error('Error completing offer:', error);
      return false;
    }
  }

  static update(id: number, updates: Partial<OfferCreate>): boolean {
    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(updates).forEach(([key, value]) => {
      fields.push(`${key} = ?`);
      values.push(value);
    });

    if (fields.length === 0) return false;

    values.push(id);
    const stmt = db.prepare(`
      UPDATE offers
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    const result = stmt.run(...values);
    return result.changes > 0;
  }

  static delete(id: number): boolean {
    const stmt = db.prepare('UPDATE offers SET is_active = 0 WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}
