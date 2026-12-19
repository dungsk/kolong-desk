// Settings. The client id is public by design (Google OAuth web client, no secret).
export const CLIENT_ID = '181624984633-ljorra3q0duqk2j3elm2jnh64ve88ql0.apps.googleusercontent.com';
export const SCOPE = 'https://www.googleapis.com/auth/drive.file'; // only files Korong apps created
export const DB = 'kolong-desk';      // IndexedDB on this device
export const FOLDER = '코롱이 책상';    // Drive folder

// study: {title, url, vid, added, order, state, line, doneAt, due, known} by link key, one file.
// memo: {text, date, pin, at} by id, one file per month.
export const COLLECTIONS = [
  { name: 'study', re: /^study$/, fileOf: () => 'study' },
  { name: 'memo', re: /^memo-\d{4}-\d{2}$/, fileOf: (k, v) => 'memo-' + (v.date || '2026-01').slice(0, 7) },
];

const SPRITES = ['main', 'main-hearts', 'default', 'love', 'tired', 'front', 'lying', 'curious', 'surprised'];
export const SP = Object.fromEntries(SPRITES.map(n => [n, `sprites/${n}.webp`]));
