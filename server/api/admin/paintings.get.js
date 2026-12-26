// server/api/admin/paintings.get.js
// All paintings, also the ones that are not published
export default defineAdminHandler(async () => {
  const db = await getDatabase();
  return db.getAllPaintings(true);
});
