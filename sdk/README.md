# Offerwall SDK

## 한 줄로 오퍼월을 당신의 웹사이트에 통합하세요!

Offerwall SDK를 사용하면 단 몇 줄의 코드로 당신의 웹사이트에 오퍼월을 추가할 수 있습니다.

## 빠른 시작

### 1. API 키 발급

먼저 [파트너 대시보드](http://localhost:5173/dashboard)에 가입하고 API 키를 발급받으세요.

### 2. SDK 임베드

```html
<!-- SDK 스크립트 로드 -->
<script src="https://your-domain.com/sdk/offerwall-sdk.js"></script>

<!-- 오퍼월 컨테이너 -->
<div id="offerwall-container"></div>

<!-- SDK 초기화 -->
<script>
  OfferwallSDK.init({
    apiKey: 'your-api-key',
    containerId: 'offerwall-container',
    userId: 'unique-user-id'
  });
</script>
```

### 3. 수익 받기!

사용자가 오퍼를 완료하면 자동으로 수익이 발생합니다.
- 개발자: 80%
- 플랫폼: 20%

## 설정 옵션

```javascript
OfferwallSDK.init({
  apiKey: 'your-api-key',           // 필수: 파트너 API 키
  containerId: 'offerwall-container', // 필수: 컨테이너 요소 ID
  userId: 'unique-user-id',         // 필수: 사용자 고유 식별자
  onOfferComplete: function(data) { // 선택: 오퍼 완료 콜백
    console.log('완료!', data);
  }
});
```

## 콜백 데이터

`onOfferComplete` 콜백은 다음 데이터를 받습니다:

```javascript
{
  message: "오퍼가 완료되었습니다.",
  offer_id: 123,
  reward_points: 100,
  partner_revenue: 80,    // 당신의 수익
  platform_revenue: 20    // 플랫폼 수익
}
```

## 예제

`example.html` 파일을 참고하세요.

## 지원

문제가 있나요? [이슈를 제출](https://github.com/your-repo/issues)하거나 support@your-domain.com으로 연락하세요.

## 라이선스

MIT
