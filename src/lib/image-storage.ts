import { readFile } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { put } from "@vercel/blob";
import { writeFile, mkdir } from "fs/promises";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export type SavedImage = {
  imagePath: string;
  imageData: string | null;
  imageMime: string;
  base64: string;
  mimeType: string;
};

function isBlobStorageEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function isVercelRuntime(): boolean {
  return process.env.VERCEL === "1";
}

function validateBuffer(buffer: Buffer, filename?: string) {
  const ext = filename?.split(".").pop()?.toLowerCase() || "jpg";
  const allowed = ["jpg", "jpeg", "png", "webp", "gif", "heic", "heif"];
  if (filename && !allowed.includes(ext)) {
    throw new Error("仅支持 JPG、PNG、WEBP 格式图片");
  }
}

export function toDataUrl(base64: string, mimeType: string): string {
  return `data:${mimeType};base64,${base64}`;
}

export function getSubmissionImageSrc(submission: {
  imagePath: string;
  imageData?: string | null;
  imageMime?: string | null;
}): string {
  if (submission.imagePath === "inline" && submission.imageData) {
    return toDataUrl(submission.imageData, submission.imageMime || "image/jpeg");
  }
  if (submission.imagePath.startsWith("data:")) {
    return submission.imagePath;
  }
  return submission.imagePath;
}

async function bufferToSaved(
  buffer: Buffer,
  mimeType: string,
  imagePath: string,
  imageData: string | null
): Promise<SavedImage> {
  const base64 = buffer.toString("base64");
  return {
    imagePath,
    imageData,
    imageMime: mimeType,
    base64,
    mimeType,
  };
}

/** 从已上传的 Blob URL 加载（客户端直传后用） */
export async function saveFromBlobUrl(blobUrl: string): Promise<SavedImage> {
  const res = await fetch(blobUrl);
  if (!res.ok) throw new Error("无法读取已上传的图片");
  const buffer = Buffer.from(await res.arrayBuffer());
  validateBuffer(buffer);
  const mimeType = res.headers.get("content-type") || "image/jpeg";
  return bufferToSaved(buffer, mimeType, blobUrl, null);
}

export async function saveUploadedImage(file: File): Promise<SavedImage> {
  const buffer = Buffer.from(await file.arrayBuffer());
  validateBuffer(buffer, file.name);
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const mimeType = file.type || `image/${ext === "jpg" ? "jpeg" : ext}`;
  const base64 = buffer.toString("base64");

  if (isBlobStorageEnabled()) {
    try {
      const token = process.env.BLOB_READ_WRITE_TOKEN;
      const blob = await put(`homework/${uuidv4()}.${ext}`, buffer, {
        access: "public",
        contentType: mimeType,
        ...(token ? { token } : {}),
      });
      return bufferToSaved(buffer, mimeType, blob.url, null);
    } catch (blobError) {
      console.error("Blob upload failed, fallback to inline:", blobError);
    }
  }

  if (isVercelRuntime()) {
    return bufferToSaved(buffer, mimeType, "inline", base64);
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const filename = `${uuidv4()}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, filename), buffer);
  return bufferToSaved(buffer, mimeType, `/uploads/${filename}`, null);
}

export async function loadImageForGrading(submission: {
  imagePath: string;
  imageData?: string | null;
  imageMime?: string | null;
}): Promise<{ base64: string; mimeType: string }> {
  if (submission.imagePath === "inline" && submission.imageData) {
    return {
      base64: submission.imageData,
      mimeType: submission.imageMime || "image/jpeg",
    };
  }

  if (submission.imagePath.startsWith("data:")) {
    const match = submission.imagePath.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) throw new Error("无法解析作业图片");
    return { mimeType: match[1], base64: match[2] };
  }

  if (
    submission.imagePath.startsWith("http://") ||
    submission.imagePath.startsWith("https://")
  ) {
    const res = await fetch(submission.imagePath);
    if (!res.ok) throw new Error("无法读取作业图片");
    const buffer = Buffer.from(await res.arrayBuffer());
    return {
      base64: buffer.toString("base64"),
      mimeType: res.headers.get("content-type") || guessMime(submission.imagePath),
    };
  }

  const relative = submission.imagePath.startsWith("/")
    ? submission.imagePath.slice(1)
    : submission.imagePath;
  const filepath = path.join(process.cwd(), "public", relative);
  const buffer = await readFile(filepath);
  return {
    base64: buffer.toString("base64"),
    mimeType: guessMime(submission.imagePath),
  };
}

function guessMime(imagePath: string): string {
  const ext = imagePath.split(".").pop()?.toLowerCase() || "jpg";
  return `image/${ext === "jpg" ? "jpeg" : ext}`;
}
