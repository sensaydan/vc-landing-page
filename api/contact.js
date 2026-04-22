export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const { name, email, message } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: 'Missing required fields' });
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email));
    if (!emailValid) {
      return res.status(400).json({ ok: false, error: 'Invalid email address' });
    }

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || 'dan@sensay.io';
    const fromEmail = process.env.CONTACT_FROM_EMAIL || 'VC Landing <onboarding@resend.dev>';

    if (!resendKey) {
      return res.status(500).json({
        ok: false,
        error: 'Missing RESEND_API_KEY. Add it in Vercel project settings before using the form.'
      });
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `New investor site inquiry from ${name}`,
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          '',
          'Message:',
          message
        ].join('\n'),
        html: `
          <div style="font-family: Inter, Arial, sans-serif; line-height: 1.6; color: #0f172a;">
            <h2>New investor site inquiry</h2>
            <p><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p><strong>Message:</strong></p>
            <p>${escapeHtml(message).replace(/\n/g, '<br />')}</p>
          </div>
        `
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(502).json({ ok: false, error: `Email provider error: ${errorText}` });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message || 'Unknown server error' });
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
