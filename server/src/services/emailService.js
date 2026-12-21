import nodemailer from 'nodemailer';

let testTransporter = null;

export function setEmailTransporterForTest(transporter) {
  testTransporter = transporter;
}

export function resetEmailTransporter() {
  testTransporter = null;
}

export function isSmtpConfigured() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const host = process.env.SMTP_HOST?.trim();
  const service = process.env.SMTP_SERVICE?.trim();

  return Boolean((user && pass) || (host && pass) || (service && user && pass));
}

function parseFromHeader(rawFrom) {
  const trimmed = String(rawFrom || '').trim();
  const match = trimmed.match(/^(.*)<([^>]+)>$/);
  if (match) {
    return {
      name: match[1].trim().replace(/^"|"$/g, '') || 'NEWS.MEDIA',
      email: match[2].trim(),
    };
  }
  return { name: 'NEWS.MEDIA', email: trimmed };
}

function createSmtpTransport() {
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : port === 465;

  const transportConfig = {
    family: 4,
    auth: {
      user: process.env.SMTP_USER?.trim(),
      pass: process.env.SMTP_PASS?.trim(),
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  };

  if (process.env.SMTP_SERVICE?.trim()) {
    transportConfig.service = process.env.SMTP_SERVICE.trim();
  } else {
    transportConfig.host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    transportConfig.port = port;
    transportConfig.secure = secure;
  }

  return nodemailer.createTransport(transportConfig);
}

async function sendViaWebhook({ to, name, subject, html, text }) {
  const response = await fetch(process.env.MAIL_WEBHOOK_URL.trim(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to, name: name || 'Reader', subject, html, text }),
  });

  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(`Mail webhook error (${response.status}): ${bodyText}`);
  }

  return { mode: 'webhook-https', messageId: 'sent' };
}

async function sendViaBrevo({ fromAddress, to, name, subject, html, text }) {
  const sender = parseFromHeader(fromAddress);
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': process.env.BREVO_API_KEY.trim(),
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to, name: name || to }],
      subject,
      htmlContent: html,
      textContent: text,
    }),
  });

  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(`Brevo API error (${response.status}): ${bodyText}`);
  }

  const data = await response.json().catch(() => ({}));
  return { mode: 'brevo-https', messageId: data.messageId || 'sent' };
}

async function sendViaResend({ fromAddress, to, subject, html, text }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [to],
      subject,
      html,
      text,
    }),
  });

  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(`Resend API error (${response.status}): ${bodyText}`);
  }

  const data = await response.json().catch(() => ({}));
  return { mode: 'resend-https', messageId: data.id || 'sent' };
}

function buildPasswordResetEmail({ name, resetUrl, expiresInMinutes }) {
  const recipientName = name || 'Reader';
  const subject = 'Reset your NEWS.MEDIA password';
  const text = [
    `Hello ${recipientName},`,
    '',
    'We received a request to reset your NEWS.MEDIA account password.',
    `Use the link below within ${expiresInMinutes} minutes to set a new password:`,
    resetUrl,
    '',
    'If you did not request this change, you can safely ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; background:#F5F7FA; padding:32px 16px; color:#202B38;">
      <div style="max-width:560px; margin:0 auto; background:#FFFFFF; border:1px solid #E1E6ED; border-radius:12px; overflow:hidden;">
        <div style="background:#06142F; padding:20px 28px; color:#FFFFFF; font-size:18px; font-weight:700; letter-spacing:0.4px;">
          NEWS.MEDIA
        </div>
        <div style="padding:28px;">
          <h2 style="margin:0 0 12px; color:#142B4A; font-size:22px;">Password Reset Request</h2>
          <p style="margin:0 0 16px; line-height:1.6; font-size:14px; color:#475569;">
            Hello ${recipientName}, we received a request to reset the password for your NEWS.MEDIA account.
          </p>
          <p style="margin:0 0 24px; line-height:1.6; font-size:14px; color:#475569;">
            Click the button below within <strong>${expiresInMinutes} minutes</strong> to choose a new password:
          </p>
          <p style="margin:0 0 24px;">
            <a href="${resetUrl}" style="display:inline-block; background:#142B4A; color:#FFFFFF; text-decoration:none; padding:12px 24px; border-radius:8px; font-weight:600; font-size:14px;">
              Reset Password
            </a>
          </p>
          <p style="margin:0 0 8px; font-size:12px; color:#667085;">
            Or copy and paste this link into your browser:
          </p>
          <p style="margin:0 0 20px; font-size:12px; word-break:break-all; color:#2864A0;">
            ${resetUrl}
          </p>
          <hr style="border:none; border-top:1px solid #E1E6ED; margin:20px 0;" />
          <p style="margin:0; font-size:12px; color:#94A3B8;">
            If you did not request a password reset, no action is needed and your password will remain unchanged.
          </p>
        </div>
      </div>
    </div>
  `;

  return { subject, text, html };
}

export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
  expiresInMinutes = 15,
}) {
  const fromAddress =
    process.env.SMTP_FROM?.trim() ||
    (process.env.SMTP_USER?.trim()
      ? `NEWS.MEDIA <${process.env.SMTP_USER.trim()}>`
      : 'NEWS.MEDIA <no-reply@newsmedia.local>');

  const { subject, text, html } = buildPasswordResetEmail({
    name,
    resetUrl,
    expiresInMinutes,
  });

  if (testTransporter) {
    const info = await testTransporter.sendMail({
      from: fromAddress,
      to,
      subject,
      text,
      html,
    });
    return { mode: 'test', messageId: info?.messageId || 'test-message' };
  }

  if (process.env.MAIL_WEBHOOK_URL?.trim()) {
    return sendViaWebhook({ to, name, subject, html, text });
  }

  if (process.env.BREVO_API_KEY?.trim()) {
    return sendViaBrevo({ fromAddress, to, name, subject, html, text });
  }

  if (process.env.RESEND_API_KEY?.trim()) {
    return sendViaResend({ fromAddress, to, subject, html, text });
  }

  if (!isSmtpConfigured()) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Email service is not configured on the server.');
    }

    console.info(`[DEV EMAIL FALLBACK] Password reset link for ${to}: ${resetUrl}`);
    return { mode: 'dev-fallback', devResetUrl: resetUrl };
  }

  const transporter = createSmtpTransport();
  const info = await transporter.sendMail({
    from: fromAddress,
    to,
    subject,
    text,
    html,
  });

  return { mode: 'smtp', messageId: info?.messageId || 'sent' };
}
