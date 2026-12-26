// server/utils/rateLimit.js
// Counts requests per visitor, in memory: there is one server.
const seen = new Map();

export function rateLimit(event, name, max, minutes) {
  const now = Date.now();
  const since = now - minutes * 60 * 1000;
  const ip = getHeader(event, 'cf-connecting-ip') || getRequestIP(event) || 'unknown';
  const key = `${name} ${ip}`;
  const times = (seen.get(key) || []).filter((time) => time > since);
  if (times.length >= max) {
    throw createError({ statusCode: 429, statusMessage: 'Too many requests' });
  }
  seen.set(key, [...times, now]);
  if (seen.size > 10000) seen.delete(seen.keys().next().value);
}
