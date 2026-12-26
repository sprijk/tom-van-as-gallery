// server/api/admin/login.post.js
export default defineEventHandler(async (event) => {
  rateLimit(event, 'login', 10, 15);
  const body = await readBody(event);
  if (!isAdminPassword(event, body?.password)) return { success: false };
  await startAdminSession(event);
  return { success: true };
});
