// One box for everything: text becomes a memo, links go to the study list.
// Same file in the meadow (kolong-game) and the desk (kolong-desk); tests/inbox.test.mjs checks they match.
// The meadow only leaves notes here (localStorage, same origin); the desk collects them when it opens.
const KEY = 'kolong-inbox';

/* ---------- reading what was typed (pure) ---------- */
const URLS = /https?:\/\/[^\s<>"']+|(?:www\.|m\.)?youtu(?:be\.com|\.be)\/[^\s<>"']+/gi;
const JUNK = /^(utm_|fbclid$|gclid$|igsh$|si$|feature$|pp$)/;
const VID = /^[\w-]{11}$/;

export function youtubeId(u) {
  const host = u.hostname.replace(/^(www|m|music)\./, ''), path = u.pathname.split('/').filter(Boolean);
  const id = host === 'youtu.be' ? path[0]
    : host !== 'youtube.com' ? null
    : path[0] === 'watch' ? u.searchParams.get('v')
    : ['shorts', 'live', 'embed'].includes(path[0]) ? path[1] : null;
  return id && VID.test(id) ? id : null;
}
// the same video or page always gets the same key, however the link was copied
export function readLink(raw) {
  let s = raw.replace(/[.,!?~·…]+$/, '');
  if (s.endsWith(')') && !s.includes('(')) s = s.slice(0, -1);
  let u; try { u = new URL(/^https?:/i.test(s) ? s : 'https://' + s); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) return null;
  const vid = youtubeId(u);
  if (vid) return { key: 'yt:' + vid, vid, url: 'https://www.youtube.com/watch?v=' + vid };
  for (const k of [...u.searchParams.keys()]) if (JUNK.test(k)) u.searchParams.delete(k);
  return { key: 'web:' + u.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), vid: '', url: u.href };
}
// {kind:'memo', text} or {kind:'links', links:[{key, vid, url, title}]}; null when empty.
// A long text that happens to contain a link is a memo, so nothing the user wrote is thrown away.
export function readInput(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  const found = (text.match(URLS) || []).map(readLink).filter(Boolean);
  const links = [...new Map(found.map(l => [l.key, l])).values()];
  const rest = text.replace(URLS, ' ').replace(/\s+/g, ' ').trim();
  if (!links.length || rest.length > 120 || (links.length > 1 && rest)) return { kind: 'memo', text };
  return { kind: 'links', links: links.map(l => ({ ...l, title: links.length === 1 ? rest : '' })) };
}

/* ---------- the notes waiting for the desk ---------- */
const read = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
export const peek = () => read().filter(r => r && typeof r.id === 'string' && typeof r.text === 'string');
// returns false when the browser refused to save, so the screen can keep the text
export function drop(text) {
  const now = Date.now(), id = now.toString(36) + Math.random().toString(36).slice(2, 7);
  try { localStorage.setItem(KEY, JSON.stringify([...read(), { id, text, at: now }])); return true; } catch (e) { return false; }
}
export function clear(ids) {
  try { localStorage.setItem(KEY, JSON.stringify(read().filter(r => !ids.includes(r.id)))); } catch (e) {}
}
// Enter sends, Shift+Enter makes a new line, and Enter that only finishes a Korean syllable does neither
export const isSend = e => e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229;
