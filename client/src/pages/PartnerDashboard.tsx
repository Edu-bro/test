import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { partnerAPI } from '../services/api';
import type { DashboardStats } from '../types';

export default function PartnerDashboard() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [id]);

  const loadStats = async () => {
    try {
      const data = await partnerAPI.getDashboard(parseInt(id!));
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
      alert('통계를 불러오는데 실패했습니다.');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  if (!stats) {
    return <div className="loading">데이터를 찾을 수 없습니다.</div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="header">
        <div className="header-content">
          <h1>📊 {stats.partner.name}</h1>
          <nav>
            <Link to="/dashboard">← 대시보드로 돌아가기</Link>
          </nav>
        </div>
      </div>

      <div className="container">
        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card">
            <h3>총 수익</h3>
            <div className="value">{stats.total_revenue.toLocaleString()}P</div>
          </div>

          <div className="stat-card">
            <h3>내 수익 ({stats.partner.revenue_share}%)</h3>
            <div className="value" style={{ color: '#4CAF50' }}>
              {stats.partner_revenue.toLocaleString()}P
            </div>
          </div>

          <div className="stat-card">
            <h3>플랫폼 수수료</h3>
            <div className="value" style={{ color: '#999' }}>
              {stats.platform_revenue.toLocaleString()}P
            </div>
          </div>

          <div className="stat-card">
            <h3>완료된 오퍼</h3>
            <div className="value">{stats.total_completions}</div>
          </div>

          <div className="stat-card">
            <h3>순 사용자</h3>
            <div className="value">{stats.unique_users}</div>
          </div>
        </div>

        {/* Recent Completions */}
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>최근 오퍼 완료 내역</h3>

          {stats.recent_completions.length === 0 ? (
            <p style={{ color: '#999', textAlign: 'center', padding: '20px' }}>
              아직 완료된 오퍼가 없습니다.
            </p>
          ) : (
            <div style={{ overflow: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #ddd' }}>
                    <th style={{ padding: '12px', textAlign: 'left' }}>사용자</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>오퍼</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>포인트</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>내 수익</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>완료 시간</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_completions.map((completion: any) => {
                    const myRevenue = Math.floor(completion.reward_points * stats.partner.revenue_share / 100);
                    return (
                      <tr key={completion.id} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '12px' }}>{completion.username}</td>
                        <td style={{ padding: '12px' }}>{completion.offer_title}</td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>
                          {completion.reward_points}P
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right', color: '#4CAF50', fontWeight: 600 }}>
                          {myRevenue}P
                        </td>
                        <td style={{ padding: '12px', fontSize: '14px', color: '#666' }}>
                          {new Date(completion.completed_at).toLocaleString('ko-KR')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Partner Info */}
        <div className="card" style={{ marginTop: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>파트너 정보</h3>

          <div style={{ display: 'grid', gap: '12px' }}>
            <div>
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>웹사이트</p>
              <p style={{ fontWeight: 600 }}>{stats.partner.website_url}</p>
            </div>

            <div>
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>API Key</p>
              <code style={{
                display: 'block',
                background: '#f5f5f5',
                padding: '8px',
                borderRadius: '4px',
                fontSize: '12px',
                wordBreak: 'break-all'
              }}>
                {stats.partner.api_key}
              </code>
            </div>

            <div>
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>수익 분배율</p>
              <p style={{ fontWeight: 600 }}>
                개발자 {stats.partner.revenue_share}% : 플랫폼 {100 - stats.partner.revenue_share}%
              </p>
            </div>

            <div>
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>등록일</p>
              <p style={{ fontWeight: 600 }}>
                {new Date(stats.partner.created_at).toLocaleDateString('ko-KR')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
