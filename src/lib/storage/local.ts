import fs from "fs/promises";
import path from "path";
import { StorageProvider } from "./index";

export class LocalStorageProvider implements StorageProvider {
  private uploadDir: string;

  constructor() {
    this.uploadDir = path.join(process.cwd(), process.env.LOCAL_STORAGE_DIR || "public/uploads");
  }

  private async ensureDir(dirPath: string) {
    try {
      await fs.access(dirPath);
    } catch {
      await fs.mkdir(dirPath, { recursive: true });
    }
  }

  async upload(buffer: Buffer, filename: string, _mimeType: string): Promise<string> {
    const fullPath = path.join(this.uploadDir, filename);
    await this.ensureDir(path.dirname(fullPath));
    await fs.writeFile(fullPath, buffer);
    return this.getUrl(filename);
  }

  async delete(key: string): Promise<void> {
    const normalizedKey = key.startsWith("/uploads/") ? key.replace("/uploads/", "") : key;
    const fullPath = path.join(this.uploadDir, normalizedKey);
    try {
      await fs.unlink(fullPath);
    } catch (err) {
      console.warn(`[LocalStorageProvider] Could not delete file: ${fullPath}`, err);
    }
  }

  getUrl(key: string): string {
    const cleanKey = key.startsWith("/") ? key : `/${key}`;
    if (cleanKey.startsWith("/uploads/")) {
      return cleanKey;
    }
    return `/uploads${cleanKey}`;
  }

  async exists(key: string): Promise<boolean> {
    const normalizedKey = key.startsWith("/uploads/") ? key.replace("/uploads/", "") : key;
    const fullPath = path.join(this.uploadDir, normalizedKey);
    try {
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }
}
