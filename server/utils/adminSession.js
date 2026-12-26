// server/utils/adminSession.js
// The server decides who is signed in. A session is a sealed cookie that scripts in the browser cannot read.
import { createHash, timingSafeEqual } from 'node:crypto';

const COOKIE = 'beheer';
const HOURS = 12;
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: !import.meta.dev,
  sameSite: 'strict',
  path: '/',
};

const sha256 = (value) => createHash('sha256').update(value).digest();

// The key comes from the password, so a new password ends every session.
const sessionConfig = (password) => ({
  name: COOKIE,
  password: sha256(`admin-session:${password}`).toString('hex'),
  maxAge: HOURS * 60 * 60,
  sessionHeader: false,
  cookie: COOKIE_OPTIONS,
});

export function isAdminPassword(event, given) {
  const { adminPassword } = useRuntimeConfig(event);
  if (!adminPassword || typeof given !== 'string') return false;
  return timingSafeEqual(sha256(given), sha256(String(adminPassword)));
}

export async function startAdminSession(event) {
  const session = await useSession(event, sessionConfig(useRuntimeConfig(event).adminPassword));
  await session.update({ admin: true });
}

export function endAdminSession(event) {
  setCookie(event, COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 });
}

export async function isAdmin(event) {
  const { adminPassword } = useRuntimeConfig(event);
  // Without this check every visitor would get an empty session
  if (!adminPassword || !getCookie(event, COOKIE)) return false;
  const session = await useSession(event, sessionConfig(adminPassword));
  return session.data.admin === true;
}

// For every route that shows or changes what only the administrator may. The check is here and not in a middleware,
// so that it does not depend on how the address is written.
export const defineAdminHandler = (handler) =>
  defineEventHandler(async (event) => {
    if (!(await isAdmin(event))) {
      throw createError({ statusCode: 401, statusMessage: 'Not signed in' });
    }
    return handler(event);
  });
