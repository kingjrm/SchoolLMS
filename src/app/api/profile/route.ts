import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth, setSessionCookie } from "@/lib/auth";
import { saveUploadedFile } from "@/lib/uploads";

export async function GET() {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const user = await prisma.user.findUnique({
    where: { id: auth.user.id },
    select: {
      id: true,
      username: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      phone: true,
      bio: true,
      address: true,
      department: true,
      profilePicture: true,
    },
  });
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;

  try {
    const contentType = req.headers.get("content-type") || "";
    let firstName = auth.user.firstName;
    let lastName = auth.user.lastName;
    let phone: string | undefined;
    let bio: string | undefined;
    let department: string | undefined;
    let address: string | undefined;
    let profilePicture: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      if (form.get("firstName")) firstName = String(form.get("firstName")).trim();
      if (form.get("lastName")) lastName = String(form.get("lastName")).trim();
      if (form.has("phone")) phone = String(form.get("phone") || "").trim();
      if (form.has("bio")) bio = String(form.get("bio") || "").trim();
      if (form.has("department")) department = String(form.get("department") || "").trim();
      if (form.has("address")) address = String(form.get("address") || "").trim();
      const avatar = form.get("avatar");
      if (avatar instanceof File && avatar.size > 0) {
        profilePicture = await saveUploadedFile(avatar, "profiles", "image");
      }
    } else {
      const body = await req.json();
      if (body.firstName) firstName = String(body.firstName).trim();
      if (body.lastName) lastName = String(body.lastName).trim();
      if (body.phone !== undefined) phone = String(body.phone || "").trim();
      if (body.bio !== undefined) bio = String(body.bio || "").trim();
      if (body.department !== undefined) department = String(body.department || "").trim();
      if (body.address !== undefined) address = String(body.address || "").trim();
    }

    const updated = await prisma.user.update({
      where: { id: auth.user.id },
      data: {
        firstName,
        lastName,
        ...(phone !== undefined ? { phone: phone || null } : {}),
        ...(bio !== undefined ? { bio: bio || null } : {}),
        ...(department !== undefined ? { department: department || null } : {}),
        ...(address !== undefined ? { address: address || null } : {}),
        ...(profilePicture ? { profilePicture } : {}),
      },
      select: {
        id: true,
        username: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        phone: true,
        bio: true,
        address: true,
        department: true,
        profilePicture: true,
      },
    });

    const res = NextResponse.json({ user: updated });
    await setSessionCookie(res, {
      id: updated.id,
      email: updated.email,
      username: updated.username,
      firstName: updated.firstName,
      lastName: updated.lastName,
      role: updated.role,
      profilePicture: updated.profilePicture,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update profile" },
      { status: 500 }
    );
  }
}
