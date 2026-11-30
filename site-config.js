// 사이트 전체 설정 — 광고 코드는 승인받은 뒤 여기만 채우면 모든 페이지에 들어갑니다.
// 비어 있는 항목은 광고 자리를 숨깁니다.
window.SITE_CONFIG = {
  fuelApiUrl: 'https://rider-tools-api.vercel.app/api/stations',

  // 유료 AI 꿈풀이 — tossClientKey에 토스페이먼츠 '클라이언트 키'(test_ck_… 또는 live_ck_…)를 넣으면 결제 버튼이 생김
  // 시크릿 키(…_sk_…)는 절대 여기 넣지 말고 Vercel 환경 변수 TOSS_SECRET_KEY에만 넣으세요.
  dream: { apiUrl: 'https://rider-tools-api.vercel.app/api/dream', tossClientKey: '' },
  siteName: '라이더 도구함',
  contactEmail: 'photopmh@naver.com',            // 개인정보처리방침·문의에 표시할 이메일

  // 쿠팡파트너스 다이나믹 배너 (파트너스 > 광고 만들기 > 다이나믹 배너에서 발급)
  coupang: { id: '1042011', trackingCode: 'AF2837675' },

  // 카카오 애드핏 광고단위 ID (예: DAN-xxxxxxxxxxxx) — 크기별로 따로 발급
  adfit: { banner: 'DAN-3EicAHJ4DmUz1G7A', box: 'DAN-xgmUGbkauX8oq4jN' },   // banner: 320x100, box: 300x250

  // 카카오 오픈채팅 주소(예: https://open.kakao.com/o/xxxx) — 넣으면 건의 박스에 참여 버튼이 생김
  chatUrl: '',

  // 구글 애드센스 (승인 후) — 게시자 ID(ca-pub-...)와 광고 단위 슬롯 번호
  adsense: { client: '', slot: '' }
};
