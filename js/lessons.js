// Money lessons in order: a game, then the 1-minute article (kolong-money/<id>.html) whose question comes back here.
// tests/core.test.mjs checks that titles and games match the articles.
const g = (game, name, ...posts) => posts.map(([id, title]) => ({ id, title, game, name }));
export const LESSONS = [
  ...g('stock', '어깨 걸어~', ['half', '반토막이 나면 얼마나 올라야 본전일까']),
  ...g('pay', '월급 지키기', ['leak', '줄줄 계산기']),
  ...g('house', '코롱이 임장', ['papers', '계약서에서 네 줄만 보자']),
  ...g('can', '깡통 감별사', ['can', '깡통 계산기']),
  ...g('race', '투자법 달리기', ['flat', '지수는 제자리인데 2배 상품은 왜 잃었을까']),
  ...g('house', '코롱이 임장', ['movein', '전입신고는 왜 이사한 날 바로 할까']),
  ...g('race', '투자법 달리기', ['race', '투자법 여섯 개를 2,131번 경주시켰다']),
  ...g('stock', '어깨 걸어~', ['tendays', '12년 중에 딱 열흘을 쉬었더니']),
  ...g('house', '코롱이 임장', ['twoyears', '1년 계약서를 써도 2년 살 수 있다']),
  ...g('stock', '어깨 걸어~', ['chart', '차트 점쟁이']),
  ...g('sneak', '몰래 딴짓하기', ['quit', '사표 계산기']),
  ...g('race', '투자법 달리기', ['split', '한 번에 살까, 나눠서 살까']),
  ...g('fat', '뚱뚱 코롱이', ['jar', '적금 계산기']),
  ...g('claw', '인형 뽑기', ['lotto', '로또 계산기']),
  ...g('tower', '코롱이 탑 쌓기', ['apt', '청약 가점 계산기']),
  ...g('race', '투자법 달리기', ['grow', '첫 10년은 원래 심심하다']),
  ...g('house', '코롱이 임장', ['rent', '전세랑 월세, 뭐가 싼지 한 달 값으로 재 보자']),
  ...g('stock', '어깨 걸어~', ['double', '72를 이자로 나누면']),
  ...g('race', '투자법 달리기', ['fee', '한 해 1%가 30년이면 26%']),
  ...g('run', '명품 오픈런', ['cash', '통장에 그대로 둔 100만 원']),
];
// Course chapters that have an arcade game of their own: chapter id -> [game, its name, what it trains]
export const PLAYS = {
  base: ['pipe', '어디가 막혔지', '화면에서 누른 게 서버를 지나 창고까지 가는 길을 이어요'],
  problem: ['sniff', '돈 냄새 탐지기', '칭찬만 하는 사람과 이미 돈 쓰는 불편을 가려내요'],
  learn: ['plate', '까먹기 전에', '거의 까먹었을 때 다시 봐야 오래 남는다는 걸 접시로 해 봐요'],
  spec: ['boat', '욕심은 바다로', '꼭 필요한 기능 둘만 싣고 출시해요. 나머지는 바다로'],
  ai: ['order', '시킨 대로 했는데요', '애매하게 시키면 코롱이가 말 그대로 해 버려요'],
  verify: ['save', '저장 안 했는데', '잘될 때 저장해 두지 않으면 어떻게 되는지 겪어 봐요'],
  safe: ['stamp', '묻지 마 결재', 'AI가 들고 온 명령을 읽고 승인할지 정해요'],
  sell: ['stone', '돌멩이 장사', '손님이 하는 말을 듣고 얼마까지 낼지 짐작해요'],
  run: ['bug', '버그 아니고 기능입니다', '내놓은 뒤에 무엇이 고장이고 무엇이 기능인지 가려요'],
};
