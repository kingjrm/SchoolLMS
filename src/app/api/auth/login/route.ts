import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword, setSessionCookie, getDashboardPathForRole } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

const loginSchema = z.object({
  identifier: z.string().min(1, "Email or username is required"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const { identifier, password } = parsed.data;
    const clean = identifier.trim().toLowerCase();

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: clean }, { username: clean }],
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid email/username or password" }, { status: 401 });
    }

    if (user.status !== "active") {
      return NextResponse.json(
        { error: "Your account is inactive. Please contact an administrator." },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(password, user.password);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email/username or password" }, { status: 401 });
    }

    const sessionUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      profilePicture: user.profilePicture,
    };

    const res = NextResponse.json({
      user: sessionUser,
      redirectTo: getDashboardPathForRole(user.role),
    });

    await setSessionCookie(res, sessionUser);
    await logActivity({
      user: sessionUser,
      action: "Signed in to portal",
      ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Unable to sign in. Please try again." }, { status: 500 });
  }
}
