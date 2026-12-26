// server/api/admin/toggle-published.post.js
export default defineAdminHandler(async (event) => {
  const { imageId, published } = (await readBody(event)) || {};
  if (typeof imageId !== 'string' || typeof published !== 'boolean') {
    throw createError({ statusCode: 400, statusMessage: 'imageId and published are required' });
  }

  const db = await getDatabase();
  if (!(await db.updatePublishedStatus(imageId, published))) {
    throw createError({ statusCode: 404, statusMessage: 'Image not found' });
  }
  return { success: true };
});
