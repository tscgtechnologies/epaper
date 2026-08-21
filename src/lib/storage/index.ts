export interface StorageProvider {
  /**
   * Upload a file buffer or stream to storage
   * @param buffer File content buffer
   * @param filename Target path / filename in storage
   * @param mimeType MIME type of the file
   * @returns Public or relative access URL for the uploaded file
   */
  upload(buffer: Buffer, filename: string, mimeType: string): Promise<string>;

  /**
   * Delete a file from storage
   * @param key File key or path
   */
  delete(key: string): Promise<void>;

  /**
   * Get public or accessible URL for a key
   * @param key File path or key
   */
  getUrl(key: string): string;

  /**
   * Check if file exists in storage
   * @param key File key or path
   */
  exists(key: string): Promise<boolean>;
}

import { LocalStorageProvider } from "./local";
import { SupabaseStorageProvider } from "./supabase";
import { S3StorageProvider } from "./s3";

let storageInstance: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (storageInstance) return storageInstance;

  const providerType = (process.env.STORAGE_PROVIDER || "LOCAL").toUpperCase();

  switch (providerType) {
    case "SUPABASE":
      storageInstance = new SupabaseStorageProvider();
      break;
    case "R2":
    case "S3":
      storageInstance = new S3StorageProvider();
      break;
    case "LOCAL":
    default:
      storageInstance = new LocalStorageProvider();
      break;
  }

  return storageInstance;
}
