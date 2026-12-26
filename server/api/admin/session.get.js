// server/api/admin/session.get.js
export default defineEventHandler(async (event) => ({ signedIn: await isAdmin(event) }));
