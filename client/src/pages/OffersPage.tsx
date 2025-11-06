import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { offerAPI } from '../services/api';
import type { Offer } from '../types';

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOffers();
  }, []);

  const loadOffers = async () => {
    try {
      const response = await offerAPI.getAll();
      setOffers(response.offers);
    } catch (error) {
      console.error('Failed to load offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      'app': '📱 앱',
      'survey': '📝 설문조사',
      'video': '🎬 동영상',
      'signup': '✍️ 가입',
      'social': '👥 소셜',
      'referral': '🤝 추천'
    };
    return labels[category] || category;
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="header">
        <div className="header-content">
          <h1>🎁 오퍼월</h1>
          <nav>
            <Link to="/">홈</Link>
            <Link to="/login">로그인</Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '6px 16px' }}>
              시작하기
            </Link>
          </nav>
        </div>
      </div>

      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '32px', marginBottom: '12px' }}>
            다양한 오퍼를 완료하고 포인트를 받으세요!
          </h2>
          <p style={{ color: '#666', fontSize: '16px' }}>
            앱 다운로드, 설문조사, 동영상 시청 등 다양한 방법으로 포인트를 적립하세요.
          </p>
        </div>

        {offers.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ color: '#999' }}>현재 이용 가능한 오퍼가 없습니다.</p>
          </div>
        ) : (
          <div className="grid grid-3">
            {offers.map((offer) => (
              <div key={offer.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{
                  height: '180px',
                  background: '#f0f0f0',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <img
                    src={offer.image_url || 'https://via.placeholder.com/300x200'}
                    alt={offer.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: '#ff6b6b',
                    color: 'white',
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontWeight: 'bold',
                    fontSize: '14px'
                  }}>
                    {offer.reward_points}P
                  </div>
                </div>

                <div style={{ padding: '16px' }}>
                  <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>
                    {offer.title}
                  </h3>

                  <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px', lineHeight: 1.5 }}>
                    {offer.description}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#999' }}>
                      {getCategoryLabel(offer.category)}
                    </span>

                    {offer.action_url ? (
                      <a
                        href={offer.action_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                        style={{ textDecoration: 'none', padding: '8px 20px' }}
                      >
                        시작하기
                      </a>
                    ) : (
                      <button className="btn btn-primary" style={{ padding: '8px 20px' }}>
                        시작하기
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CTA Section */}
        <div className="card" style={{ marginTop: '40px', textAlign: 'center', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
          <h3 style={{ fontSize: '24px', marginBottom: '12px' }}>
            개발자이신가요?
          </h3>
          <p style={{ marginBottom: '20px', opacity: 0.9 }}>
            당신의 웹사이트에 오퍼월을 통합하고 수익을 창출하세요!
          </p>
          <Link
            to="/register"
            className="btn"
            style={{
              background: 'white',
              color: '#667eea',
              textDecoration: 'none',
              padding: '12px 32px',
              fontWeight: 600
            }}
          >
            무료로 시작하기 →
          </Link>
        </div>
      </div>
    </div>
  );
}
