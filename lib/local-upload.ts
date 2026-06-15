import path from "node:path";
import { promises as fs } from "node:fs";
import { randomUUID } from "node:crypto";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const UPLOADS_DIR = path.join(PUBLIC_DIR, "uploads");
const UPLOADS_URL_PREFIX = "/uploads";

const IMAGE_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"];

function normalizeFolder(folder = "common") {
  const parts = folder
    .split(/[\\/]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return {
      fsPath: "",
      urlPath: "",
    };
  }

  for (const part of parts) {
    if (part === "." || part === ".." || !/^[a-zA-Z0-9_-]+$/.test(part)) {
      throw new Error("Некорректная папка для загрузки");
    }
  }

  return {
    fsPath: path.join(...parts),
    urlPath: parts.join("/"),
  };
}

function getFileExtension(file: File): string {
  const extFromMime = IMAGE_MIME_TO_EXT[file.type];

  if (extFromMime) {
    return extFromMime;
  }

  const extFromName = path.extname(file.name || "").toLowerCase();

  if (ALLOWED_EXTENSIONS.includes(extFromName)) {
    return extFromName === ".jpeg" ? ".jpg" : extFromName;
  }

  return "";
}

function assertValidImage(file: File, maxSizeMb: number) {
  if (!file || file.size === 0) {
    throw new Error("Файл изображения не передан");
  }

  const maxSizeBytes = maxSizeMb * 1024 * 1024;

  if (file.size > maxSizeBytes) {
    throw new Error(`Размер изображения не должен превышать ${maxSizeMb} МБ`);
  }

  const hasAllowedMime = Boolean(IMAGE_MIME_TO_EXT[file.type]);
  const hasAllowedExtension = Boolean(getFileExtension(file));

  if (!hasAllowedMime && !hasAllowedExtension) {
    throw new Error(
      "Недопустимый формат изображения. Разрешены JPG, PNG, WEBP, GIF, AVIF",
    );
  }
}

export async function uploadImage(
  file: File,
  folder = "common",
  maxSizeMb = 5,
): Promise<string> {
  assertValidImage(file, maxSizeMb);

  const normalizedFolder = normalizeFolder(folder);

  const uploadDir = path.join(UPLOADS_DIR, normalizedFolder.fsPath);

  await fs.mkdir(uploadDir, { recursive: true });

  const ext = getFileExtension(file) || ".jpg";
  const fileName = `${Date.now()}-${randomUUID()}${ext}`;

  const filePath = path.join(uploadDir, fileName);

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  await fs.writeFile(filePath, buffer);

  const urlParts = [UPLOADS_URL_PREFIX];

  if (normalizedFolder.urlPath) {
    urlParts.push(normalizedFolder.urlPath);
  }

  urlParts.push(fileName);

  return urlParts.join("/");
}

function getLocalFilePathFromUrl(imageUrl: string): string | null {
  try {
    const url = new URL(imageUrl, "http://localhost");
    const pathname = decodeURIComponent(url.pathname);

    if (!pathname.startsWith(`${UPLOADS_URL_PREFIX}/`)) {
      return null;
    }

    const relativeToUploads = pathname.slice(`${UPLOADS_URL_PREFIX}/`.length);

    if (!relativeToUploads) {
      return null;
    }

    const filePath = path.join(UPLOADS_DIR, relativeToUploads);

    const relative = path.relative(UPLOADS_DIR, filePath);

    if (relative.startsWith("..") || path.isAbsolute(relative)) {
      return null;
    }

    return filePath;
  } catch {
    return null;
  }
}

export async function deleteImage(
  imageUrl: string | null | undefined,
): Promise<void> {
  if (!imageUrl) return;

  const filePath = getLocalFilePathFromUrl(imageUrl);

  if (!filePath) return;

  try {
    await fs.unlink(filePath);
  } catch (error) {
    const err = error as NodeJS.ErrnoException;

    if (err.code !== "ENOENT") {
      console.error("Ошибка удаления локального изображения:", error);
    }
  }
}

export async function deleteImages(
  imageUrls: Array<string | null | undefined>,
): Promise<void> {
  const validUrls = imageUrls.filter((url): url is string => Boolean(url));

  await Promise.all(validUrls.map((url) => deleteImage(url)));
}
