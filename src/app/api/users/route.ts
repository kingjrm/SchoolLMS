import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth, hashPassword } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

const createUserSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  username: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["admin", "teacher", "student"]),
  department: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth(["admin", "teacher"]);
  if ("error" in auth) return auth.error;
  const role = req.nextUrl.searchParams.get("role");
  const search = (req.nextUrl.searchParams.get("search") || "").trim();

  if (auth.user.role === "teacher" && role !== "student") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    where: {
      ...(role && ["admin", "teacher", "student"].includes(role) ? { role: role as "admin" | "teacher" | "student" } : {}),
      ...(search
        ? {
            OR: [
              { firstName: { contains: search, mode: "insensitive" } },
              { lastName: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { username: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    select: {
      id: true,
      username: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      isVerified: true,
      department: true,
      phone: true,
      profilePicture: true,
      createdAt: true,
      _count: {
        select: {
          coursesTaught: true,
          enrollments: { where: { status: "enrolled" } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["admin"]);
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
    }
    const password = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        firstName: parsed.data.firstName.trim(),
        lastName: parsed.data.lastName.trim(),
        username: parsed.data.username.trim().toLowerCase(),
        email: parsed.data.email.trim().toLowerCase(),
        password,
        role: parsed.data.role,
        department: parsed.data.department?.trim() || null,
        status: "active",
        isVerified: true,
      },
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        department: true,
        createdAt: true,
      },
    });
    await logActivity({ user: auth.user, action: `Created ${user.role} user ${user.email}` });
    return NextResponse.json({ user }, { status: 201 });
  } catch (err: unknown) {
    if ((err as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Email or username already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiAuth(["admin"]);
  if ("error" in auth) return auth.error;
  const body = await req.json();
  const id = Number(body.id);
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const user = await prisma.user.update({
    where: { id },
    data: {
      ...(body.status === "active" || body.status === "inactive" ? { status: body.status } : {}),
      ...(body.role && ["admin", "teacher", "student"].includes(body.role) ? { role: body.role } : {}),
    },
    select: {
      id: true,
      username: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      department: true,
      createdAt: true,
    },
  });
  return NextResponse.json({ user });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiAuth(["admin"]);
  if ("error" in auth) return auth.error;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (id === auth.user.id) {
    return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });
  }
  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
