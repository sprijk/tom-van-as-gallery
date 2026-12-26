// server/api/admin/update-label.post.js
export default defineAdminHandler(async (event) => {
  const { imageId, labelNumber } = (await readBody(event)) || {};
  const label = String(labelNumber ?? '').trim();
  if (typeof imageId !== 'string' || !label || label.length > 50) {
    throw createError({ statusCode: 400, statusMessage: 'imageId and labelNumber are required' });
  }

  const db = await getDatabase();
  if (!(await db.updateLabelNumber(imageId, label))) {
    throw createError({ statusCode: 404, statusMessage: 'Image not found' });
  }
  return { success: true };
});
