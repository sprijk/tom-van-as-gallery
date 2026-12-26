// server/api/admin/logout.post.js
export default defineEventHandler((event) => {
  endAdminSession(event);
  return { success: true };
});
