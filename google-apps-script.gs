/**
 * Areeb Basheer Portfolio — Free Unlimited Mailer (Google Apps Script)
 *
 * Note on "me" in Gmail:
 * Gmail always displays "me" when an email is sent FROM your own Gmail TO your own Gmail.
 * To show the visitor's name instead of "me" in the Gmail From column, deploy this script
 * under a secondary Gmail account (e.g., yourname.mailer@gmail.com) while keeping
 * RECIPIENT_EMAIL = "areeb1562@gmail.com".
 */

const RECIPIENT_EMAIL = "areeb1562@gmail.com";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailHtml({ name, email, subject, message, timestamp }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeTime = escapeHtml(timestamp);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");
  const preheader = escapeHtml(`From ${name} (${email}) — ${message}`).slice(
    0,
    140,
  );

  return `
<!doctype html>
<html lang="en">
  <body style="margin:0;padding:32px 20px;background-color:#ffffff;color:#111111;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
      ${preheader}
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background-color:#ffffff;">
      <!-- Website Hero Header Feel -->
      <tr>
        <td style="padding:0 0 22px 0;border-bottom:1px solid #d6d6d0;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td valign="bottom" style="font-size:24px;font-weight:700;letter-spacing:-0.05em;line-height:0.95;text-transform:uppercase;color:#111111;">
                AREEB BASHEER
              </td>
              <td align="right" valign="bottom" style="font-size:11px;font-weight:500;letter-spacing:0.08em;text-transform:uppercase;color:#6e6e6a;">
                ${safeTime} &nbsp;&rarr;&rarr;
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Editorial Serif Subject + Sender -->
      <tr>
        <td style="padding:28px 0 24px 0;border-bottom:1px solid #d6d6d0;">
          <p style="margin:0 0 10px 0;font-size:11px;font-weight:500;letter-spacing:0.08em;text-transform:uppercase;color:#6e6e6a;">
            (01) New Inquiry
          </p>
          <h1 style="margin:0 0 14px 0;font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:400;line-height:1.15;letter-spacing:-0.02em;color:#111111;">
            ${safeSubject}
          </h1>
          <p style="margin:0;font-size:14px;color:#6e6e6a;">
            From <strong style="color:#111111;font-weight:500;">${safeName}</strong> &mdash;
            <a href="mailto:${safeEmail}" style="color:#111111;text-decoration:underline;">${safeEmail}</a>
          </p>
        </td>
      </tr>

      <!-- Message Body -->
      <tr>
        <td style="padding:26px 0 30px 0;border-bottom:1px solid #d6d6d0;">
          <div style="font-size:15.5px;line-height:1.68;color:#111111;">${safeMessage}</div>
        </td>
      </tr>

      <!-- Reply Pill -->
      <tr>
        <td style="padding:24px 0 0 0;">
          <table role="presentation" cellspacing="0" cellpadding="0">
            <tr>
              <td style="border-radius:9999px;background-color:#111111;">
                <a
                  href="mailto:${safeEmail}?subject=${encodeURIComponent("Re: " + subject)}"
                  style="display:inline-block;padding:12px 24px;font-size:13px;font-weight:500;color:#ffffff;text-decoration:none;"
                >
                  Reply to ${safeName}
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`.trim();
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");
    const name = String(data.name || "Portfolio Visitor").trim();
    const email = String(data.email || "").trim();
    const subject = String(data.subject || "New Portfolio Message").trim();
    const message = String(data.message || "").trim();

    if (!email || !message) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: "Missing required fields" }),
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const timestamp = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || "Asia/Kolkata",
      "dd MMM yyyy · HH:mm",
    );

    MailApp.sendEmail({
      to: RECIPIENT_EMAIL,
      subject: `${name} — ${subject}`,
      replyTo: email,
      name: `${name} (Portfolio)`,
      htmlBody: buildEmailHtml({ name, email, subject, message, timestamp }),
    });

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true }),
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) }),
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
