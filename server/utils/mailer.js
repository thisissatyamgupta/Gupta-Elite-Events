import nodemailer from 'nodemailer';

let transporter;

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

// Email bhejna fail ho jaye to bhi website ka kaam nahi rukta.
export async function notifyAdmin(subject, lines) {
  const t = getTransporter();
  const to = process.env.NOTIFY_EMAIL || process.env.EMAIL_USER;
  if (!t || !to) {
    console.log('[mail] skipped (EMAIL_USER / EMAIL_PASS not set):', subject);
    return;
  }
  const rows = lines.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#777">${esc(k)}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join('');
  try {
    await t.sendMail({
      from: `"Gupta Elite Events Website" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html: `<div style="font-family:Arial,sans-serif"><h2 style="margin:0 0 12px">${esc(subject)}</h2><table>${rows}</table></div>`,
    });
    console.log('[mail] sent:', subject);
  } catch (err) {
    console.error('[mail] failed:', err.message);
  }
}
