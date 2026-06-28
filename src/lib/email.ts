import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST ?? "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT ?? 587),
  secure: false,
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_APP_PASSWORD,
  },
  tls: { rejectUnauthorized: false },
});

export async function sendVerificationEmail(
  to: string,
  verificationUrl: string
) {
  const year = new Date().getFullYear();

  const plainText = `Confirm your Cogent email

Hi,

Click the link below to verify your email address and complete your Cogent account setup.
This link expires in 5 minutes.

${verificationUrl}

If you did not request this, ignore this email — no action is needed.

Cogent · ${year}`;

  // Intentionally minimal HTML — aggressive spam filters penalise
  // heavy marketing layouts. A simple, text-like structure scores better.
  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Confirm your Cogent email</title>
</head>
<body style="margin:0;padding:0;background-color:#f5f2ee;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;mso-line-height-rule:exactly;">

<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f5f2ee;">
<tr>
<td align="center" style="padding:40px 16px;">

  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:480px;">

    <!-- Logo row -->
    <tr>
      <td align="center" style="padding-bottom:24px;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0">
          <tr>
            <td style="background-color:#f26207;border-radius:8px;width:36px;height:36px;text-align:center;vertical-align:middle;mso-padding-alt:0;">
              <span style="font-size:18px;font-weight:bold;color:#ffffff;line-height:36px;display:block;">C</span>
            </td>
            <td style="padding-left:8px;font-size:18px;font-weight:bold;color:#111111;vertical-align:middle;letter-spacing:-0.5px;">
              Cogent
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Card -->
    <tr>
      <td style="background-color:#ffffff;border-radius:12px;padding:32px 36px;border:1px solid #e8e4e0;">

        <p style="margin:0 0 6px;font-size:20px;font-weight:bold;color:#111111;line-height:1.3;">
          Confirm your email address
        </p>
        <p style="margin:0 0 24px;font-size:15px;color:#555555;line-height:1.6;">
          Thanks for signing up. Click the button below to verify your email.
          This link expires in <strong style="color:#111111;">5 minutes</strong>.
        </p>

        <!-- CTA -->
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td align="center" style="padding-bottom:24px;">
              <a href="${verificationUrl}"
                 style="display:inline-block;background-color:#f26207;color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;padding:13px 36px;border-radius:8px;mso-padding-alt:0;">
                Verify my email
              </a>
            </td>
          </tr>
        </table>

        <!-- Fallback link -->
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td style="border-top:1px solid #eeeeee;padding-top:20px;">
              <p style="margin:0 0 4px;font-size:12px;color:#999999;">
                If the button doesn't work, copy and paste this link:
              </p>
              <p style="margin:0;font-size:11px;color:#f26207;word-break:break-all;">
                ${verificationUrl}
              </p>
            </td>
          </tr>
        </table>

      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td align="center" style="padding-top:20px;">
        <p style="margin:0;font-size:12px;color:#aaaaaa;line-height:1.5;">
          This is a transactional message sent because an account was created on Cogent.<br/>
          If you did not sign up, you can safely ignore this email.
        </p>
        <p style="margin:8px 0 0;font-size:11px;color:#bbbbbb;">
          &copy; ${year} Cogent
        </p>
      </td>
    </tr>

  </table>
</td>
</tr>
</table>

</body>
</html>`;

  await transporter.sendMail({
    from: `Cogent <${process.env.SMTP_EMAIL}>`,
    replyTo: process.env.SMTP_EMAIL,
    to,
    subject: "Confirm your email — Cogent",
    text: plainText,
    html,
  });
}
