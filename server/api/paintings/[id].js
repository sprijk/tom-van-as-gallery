// server/api/paintings/[id].js
export default defineEventHandler(async (event) => {
  const db = await getDatabase();
  const painting = await db.getPaintingById(getRouterParam(event, 'id'));
  if (!painting) throw createError({ statusCode: 404, statusMessage: 'Painting not found' });
  return painting;
});
