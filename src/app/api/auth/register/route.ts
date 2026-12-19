import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie, getDashboardPathForRole } from "@/lib/auth";
import { sendOtpEmail } from "@/lib/mail";
import { logActivity } from "@/lib/activity";

const registerSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(80),
  lastName: z.string().min(1, "Last name is required").max(80),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(40)
    .regex(/^[a-zA-Z0-9_.-]+$/, "Username can only contain letters, numbers, _, ., -"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["student", "teacher"]).default("student"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { firstName, lastName, username, email, password, role } = parsed.data;
    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim().toLowerCase();

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email: cleanEmail }, { username: cleanUsername }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email or username already exists." },
        { status: 409 }
      );
    }

    const hashedPassword = await hashPassword(password);
    const hasSmtp = Boolean(process.env.MAIL_HOST && process.env.MAIL_USERNAME && process.env.MAIL_PASSWORD);

    const user = await prisma.user.create({
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: cleanUsername,
        email: cleanEmail,
        password: hashedPassword,
        role,
        status: "active",
        isVerified: !hasSmtp,
      },
    });

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    await prisma.emailOtp.create({
      data: {
        email: cleanEmail,
        code: otpCode,
        purpose: "verify",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    await sendOtpEmail(cleanEmail, otpCode, "verify");

    const sessionUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      profilePicture: user.profilePicture,
    };

    const res = NextResponse.json(
      {
        user: sessionUser,
        requiresVerification: hasSmtp,
        redirectTo: hasSmtp ? `/verify-otp?email=${encodeURIComponent(cleanEmail)}` : getDashboardPathForRole(user.role),
      },
      { status: 201 }
    );

    await setSessionCookie(res, sessionUser);
    await logActivity({
      user: sessionUser,
      action: `Registered new ${role} account`,
    });

    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Unable to create account." }, { status: 500 });
  }
}
