import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div className="header">
        <div className="header-content">
          <h1>🎁 Offerwall Platform</h1>
          <nav>
            <Link to="/offers">오퍼 둘러보기</Link>
            <Link to="/login">로그인</Link>
            <Link to="/register" className="btn btn-primary" style={{ marginLeft: '8px' }}>
              시작하기
            </Link>
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '80px 20px',
        textAlign: 'center'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '48px', marginBottom: '20px' }}>
            한 줄의 코드로 수익 창출하세요
          </h1>
          <p style={{ fontSize: '20px', marginBottom: '40px', opacity: 0.9 }}>
            오퍼월 SDK를 통합하고 사용자에게 리워드 광고를 제공하세요.<br />
            수익의 80%를 가져가세요!
          </p>
          <Link to="/register" className="btn btn-primary" style={{
            fontSize: '18px',
            padding: '16px 32px',
            background: 'white',
            color: '#667eea'
          }}>
            무료로 시작하기 →
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="container" style={{ padding: '60px 20px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '36px' }}>
          왜 Offerwall Platform일까요?
        </h2>

        <div className="grid grid-3">
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚡</div>
            <h3 style={{ marginBottom: '12px' }}>빠른 통합</h3>
            <p style={{ color: '#666' }}>
              단 몇 줄의 JavaScript 코드로 오퍼월을 당신의 웹사이트에 추가하세요.
            </p>
          </div>

          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>💰</div>
            <h3 style={{ marginBottom: '12px' }}>높은 수익률</h3>
            <p style={{ color: '#666' }}>
              광고 수익의 80%를 가져가세요. 공정하고 투명한 수익 분배.
            </p>
          </div>

          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
            <h3 style={{ marginBottom: '12px' }}>실시간 대시보드</h3>
            <p style={{ color: '#666' }}>
              실시간으로 수익과 통계를 확인하고 최적화하세요.
            </p>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div style={{ background: '#f9f9f9', padding: '60px 20px' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: '40px', fontSize: '36px' }}>
            어떻게 작동하나요?
          </h2>

          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', alignItems: 'flex-start' }}>
              <div style={{
                background: '#4CAF50',
                color: 'white',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                flexShrink: 0
              }}>1</div>
              <div>
                <h3 style={{ marginBottom: '8px' }}>가입하고 API 키 받기</h3>
                <p style={{ color: '#666' }}>무료로 가입하고 즉시 API 키를 발급받으세요.</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', alignItems: 'flex-start' }}>
              <div style={{
                background: '#4CAF50',
                color: 'white',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                flexShrink: 0
              }}>2</div>
              <div>
                <h3 style={{ marginBottom: '8px' }}>웹사이트에 SDK 통합</h3>
                <p style={{ color: '#666' }}>단 몇 줄의 코드로 오퍼월을 통합하세요.</p>
                <pre style={{
                  background: '#1e1e1e',
                  color: '#d4d4d4',
                  padding: '16px',
                  borderRadius: '8px',
                  marginTop: '12px',
                  overflow: 'auto'
                }}>
{`<script src="sdk/offerwall-sdk.js"></script>
<script>
  OfferwallSDK.init({
    apiKey: 'your-api-key',
    containerId: 'offerwall',
    userId: 'user-id'
  });
</script>`}
                </pre>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
              <div style={{
                background: '#4CAF50',
                color: 'white',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                flexShrink: 0
              }}>3</div>
              <div>
                <h3 style={{ marginBottom: '8px' }}>수익 받기!</h3>
                <p style={{ color: '#666' }}>사용자가 오퍼를 완료하면 자동으로 수익이 발생합니다.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '36px', marginBottom: '20px' }}>
          지금 바로 시작하세요
        </h2>
        <p style={{ fontSize: '18px', color: '#666', marginBottom: '30px' }}>
          무료로 가입하고 5분 안에 수익을 창출하세요
        </p>
        <Link to="/register" className="btn btn-primary" style={{
          fontSize: '18px',
          padding: '16px 32px'
        }}>
          무료 가입하기
        </Link>
      </div>

      {/* Footer */}
      <div style={{ background: '#333', color: 'white', padding: '30px 20px', textAlign: 'center' }}>
        <p>© 2024 Offerwall Platform. All rights reserved.</p>
      </div>
    </div>
  );
}
