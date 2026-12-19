import nodemailer from "nodemailer";

export async function sendOtpEmail(to: string, code: string, purpose: "verify" | "reset") {
  const host = process.env.MAIL_HOST;
  const user = process.env.MAIL_USERNAME;
  const pass = process.env.MAIL_PASSWORD;
  const port = Number(process.env.MAIL_PORT || 587);
  const from = process.env.MAIL_FROM_ADDRESS || "noreply@schoollms.com";
  const fromName = process.env.MAIL_FROM_NAME || "School LMS";

  const subject =
    purpose === "reset"
      ? "School LMS — Password Reset Verification Code"
      : "School LMS — Verify Your Email Address";

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:28px;border:1px solid #e2e8f0;border-radius:16px;background:#ffffff">
      <div style="margin-bottom:20px">
        <span style="font-size:20px;font-weight:800;color:#0f172a">School<span style="color:#f97316">SKILLS</span> LMS</span>
      </div>
      <h2 style="margin:0 0 10px;color:#0f172a;font-size:18px">${
        purpose === "reset" ? "Reset your password" : "Verify your account"
      }</h2>
      <p style="color:#475569;font-size:14px;line-height:1.6">
        Use the 6-digit verification code below. This code expires in <strong>10 minutes</strong>.
      </p>
      <div style="margin:24px 0;padding:18px;background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;text-align:center">
        <span style="font-size:32px;letter-spacing:8px;font-weight:800;color:#ea580c">${code}</span>
      </div>
      <p style="color:#94a3b8;font-size:12px">If you did not request this code, you can safely ignore this email.</p>
    </div>
  `;

  if (!host || !user || !pass) {
    console.info(`[MAIL FALLBACK] To: ${to} | Subject: ${subject} | OTP Code: ${code}`);
    return { sent: false, fallback: true };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"${fromName}" <${from}>`,
      to,
      subject,
      html,
    });
    return { sent: true, fallback: false };
  } catch (err) {
    console.error("[MAIL ERROR]", err);
    return { sent: false, fallback: true };
  }
}
