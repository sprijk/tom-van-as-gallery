// server/api/admin/verify-label.post.js
// Checks that the label is the one in the database; that a label was verified is not stored
export default defineAdminHandler(async (event) => {
  const { imageId, labelNumber } = (await readBody(event)) || {};
  if (typeof imageId !== 'string' || !labelNumber) {
    throw createError({ statusCode: 400, statusMessage: 'imageId and labelNumber are required' });
  }

  const db = await getDatabase();
  const painting = await db.getPaintingById(imageId, true);
  if (!painting) throw createError({ statusCode: 404, statusMessage: 'Image not found' });
  if (painting.labelNumber !== labelNumber) {
    throw createError({ statusCode: 400, statusMessage: 'Label number mismatch' });
  }
  return { success: true };
});
