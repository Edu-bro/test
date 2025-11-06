import db from '../utils/database';

export interface User {
  id: number;
  email: string;
  password: string;
  username: string;
  points: number;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserCreate {
  email: string;
  password: string;
  username: string;
}

export class UserModel {
  static create(user: UserCreate): number {
    const stmt = db.prepare(`
      INSERT INTO users (email, password, username)
      VALUES (?, ?, ?)
    `);
    const result = stmt.run(user.email, user.password, user.username);
    return result.lastInsertRowid as number;
  }

  static findByEmail(email: string): User | undefined {
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email) as User | undefined;
  }

  static findById(id: number): User | undefined {
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    return stmt.get(id) as User | undefined;
  }

  static updatePoints(userId: number, points: number): void {
    const stmt = db.prepare('UPDATE users SET points = points + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run(points, userId);
  }

  static getUserStats(userId: number) {
    const user = this.findById(userId);
    const completedOffers = db.prepare('SELECT COUNT(*) as count FROM user_offers WHERE user_id = ?').get(userId) as { count: number };
    const recentTransactions = db.prepare(`
      SELECT * FROM transactions
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 10
    `).all(userId);

    return {
      user,
      completed_offers: completedOffers.count,
      recent_transactions: recentTransactions
    };
  }
}
