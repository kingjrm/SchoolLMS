import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email(),
  code: z.string().length(6),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid 6-digit verification code." }, { status: 400 });
    }
    const email = parsed.data.email.trim().toLowerCase();
    const otp = await prisma.emailOtp.findFirst({
      where: {
        email,
        code: parsed.data.code,
        purpose: "verify",
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otp) {
      return NextResponse.json({ error: "Invalid or expired code." }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.user.update({ where: { email }, data: { isVerified: true } }),
      prisma.emailOtp.update({ where: { id: otp.id }, data: { usedAt: new Date() } }),
    ]);

    return NextResponse.json({ ok: true, message: "Email verified successfully!" });
  } catch (err) {
    console.error("Verify OTP error:", err);
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}
