// server/api/paintings/index.js
export default defineEventHandler(async () => {
  const db = await getDatabase();
  return db.getAllPaintings();
});
