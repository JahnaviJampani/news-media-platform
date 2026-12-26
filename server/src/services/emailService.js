import nodemailer from 'nodemailer';

// Stores a custom email transporter for testing purposes.
let testTransporter = null;

// Sets a custom transporter so email functionality can be tested without
// connecting to a real email service.
export function setEmailTransporterForTest(transporter) {
  testTransporter = transporter;
}

// Clears the custom test transporter and restores normal email handling.
export function resetEmailTransporter() {
  testTransporter = null;
}

// Checks whether the required SMTP environment variables are configured.
export function isSmtpConfigured() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const host = process.env.SMTP_HOST?.trim();
  const service = process.env.SMTP_SERVICE?.trim();

  return Boolean((user && pass) || (host && pass) || (service && user && pass));
}

// Parses an email sender value into separate name and email properties.
// Supports formats such as NEWS.MEDIA <email@example.com>.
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

// Creates a Nodemailer SMTP transporter using environment configuration.
// Supports custom SMTP settings and predefined email services.
function createSmtpTransport() {
  const port = Number(process.env.SMTP_PORT) || 587;

  // Determines whether the connection should use secure TLS.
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

  // Use a predefined Nodemailer service when configured;
  // otherwise, connect using the specified SMTP host and port.
  if (process.env.SMTP_SERVICE?.trim()) {
    transportConfig.service = process.env.SMTP_SERVICE.trim();
  } else {
    transportConfig.host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    transportConfig.port = port;
    transportConfig.secure = secure;
  }

  return nodemailer.createTransport(transportConfig);
}

// Sends an email through a configured custom HTTPS webhook.
async function sendViaWebhook({ to, name, subject, html, text }) {
  const response = await fetch(process.env.MAIL_WEBHOOK_URL.trim(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to, name: name || 'Reader', subject, html, text }),
  });

  // Throw an error if the webhook does not accept the email request.
  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(`Mail webhook error (${response.status}): ${bodyText}`);
  }

  return { mode: 'webhook-https', messageId: 'sent' };
}

// Sends an email using the Brevo transactional email API.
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

  // Handle unsuccessful API responses.
  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(`Brevo API error (${response.status}): ${bodyText}`);
  }

  // Extract the message ID returned by Brevo.
  const data = await response.json().catch(() => ({}));
  return { mode: 'brevo-https', messageId: data.messageId || 'sent' };
}

// Sends an email using the Resend email delivery API.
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

  // Handle unsuccessful API responses.
  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(`Resend API error (${response.status}): ${bodyText}`);
  }

  // Extract the message ID returned by Resend.
  const data = await response.json().catch(() => ({}));
  return { mode: 'resend-https', messageId: data.id || 'sent' };
}

// Generates the password-reset email subject and content.
// Provides both plain-text and HTML versions for email compatibility.
function buildPasswordResetEmail({ name, resetUrl, expiresInMinutes }) {
  const recipientName = name || 'Reader';
  const subject = 'Reset your NEWS.MEDIA password';

  // Plain-text version of the password-reset email.
  const text = [
    `Hello ${recipientName},`,
    '',
    'We received a request to reset your NEWS.MEDIA account password.',
    `Use the link below within ${expiresInMinutes} minutes to set a new password:`,
    resetUrl,
    '',
    'If you did not request this change, you can safely ignore this email.',
  ].join('\n');

  // HTML version styled to match the NEWS.MEDIA application branding.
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

// Sends a password-reset email using the first available configured provider.
// Provider priority: test transporter, webhook, Brevo, Resend, then SMTP.
export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
  expiresInMinutes = 15,
}) {
  // Determines the sender address using the configured email settings.
  const fromAddress =
    process.env.SMTP_FROM?.trim() ||
    (process.env.SMTP_USER?.trim()
      ? `NEWS.MEDIA <${process.env.SMTP_USER.trim()}>`
      : 'NEWS.MEDIA <no-reply@newsmedia.local>');

  // Generate the email subject and both content formats.
  const { subject, text, html } = buildPasswordResetEmail({
    name,
    resetUrl,
    expiresInMinutes,
  });

  // Use the custom transporter when running email tests.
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

  // Use the configured webhook if available.
  if (process.env.MAIL_WEBHOOK_URL?.trim()) {
    return sendViaWebhook({ to, name, subject, html, text });
  }

  // Use Brevo when its API key is configured.
  if (process.env.BREVO_API_KEY?.trim()) {
    return sendViaBrevo({ fromAddress, to, name, subject, html, text });
  }

  // Use Resend when its API key is configured.
  if (process.env.RESEND_API_KEY?.trim()) {
    return sendViaResend({ fromAddress, to, subject, html, text });
  }

  // If no email provider is configured, use a development-only fallback.
  if (!isSmtpConfigured()) {
    // Prevent password-reset emails from silently falling back in production.
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Email service is not configured on the server.');
    }

    // Display the reset link in the development console instead of sending an email.
    console.info(`[DEV EMAIL FALLBACK] Password reset link for ${to}: ${resetUrl}`);
    return { mode: 'dev-fallback', devResetUrl: resetUrl };
  }

  // Send the password-reset email through the configured SMTP server.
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