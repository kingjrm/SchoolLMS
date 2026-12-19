import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/mail";

const forgotSchema = z.object({
  email: z.string().email(),
});

const resetSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6),
  newPassword: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // If code + newPassword provided -> reset password
    if ("code" in body && "newPassword" in body) {
      const parsed = resetSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
      }
      const email = parsed.data.email.trim().toLowerCase();
      const otp = await prisma.emailOtp.findFirst({
        where: {
          email,
          code: parsed.data.code,
          purpose: "reset",
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: "desc" },
      });

      if (!otp) {
        return NextResponse.json({ error: "Invalid or expired verification code." }, { status: 400 });
      }

      const password = await hashPassword(parsed.data.newPassword);
      await prisma.$transaction([
        prisma.user.update({ where: { email }, data: { password } }),
        prisma.emailOtp.update({ where: { id: otp.id }, data: { usedAt: new Date() } }),
      ]);

      return NextResponse.json({ ok: true, message: "Password updated successfully." });
    }

    // Otherwise -> send OTP
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    const email = parsed.data.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    if (user) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      await prisma.emailOtp.create({
        data: {
          email,
          code,
          purpose: "reset",
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
      });
      await sendOtpEmail(email, code, "reset");
    }

    return NextResponse.json({
      ok: true,
      message: "If an account exists for that email, a 6-digit reset code has been sent.",
    });
  } catch (err) {
    console.error("Password reset error:", err);
    return NextResponse.json({ error: "Unable to process request." }, { status: 500 });
  }
}
