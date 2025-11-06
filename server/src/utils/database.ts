import Database from 'better-sqlite3';
import path from 'path';

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../database.sqlite');
const db = new Database(dbPath);

// 데이터베이스 초기화
export function initDatabase() {
  // Users 테이블
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      username TEXT NOT NULL,
      points INTEGER DEFAULT 0,
      is_admin BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Offers 테이블
  db.exec(`
    CREATE TABLE IF NOT EXISTS offers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      reward_points INTEGER NOT NULL,
      category TEXT NOT NULL,
      action_type TEXT NOT NULL,
      action_url TEXT,
      image_url TEXT,
      is_active BOOLEAN DEFAULT 1,
      max_completions INTEGER,
      current_completions INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // User Offers (완료된 오퍼 기록)
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_offers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      offer_id INTEGER NOT NULL,
      status TEXT DEFAULT 'completed',
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (offer_id) REFERENCES offers(id),
      UNIQUE(user_id, offer_id)
    )
  `);

  // Transactions (포인트 거래 내역)
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      offer_id INTEGER,
      points INTEGER NOT NULL,
      type TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (offer_id) REFERENCES offers(id)
    )
  `);

  // Partners 테이블 (파트너 개발자)
  db.exec(`
    CREATE TABLE IF NOT EXISTS partners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      api_key TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      website_url TEXT NOT NULL,
      description TEXT,
      revenue_share INTEGER DEFAULT 80,
      total_revenue INTEGER DEFAULT 0,
      total_completions INTEGER DEFAULT 0,
      is_active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Partner Completions (파트너를 통한 오퍼 완료 기록)
  db.exec(`
    CREATE TABLE IF NOT EXISTS partner_completions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      partner_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      offer_id INTEGER NOT NULL,
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (partner_id) REFERENCES partners(id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (offer_id) REFERENCES offers(id),
      UNIQUE(partner_id, user_id, offer_id)
    )
  `);

  console.log('✅ Database initialized successfully');

  // 샘플 데이터 추가 (개발용)
  seedDatabase();
}

// 샘플 데이터 추가
function seedDatabase() {
  const offerCount = db.prepare('SELECT COUNT(*) as count FROM offers').get() as { count: number };

  if (offerCount.count === 0) {
    const sampleOffers = [
      {
        title: '앱 다운로드하고 100포인트 받기',
        description: '인기 게임 앱을 다운로드하고 실행하면 100포인트를 드립니다.',
        reward_points: 100,
        category: 'app',
        action_type: 'download',
        action_url: 'https://example.com/app1',
        image_url: 'https://via.placeholder.com/300x200?text=Game+App'
      },
      {
        title: '설문조사 참여 - 50포인트',
        description: '5분 소요되는 간단한 설문조사에 참여하세요.',
        reward_points: 50,
        category: 'survey',
        action_type: 'survey',
        action_url: 'https://example.com/survey1',
        image_url: 'https://via.placeholder.com/300x200?text=Survey'
      },
      {
        title: '동영상 시청하고 30포인트',
        description: '광고 동영상을 끝까지 시청하면 포인트가 적립됩니다.',
        reward_points: 30,
        category: 'video',
        action_type: 'watch',
        action_url: 'https://example.com/video1',
        image_url: 'https://via.placeholder.com/300x200?text=Video+Ad'
      },
      {
        title: '쇼핑몰 가입하고 200포인트',
        description: '새로운 쇼핑몰에 가입하고 높은 포인트를 받아가세요.',
        reward_points: 200,
        category: 'signup',
        action_type: 'register',
        action_url: 'https://example.com/shop',
        image_url: 'https://via.placeholder.com/300x200?text=Shopping'
      },
      {
        title: 'SNS 팔로우 - 20포인트',
        description: '공식 SNS 계정을 팔로우하고 포인트를 받으세요.',
        reward_points: 20,
        category: 'social',
        action_type: 'follow',
        action_url: 'https://example.com/social',
        image_url: 'https://via.placeholder.com/300x200?text=Social'
      },
      {
        title: '친구 초대 - 150포인트',
        description: '친구를 초대하면 친구가 가입할 때마다 150포인트를 드립니다.',
        reward_points: 150,
        category: 'referral',
        action_type: 'invite',
        action_url: null,
        image_url: 'https://via.placeholder.com/300x200?text=Referral'
      }
    ];

    const insertOffer = db.prepare(`
      INSERT INTO offers (title, description, reward_points, category, action_type, action_url, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    sampleOffers.forEach(offer => {
      insertOffer.run(
        offer.title,
        offer.description,
        offer.reward_points,
        offer.category,
        offer.action_type,
        offer.action_url,
        offer.image_url
      );
    });

    console.log('✅ Sample offers added to database');
  }
}

export default db;
