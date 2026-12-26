// server/api/inquiry.post.js
const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export default defineEventHandler(async (event) => {
  rateLimit(event, 'inquiry', 5, 10);
  const body = (await readBody(event)) || {};

  const inquiry = {
    name: text(body.name, 200),
    email: text(body.email, 200),
    phone: text(body.phone, 50),
    subject: text(body.subject, 200),
    message: text(body.message, 5000),
    paintings: (Array.isArray(body.paintings) ? body.paintings : [])
      .slice(0, 100)
      .map((p) => ({ title: text(p?.title, 200), category: text(p?.category, 200) })),
  };
  if (!inquiry.name || !inquiry.email || inquiry.paintings.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required fields' });
  }

  try {
    await appendToGoogleSheet(inquiry);
  } catch (error) {
    // The visitor has to know: nobody would see this inquiry
    console.error('Inquiry not stored in Google Sheets:', error.message);
    throw createError({ statusCode: 502, statusMessage: 'Inquiry could not be stored' });
  }
  console.log(`Inquiry stored, about ${inquiry.paintings.length} painting(s)`);
  return { success: true };
});
