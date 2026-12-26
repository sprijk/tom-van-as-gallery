// server/utils/googleSheetsHelper.js
import { createSign } from 'node:crypto';

const base64url = (value) => Buffer.from(value).toString('base64url');

// Signs in as the service account: https://developers.google.com/identity/protocols/oauth2/service-account
async function getAccessToken(email, privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: email,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 300,
  };
  const unsigned = [{ alg: 'RS256', typ: 'JWT' }, claims]
    .map((part) => base64url(JSON.stringify(part)))
    .join('.');
  const signature = createSign('RSA-SHA256')
    .update(unsigned)
    .sign(privateKey.replace(/\\n/g, '\n'), 'base64url');

  const { access_token } = await $fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
    timeout: 10000,
  });
  return access_token;
}

// Adds an inquiry as a row to the Google Sheet. Throws when that fails.
export async function appendToGoogleSheet(data) {
  const { googleServiceAccountEmail, googlePrivateKey, googleSheetId } = useRuntimeConfig();
  if (!googleServiceAccountEmail || !googlePrivateKey || !googleSheetId) {
    throw new Error('Google Sheets is not configured');
  }

  const token = await getAccessToken(googleServiceAccountEmail, googlePrivateKey);
  const range = encodeURIComponent('Inquiries!A:H');
  const row = [
    new Date().toISOString(),
    data.name,
    data.email,
    data.phone,
    data.subject,
    data.message,
    data.paintings.length,
    data.paintings.map((p) => `${p.title} (${p.category || 'Geen categorie'})`).join(', '),
  ];
  await $fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${googleSheetId}/values/${range}:append`,
    {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
      // RAW: what a visitor types stays text, and never becomes a formula
      query: { valueInputOption: 'RAW' },
      body: { values: [row] },
      timeout: 10000,
      // A second try could store the inquiry twice
      retry: 0,
    }
  );
}
