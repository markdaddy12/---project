import { writeFile, mkdir, readFile } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { put } from "@vercel/blob";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

function isBlobStorageEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function validateImage(file: File, buffer: Buffer) {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const allowed = ["jpg", "jpeg", "png", "webp", "gif"];
  if (!allowed.includes(ext)) {
    throw new Error("仅支持 JPG、PNG、WEBP 格式图片");
  }
  if (buffer.length > 10 * 1024 * 1024) {
    throw new Error("图片不能超过 10MB");
  }
  return ext;
}

export async function saveUploadedImage(
  file: File
): Promise<{ imagePath: string; base64: string; mimeType: string }> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = validateImage(file, buffer);
  const mimeType = file.type || `image/${ext === "jpg" ? "jpeg" : ext}`;

  if (isBlobStorageEnabled()) {
    const blob = await put(`homework/${uuidv4()}.${ext}`, buffer, {
      access: "public",
      contentType: mimeType,
    });
    return {
      imagePath: blob.url,
      base64: buffer.toString("base64"),
      mimeType,
    };
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const filename = `${uuidv4()}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, filename), buffer);

  return {
    imagePath: `/uploads/${filename}`,
    base64: buffer.toString("base64"),
    mimeType,
  };
}

export async function loadImageForGrading(
  imagePath: string
): Promise<{ base64: string; mimeType: string }> {
  let buffer: Buffer;
  let mimeType: string;

  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    const res = await fetch(imagePath);
    if (!res.ok) throw new Error("无法读取作业图片");
    buffer = Buffer.from(await res.arrayBuffer());
    mimeType = res.headers.get("content-type") || guessMime(imagePath);
  } else {
    const relative = imagePath.startsWith("/") ? imagePath.slice(1) : imagePath;
    const filepath = path.join(process.cwd(), "public", relative);
    buffer = await readFile(filepath);
    mimeType = guessMime(imagePath);
  }

  return { base64: buffer.toString("base64"), mimeType };
}

function guessMime(imagePath: string): string {
  const ext = imagePath.split(".").pop()?.toLowerCase() || "jpg";
  return `image/${ext === "jpg" ? "jpeg" : ext}`;
}
