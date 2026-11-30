# ShotCraft

영화 같은 AI 영상을 위한 프롬프트 빌더(설치형 웹앱). GitHub Pages로 배포하고 PWABuilder로 Google Play용 앱 파일을 만듭니다.

- 앱: `index.html` · 매니페스트: `manifest.webmanifest` · 오프라인: `sw.js`
- Google 로그인 설정값: `firebase-config.js` (켜는 방법: [FIREBASE-SETUP.md](FIREBASE-SETUP.md))
- 개인정보처리방침: `privacy.html`

## 결제·광고 (1.1) — `shop-config.js`
- `SHOTCRAFT_SHOP.sale`: `true` 로 바꾸면 Pro 판매 시작(무료 사용자는 '유지' 잠금). Google 로그인(`firebase-config.js`)이 채워져 있어야 켜져요.
- 상품 ID: 평생 `shotcraft_pro_lifetime`(인앱 상품), 월 구독 `shotcraft_pro_monthly`(정기 결제). 가격은 Play Console 가격이 그대로 표시돼요.
- `SHOTCRAFT_ADS.client/slot`: AdSense 값을 넣으면 무료 사용자 화면 아래에 배너 1개. Pro는 광고 없음.
- 결제는 Play 스토어에서 받은 앱(PWABuilder에서 **Play Billing** 켜고 만든 AAB) 안에서만 열려요. PC·웹은 같은 Google 계정으로 로그인하면 Pro가 이어져요.

## 결제 확인 서버 — `functions/`, `firestore.rules`, `firebase.json`
- `verifyPurchase`: 앱이 보낸 Play 구매 토큰을 Google Play에 확인하고 승인(acknowledge, 3일 안에 안 하면 자동 환불)한 뒤 `entitlements/{uid}`에 저장. 한 구매는 한 Google 계정에만 연결.
- `refreshPro`: PC에서 월 구독이 끝난 것처럼 보이면 Google Play에 다시 물어봐 갱신 반영.
- `entitlements/{uid}`는 본인만 읽기, 쓰기는 서버만(`firestore.rules`). 사용자 작업은 `users/{uid}`.
- 배포: `firebase deploy --only functions,firestore:rules` (Blaze 요금제 필요). 서버 규칙 테스트: `cd functions && npm test`.
- 서버가 Google Play에 물어보려면: Google Cloud에서 **Google Play Android Developer API** 사용 설정 + Play Console › 사용자 및 권한에 함수 서비스 계정(`<프로젝트번호>-compute@developer.gserviceaccount.com`) 초대(재무 데이터 보기, 주문·구독 관리).

- `CONTACT_EMAIL`: 채우면 앱 아래에 '문의' 링크가 생겨요. 링크 미리보기 그림: `og-image.png`
