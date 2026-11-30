// ShotCraft 결제·광고 설정 (팀장님이 직접 바꾸는 곳)
// ── 결제 ──
// sale 을 true 로 바꾸면 Pro 판매가 시작되고, 무료 사용자는 '유지' 기능이 잠겨요.
// Google 로그인(firebase-config.js)과 결제 서버(functions)가 먼저 준비돼 있어야 켜져요.
// 상품 ID는 Play Console 에 만든 이름과 글자 하나까지 똑같아야 해요.
window.SHOTCRAFT_SHOP = {
  sale: false,
  lifetime: "shotcraft_pro_lifetime",   // 한 번 사면 평생 Pro (인앱 상품)
  monthly: "shotcraft_pro_monthly"      // 매달 결제 (정기 결제 상품)
};
// ── 광고 (Google AdSense) ──
// AdSense 승인 후 받은 두 값을 넣으면 무료 사용자 화면 아래에 광고 1개가 나와요. Pro는 광고 없음.
// client 예: "ca-pub-1234567890123456" · slot 예: "1234567890"
window.SHOTCRAFT_ADS = {
  client: null,
  slot: null
};
