// The weekly paper's sentences. Pure: facts in (core.js weekNews), stories out, the biggest first. Counts only, never what I wrote.
const won = n => n.toLocaleString('ko-KR') + '원';
// each: how newsworthy (0: not printed), the headline, the body, the caption, and which Korong is in the photo
const DESK = [
  f => [f.min && 30 + f.min / 3, f.dolls >= 100 ? `인형 눈 ${f.dolls}개 붙인 코롱이 "이제 눈 감아도 눈이 보여"` : `${f.min}분 집중, 코롱이 손가락도 아직 멀쩡`, `이번 주 집중한 시간은 모두 ${f.min}분. 그동안 코롱이는 옆에서 인형 눈을 붙였다. 사람은 앉아만 있었는데 왜 자기가 일했냐는 질문에 본지 기자는 답하지 못했다.`, '작업을 마치고 벽을 보는 코롱이', 'tired'],
  f => [f.study && 34 + f.study * 4, f.study > 1 ? `한 줄이 모여 ${f.study}줄, 동네가 술렁` : '공부 한 줄 발견, 동네가 술렁', `공부함에서 새로 적힌 줄이 ${f.study}개 나왔다. ${f.review ? `까먹을 뻔한 것도 ${f.review}번 다시 봤다. ` : ''}옆집 강아지는 "저 집 불이 늦게까지 켜져 있더라"고 말했다.`, '한 줄을 세 번 읽는 코롱이', 'curious'],
  f => [f.diary && 24 + f.diary * 6, f.diary >= 5 ? `일기 ${f.diary}일치, 연필이 먼저 지쳤다` : `일기장에 ${f.diary}일이 남았다`, `이번 주 일기는 ${f.diary}일치. 무슨 내용인지 본지가 물었으나 코롱이는 입을 다물었다. 간식을 줘도 다물었다.`, '끝까지 말하지 않은 코롱이', 'main'],
  f => [f.freed && 60 + f.freed * 5, `미루던 일 ${f.freed}건 석방, 눈물의 재회`, `코롱 재판소에 갇혀 있던 할 일 ${f.freed}건이 죗값을 다 치르고 풀려났다. 판사 코롱은 "다시는 보지 말자"며 손을 흔들었다.`, '석방 소식에 놀란 판사', 'surprised'],
  f => [f.wanted && 26 + f.wanted * 4, `수배 중인 할 일 ${f.wanted}건, 제보 기다려`, `재판까지 받고 도망친 할 일이 ${f.wanted}건 있다. 멀리 가지 못했을 것으로 보인다. 보통 책상 위나 침대 밑에서 발견된다.`, '현장을 살피는 코롱이', 'surprised'],
  f => [f.three && 28 + f.three * 5, `달력 ${f.three}장 뜯겨, 벽은 "시원하다"`, `작심삼일 클럽에서 이번 주에만 달력 ${f.three}장이 뜯겼다. 코롱이는 사흘만 하면 된다는 말에 가입했다가 또 사흘이 시작된 것을 알고 말을 잃었다.`, '또 사흘이라는 말을 들은 직후', 'surprised'],
  f => [f.jobs && 22 + f.jobs * 4, `오락실 알바 ${f.jobs}건 완수, 사장님은 어디에`, `오늘의 알바 전단지를 ${f.jobs}장 뜯어 갔다. 월급은 명품관으로 곧장 들어갔다고 한다.`, '면접 때 찍은 사진', 'main'],
  f => [f.won && 12 + f.won / 60, `게임으로 ${won(f.won)} 벌어, 본인은 "일이었다"`, `이번 주 오락실에서 번 월급이 ${won(f.won)}에 이른다. 놀았냐는 질문에는 "근무였다"고 잘라 말했다.`, '근무 중이던 코롱이', 'love'],
  f => [f.walk && 20 + f.walk * 3, `산책길에 발자국 ${f.walk}개`, `습관을 하나 할 때마다 코롱이가 한 걸음 걸었다. 모두 ${f.walk}걸음. 돌아오는 길은 안아 달라고 했다.`, '돌아오는 길, 이미 누웠다', 'lying'],
  f => [f.med && 20 + f.med * 4, `아무것도 안 하기 ${f.med}번 성공`, `숨만 쉬는 데 ${f.med}번 성공했다. 코롱이는 매번 먼저 잠들었다.`, '숨 쉬다 잠든 코롱이', 'lying'],
];
const QUIET = { score: 0, head: '이번 주, 아무 일도 없었다', body: '본지 기자가 하루 종일 지켜봤으나 적을 일이 없었다. 코롱이는 잘 먹고 잘 잤다. 일이 생기면 바로 호외를 낸다.', cap: '평화로운 현장', img: 'lying' };
export function stories(f) {
  const out = DESK.map(d => d(f)).filter(s => s[0]).map(([score, head, body, cap, img]) => ({ score, head, body, cap, img })).sort((a, b) => b.score - a.score);
  return out.length ? out : [QUIET];
}
// small ads: the things I have not done this week
const ADS = [
  [f => !f.min, { head: '사람 구함', body: '옆에 앉아만 있어 줄 분. 인형 눈은 강아지가 붙임', url: 'focus.html', act: '집중하러 가기' }],
  [f => !f.three, { head: '회원 모집', body: '사흘 넘게 못 하는 분만 받습니다. 작심삼일 클럽', url: 'three.html', act: '가입하기' }],
  [f => !f.trials, { head: '자수 기간', body: '미룬 일 있으면 지금 오세요. 징역 10분부터', url: 'court.html', act: '재판소 가기' }],
  [f => !f.diary, { head: '빈 일기장 팝니다', body: '한 번도 안 쓴 새것. 펼친 흔적 없음', url: '../kolong-diary/', act: '한 줄 쓰기' }],
  [f => !f.jobs, { head: '알바 급구', body: '지하철 미는 일. 손가락만 있으면 됨', url: '../kolong-arcade/', act: '전단지 보기' }],
  [f => !f.study, { head: '1분만 빌려주세요', body: '돈 이야기 하나 읽는 데 1분. 문제는 하나', url: '../kolong-money/', act: '읽으러 가기' }],
  [f => !f.med, { head: '불 구경하실 분', body: '모닥불 앞자리 있음. 말 안 걸어요', url: '../kolong-meditation/meong.html', act: '멍하러 가기' }],
  [() => true, { head: '지갑 봐 드립니다', body: '질문 아홉 개. 복채는 안 받아요', url: '../kolong-money/type.html', act: '지갑 관상 보기' }],
  [() => true, { head: '개업 인사', body: '코롱 미용실. 환불은 안 되고 모자는 드려요', url: '../kolong-arcade/#hair', act: '머리 맡기기' }],
];
export const ads = f => ADS.filter(([when]) => when(f)).map(a => a[1]).slice(0, 4);
export const sky = days => days >= 6 ? '해가 쨍쨍' : days >= 4 ? '맑음' : days >= 2 ? '구름 조금' : days ? '안개, 곧 갬' : '이불 속';
