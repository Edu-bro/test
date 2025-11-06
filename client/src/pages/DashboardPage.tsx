import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { partnerAPI } from '../services/api';
import { removeToken } from '../utils/auth';
import type { Partner } from '../types';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    website_url: '',
    description: ''
  });

  useEffect(() => {
    loadPartners();
  }, []);

  const loadPartners = async () => {
    try {
      const response = await partnerAPI.getMy();
      setPartners(response.partners);
    } catch (error) {
      console.error('Failed to load partners:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePartner = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await partnerAPI.create(formData);
      alert(`파트너가 생성되었습니다!\n\nAPI Key: ${response.api_key}\n\n이 키를 안전하게 보관하세요.`);
      setShowCreateForm(false);
      setFormData({ name: '', website_url: '', description: '' });
      loadPartners();
    } catch (error: any) {
      alert(error.response?.data?.error || '파트너 생성에 실패했습니다.');
    }
  };

  const handleLogout = () => {
    removeToken();
    navigate('/');
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="header">
        <div className="header-content">
          <h1>📊 개발자 대시보드</h1>
          <nav>
            <Link to="/">홈</Link>
            <Link to="/offers">오퍼 둘러보기</Link>
            <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '6px 16px' }}>
              로그아웃
            </button>
          </nav>
        </div>
      </div>

      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2>내 파트너 사이트</h2>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="btn btn-primary"
          >
            + 새 파트너 사이트 추가
          </button>
        </div>

        {showCreateForm && (
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '16px' }}>새 파트너 사이트 등록</h3>
            <form onSubmit={handleCreatePartner}>
              <div className="form-group">
                <label>사이트 이름</label>
                <input
                  type="text"
                  className="input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="예: My Gaming Site"
                />
              </div>

              <div className="form-group">
                <label>웹사이트 URL</label>
                <input
                  type="url"
                  className="input"
                  value={formData.website_url}
                  onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                  required
                  placeholder="https://example.com"
                />
              </div>

              <div className="form-group">
                <label>설명 (선택)</label>
                <textarea
                  className="input"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  placeholder="사이트에 대한 간단한 설명"
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" className="btn btn-primary">
                  파트너 등록
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="btn"
                  style={{ background: '#ddd' }}
                >
                  취소
                </button>
              </div>
            </form>
          </div>
        )}

        {partners.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ fontSize: '18px', color: '#666', marginBottom: '20px' }}>
              아직 등록된 파트너 사이트가 없습니다.
            </p>
            <p style={{ color: '#999' }}>
              첫 번째 파트너 사이트를 추가하고 수익 창출을 시작하세요!
            </p>
          </div>
        ) : (
          <div className="grid grid-2">
            {partners.map((partner) => (
              <div key={partner.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <h3>{partner.name}</h3>
                  <span style={{
                    background: partner.is_active ? '#4CAF50' : '#999',
                    color: 'white',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}>
                    {partner.is_active ? '활성' : '비활성'}
                  </span>
                </div>

                <p style={{ color: '#666', marginBottom: '12px', fontSize: '14px' }}>
                  {partner.website_url}
                </p>

                <div style={{ background: '#f5f5f5', padding: '12px', borderRadius: '6px', marginBottom: '12px' }}>
                  <p style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>API Key:</p>
                  <code style={{ fontSize: '12px', wordBreak: 'break-all' }}>
                    {partner.api_key}
                  </code>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                  <div>
                    <p style={{ fontSize: '12px', color: '#666' }}>수익 분배율</p>
                    <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#4CAF50' }}>
                      {partner.revenue_share}%
                    </p>
                  </div>
                  <div>
                    <p style={{ fontSize: '12px', color: '#666' }}>완료된 오퍼</p>
                    <p style={{ fontSize: '18px', fontWeight: 'bold' }}>
                      {partner.total_completions}
                    </p>
                  </div>
                </div>

                <Link
                  to={`/partner/${partner.id}`}
                  className="btn btn-secondary"
                  style={{ width: '100%', textAlign: 'center', textDecoration: 'none' }}
                >
                  상세 통계 보기 →
                </Link>
              </div>
            ))}
          </div>
        )}

        {/* SDK 통합 가이드 */}
        <div className="card" style={{ marginTop: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>🔌 SDK 통합 가이드</h3>
          <p style={{ marginBottom: '16px', color: '#666' }}>
            아래 코드를 당신의 웹사이트에 추가하세요:
          </p>

          <pre style={{
            background: '#1e1e1e',
            color: '#d4d4d4',
            padding: '20px',
            borderRadius: '8px',
            overflow: 'auto'
          }}>
{`<!-- 1. SDK 스크립트 로드 -->
<script src="https://your-domain.com/sdk/offerwall-sdk.js"></script>

<!-- 2. 오퍼월 컨테이너 -->
<div id="offerwall-container"></div>

<!-- 3. SDK 초기화 -->
<script>
  OfferwallSDK.init({
    apiKey: 'YOUR_API_KEY',
    containerId: 'offerwall-container',
    userId: 'unique-user-id'
  });
</script>`}
          </pre>

          <p style={{ marginTop: '16px', color: '#666', fontSize: '14px' }}>
            더 자세한 내용은 <a href="/sdk/README.md" style={{ color: '#4CAF50' }}>SDK 문서</a>를 참고하세요.
          </p>
        </div>
      </div>
    </div>
  );
}
