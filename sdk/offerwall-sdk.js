/**
 * Offerwall SDK
 * 개발자들이 웹사이트에 오퍼월을 임베드할 수 있는 SDK
 *
 * 사용법:
 * <script src="https://your-domain.com/sdk/offerwall-sdk.js"></script>
 * <script>
 *   OfferwallSDK.init({
 *     apiKey: 'your-api-key',
 *     containerId: 'offerwall-container',
 *     userId: 'unique-user-id' // 파트너 사이트의 사용자 ID
 *   });
 * </script>
 */

(function(window) {
  'use strict';

  const API_BASE_URL = 'http://localhost:3000/api/partners';

  const OfferwallSDK = {
    config: {
      apiKey: null,
      containerId: null,
      userId: null,
      onOfferComplete: null
    },

    /**
     * SDK 초기화
     */
    init: function(options) {
      if (!options.apiKey) {
        console.error('Offerwall SDK: API key is required');
        return;
      }

      if (!options.containerId) {
        console.error('Offerwall SDK: Container ID is required');
        return;
      }

      if (!options.userId) {
        console.error('Offerwall SDK: User ID is required');
        return;
      }

      this.config = {
        apiKey: options.apiKey,
        containerId: options.containerId,
        userId: options.userId,
        onOfferComplete: options.onOfferComplete || null
      };

      this.loadOffers();
      this.injectStyles();
    },

    /**
     * 오퍼 목록 로드
     */
    loadOffers: async function() {
      try {
        const response = await fetch(`${API_BASE_URL}/sdk/offers`, {
          headers: {
            'X-API-Key': this.config.apiKey
          }
        });

        if (!response.ok) {
          throw new Error('Failed to load offers');
        }

        const data = await response.json();
        this.renderOffers(data.offers);
      } catch (error) {
        console.error('Offerwall SDK: Error loading offers', error);
        this.renderError('오퍼를 불러오는 중 오류가 발생했습니다.');
      }
    },

    /**
     * 오퍼 완료
     */
    completeOffer: async function(offerId) {
      try {
        const response = await fetch(`${API_BASE_URL}/sdk/complete`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-API-Key': this.config.apiKey
          },
          body: JSON.stringify({
            offer_id: offerId,
            user_identifier: this.config.userId
          })
        });

        if (!response.ok) {
          throw new Error('Failed to complete offer');
        }

        const data = await response.json();

        // 콜백 실행
        if (this.config.onOfferComplete) {
          this.config.onOfferComplete(data);
        }

        // UI 업데이트
        this.showSuccessMessage(data);
        this.loadOffers(); // 오퍼 목록 새로고침

      } catch (error) {
        console.error('Offerwall SDK: Error completing offer', error);
        alert('오퍼 완료 중 오류가 발생했습니다.');
      }
    },

    /**
     * 오퍼 렌더링
     */
    renderOffers: function(offers) {
      const container = document.getElementById(this.config.containerId);
      if (!container) {
        console.error('Offerwall SDK: Container not found');
        return;
      }

      if (!offers || offers.length === 0) {
        container.innerHTML = '<div class="offerwall-empty">현재 이용 가능한 오퍼가 없습니다.</div>';
        return;
      }

      const offersHTML = offers.map(offer => `
        <div class="offerwall-card" data-offer-id="${offer.id}">
          <div class="offerwall-card-image">
            <img src="${offer.image_url || 'https://via.placeholder.com/300x200'}" alt="${offer.title}">
            <div class="offerwall-badge">${offer.reward_points}P</div>
          </div>
          <div class="offerwall-card-content">
            <h3 class="offerwall-card-title">${offer.title}</h3>
            <p class="offerwall-card-description">${offer.description}</p>
            <div class="offerwall-card-footer">
              <span class="offerwall-category">${this.getCategoryLabel(offer.category)}</span>
              <button class="offerwall-button" onclick="OfferwallSDK.handleOfferClick(${offer.id}, '${offer.action_url}')">
                시작하기
              </button>
            </div>
          </div>
        </div>
      `).join('');

      container.innerHTML = `
        <div class="offerwall-container">
          <div class="offerwall-header">
            <h2>🎁 오퍼월</h2>
            <p>다양한 미션을 완료하고 포인트를 받아가세요!</p>
          </div>
          <div class="offerwall-grid">
            ${offersHTML}
          </div>
        </div>
      `;
    },

    /**
     * 오퍼 클릭 핸들러
     */
    handleOfferClick: function(offerId, actionUrl) {
      if (actionUrl && actionUrl !== 'null') {
        // 새 창에서 액션 URL 열기
        window.open(actionUrl, '_blank');
      }

      // 일정 시간 후 완료 처리 (실제로는 더 정교한 검증 필요)
      setTimeout(() => {
        const confirm = window.confirm('오퍼를 완료하셨나요?');
        if (confirm) {
          this.completeOffer(offerId);
        }
      }, 2000);
    },

    /**
     * 성공 메시지 표시
     */
    showSuccessMessage: function(data) {
      const message = document.createElement('div');
      message.className = 'offerwall-success';
      message.innerHTML = `
        <div class="offerwall-success-content">
          ✅ ${data.message}<br>
          <strong>+${data.reward_points} 포인트</strong>
        </div>
      `;

      document.body.appendChild(message);

      setTimeout(() => {
        message.remove();
      }, 3000);
    },

    /**
     * 에러 렌더링
     */
    renderError: function(message) {
      const container = document.getElementById(this.config.containerId);
      if (container) {
        container.innerHTML = `<div class="offerwall-error">${message}</div>`;
      }
    },

    /**
     * 카테고리 라벨
     */
    getCategoryLabel: function(category) {
      const labels = {
        'app': '📱 앱',
        'survey': '📝 설문조사',
        'video': '🎬 동영상',
        'signup': '✍️ 가입',
        'social': '👥 소셜',
        'referral': '🤝 추천'
      };
      return labels[category] || category;
    },

    /**
     * 스타일 주입
     */
    injectStyles: function() {
      if (document.getElementById('offerwall-sdk-styles')) {
        return;
      }

      const styles = `
        .offerwall-container {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }

        .offerwall-header {
          text-align: center;
          margin-bottom: 30px;
        }

        .offerwall-header h2 {
          font-size: 32px;
          margin: 0 0 10px 0;
          color: #333;
        }

        .offerwall-header p {
          color: #666;
          font-size: 16px;
        }

        .offerwall-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
        }

        .offerwall-card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          overflow: hidden;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .offerwall-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 4px 16px rgba(0,0,0,0.15);
        }

        .offerwall-card-image {
          position: relative;
          width: 100%;
          height: 180px;
          overflow: hidden;
          background: #f0f0f0;
        }

        .offerwall-card-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .offerwall-badge {
          position: absolute;
          top: 10px;
          right: 10px;
          background: #ff6b6b;
          color: white;
          padding: 6px 12px;
          border-radius: 20px;
          font-weight: bold;
          font-size: 14px;
        }

        .offerwall-card-content {
          padding: 16px;
        }

        .offerwall-card-title {
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 8px 0;
          color: #333;
        }

        .offerwall-card-description {
          font-size: 14px;
          color: #666;
          margin: 0 0 16px 0;
          line-height: 1.5;
        }

        .offerwall-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .offerwall-category {
          font-size: 13px;
          color: #999;
        }

        .offerwall-button {
          background: #4CAF50;
          color: white;
          border: none;
          padding: 8px 20px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          font-size: 14px;
          transition: background 0.2s;
        }

        .offerwall-button:hover {
          background: #45a049;
        }

        .offerwall-empty,
        .offerwall-error {
          text-align: center;
          padding: 40px;
          color: #999;
          font-size: 16px;
        }

        .offerwall-success {
          position: fixed;
          top: 20px;
          right: 20px;
          background: #4CAF50;
          color: white;
          padding: 16px 24px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
          z-index: 10000;
          animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .offerwall-success-content {
          font-size: 14px;
          line-height: 1.6;
        }
      `;

      const styleElement = document.createElement('style');
      styleElement.id = 'offerwall-sdk-styles';
      styleElement.textContent = styles;
      document.head.appendChild(styleElement);
    }
  };

  // Global export
  window.OfferwallSDK = OfferwallSDK;

})(window);
