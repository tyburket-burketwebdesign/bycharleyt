/**
 * POST /api/contact
 *
 * Takes the form submission from the site and emails it via Resend.
 * No npm dependencies: it uses the fetch built into the Vercel Node runtime.
 *
 * Environment variables (set these in Vercel → Settings → Environment Variables):
 *   RESEND_API_KEY   required   from resend.com/api-keys
 *   CONTACT_TO       optional   where the email lands (default: bycharleyt@gmail.com)
 *   CONTACT_FROM     optional   verified sender (default: Resend's shared test sender)
 */

const TO = process.env.CONTACT_TO || 'bycharleyt@gmail.com';
const FROM = process.env.CONTACT_FROM || 'Charley Site <onboarding@resend.dev>';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value, max) {
  return String(value == null ? '' : value).trim().slice(0, max);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let data = req.body;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      return res.status(400).json({ ok: false, error: 'Bad request body' });
    }
  }
  if (!data || typeof data !== 'object') {
    return res.status(400).json({ ok: false, error: 'Bad request body' });
  }

  // Honeypot: real people never fill this in, bots usually do.
  if (clean(data.company_website, 200)) {
    return res.status(200).json({ ok: true });
  }

  const name = clean(data.name, 120);
  const brand = clean(data.brand, 160);
  const email = clean(data.email, 200);
  const link = clean(data.link, 300);
  const collab = clean(data.collab, 120) || 'Not specified';
  const message = clean(data.message, 5000);

  if (!name || !brand || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Missing required fields' });
  }
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ ok: false, error: 'Invalid email address' });
  }

  if (!process.env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not set');
    return res.status(500).json({ ok: false, error: 'Email is not configured' });
  }

  const rows = [
    ['Name', name],
    ['Brand', brand],
    ['Email', email],
    ['Link', link || '—'],
    ['Wants', collab]
  ];

  const text =
    rows.map(([k, v]) => `${k}: ${v}`).join('\n') +
    `\n\nWhat they're launching:\n${message}\n`;

  const html = `
    <div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;color:#3A2622">
      <p style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#9E5A52;margin:0 0 14px">
        New collab enquiry
      </p>
      <h2 style="margin:0 0 20px;font-size:21px">${escapeHtml(brand)}</h2>
      <table style="border-collapse:collapse;width:100%;font-size:15px">
        ${rows
          .map(
            ([k, v]) => `<tr>
              <td style="padding:7px 14px 7px 0;color:#7C615A;white-space:nowrap;vertical-align:top">${k}</td>
              <td style="padding:7px 0">${escapeHtml(v)}</td>
            </tr>`
          )
          .join('')}
      </table>
      <p style="margin:24px 0 8px;color:#7C615A;font-size:13px">What they're launching</p>
      <div style="background:#F9F2EC;border-radius:10px;padding:16px;white-space:pre-wrap;font-size:15px;line-height:1.55">${escapeHtml(
        message
      )}</div>
      <p style="margin:24px 0 0;font-size:13px;color:#7C615A">Reply straight to this email to answer ${escapeHtml(
        name
      )}.</p>
    </div>`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email,
        subject: `Collab enquiry: ${brand}`,
        text,
        html
      })
    });

    if (!r.ok) {
      const detail = await r.text();
      console.error('Resend error', r.status, detail);
      return res.status(502).json({ ok: false, error: 'Email provider rejected the message' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Send failed', err);
    return res.status(500).json({ ok: false, error: 'Send failed' });
  }
}
