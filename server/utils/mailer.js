import nodemailer from 'nodemailer';

let transporter;

// Local (Mac) par Gmail SMTP se, agar RESEND_API_KEY na ho.
function getTransporter() {
  if (transporter !== undefined) return transporter;
  const { EMAIL_USER, EMAIL_PASS, SMTP_HOST, SMTP_PORT } = process.env;
  if (!EMAIL_USER || !EMAIL_PASS) {
    transporter = null;
    return null;
  }
  transporter = nodemailer.createTransport(
    SMTP_HOST
      ? { host: SMTP_HOST, port: Number(SMTP_PORT) || 587, auth: { user: EMAIL_USER, pass: EMAIL_PASS } }
      : { service: 'gmail', auth: { user: EMAIL_USER, pass: EMAIL_PASS } }
  );
  return transporter;
}

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Resend HTTP API: port 443 par chalti hai, Render free par bhi kaam karti hai.
async function sendViaResend({ to, subject, html }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || 'Gupta Elite Events <onboarding@resend.dev>',
      to: [to],
      subject,
      html,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

// Email bhejna fail ho jaye to bhi website ka kaam nahi rukta.
export async function notifyAdmin(subject, lines) {
  const useResend = Boolean(process.env.RESEND_API_KEY);
  const t = useResend ? null : getTransporter();
  const to = process.env.NOTIFY_EMAIL || process.env.EMAIL_USER;
  if (!to || (!useResend && !t)) {
    console.log('[mail] skipped (RESEND_API_KEY ya EMAIL_USER / EMAIL_PASS set nahi):', subject);
    return;
  }
  const rows = lines.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#777">${esc(k)}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join('');
  const html = `<div style="font-family:Arial,sans-serif"><h2 style="margin:0 0 12px">${esc(subject)}</h2><table>${rows}</table></div>`;
  try {
    if (useResend) {
      await sendViaResend({ to, subject, html });
    } else {
      await t.sendMail({
        from: `"Gupta Elite Events Website" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
      });
    }
    console.log('[mail] sent:', subject);
  } catch (err) {
    console.error('[mail] failed:', err.message);
  }
}
