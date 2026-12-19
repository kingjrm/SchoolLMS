import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
]);

const ALLOWED_DOC_TYPES = new Set([
  ...ALLOWED_IMAGE_TYPES,
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
  "application/zip",
]);

const MAX_BYTES_IMAGE = 5 * 1024 * 1024;
const MAX_BYTES_DOC = 10 * 1024 * 1024;

export async function saveUploadedFile(
  file: File,
  folder: "announcements" | "assignments" | "submissions" | "materials" | "news" | "profiles",
  mode: "image" | "any" = "any"
): Promise<string> {
  const allowed = mode === "image" ? ALLOWED_IMAGE_TYPES : ALLOWED_DOC_TYPES;
  const maxBytes = mode === "image" ? MAX_BYTES_IMAGE : MAX_BYTES_DOC;

  if (!allowed.has(file.type)) {
    throw new Error(
      mode === "image"
        ? "Only JPG, PNG, GIF, or WebP images are allowed."
        : "Unsupported file type. Allowed: images, PDF, Word, PowerPoint, TXT, ZIP."
    );
  }

  if (file.size > maxBytes) {
    throw new Error(
      `File is too large. Maximum size is ${mode === "image" ? "5MB" : "10MB"}.`
    );
  }

  const ext = path.extname(file.name).toLowerCase().replace(/[^a-z0-9.]/g, "") || ".bin";
  const safeName = `${folder}_${Date.now()}_${crypto.randomBytes(6).toString("hex")}${ext}`;
  const targetDir = path.join(process.cwd(), "public", "uploads", folder);

  await mkdir(targetDir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(targetDir, safeName), buffer);

  return `/uploads/${folder}/${safeName}`;
}

export async function removeUploadedFile(publicPath: string | null | undefined) {
  if (!publicPath || !publicPath.startsWith("/uploads/")) return;
  try {
    const resolved = path.join(process.cwd(), "public", publicPath);
    const uploadsRoot = path.join(process.cwd(), "public", "uploads");
    if (resolved.startsWith(uploadsRoot)) {
      await unlink(resolved);
    }
  } catch {
    // Ignore missing file on delete
  }
}
