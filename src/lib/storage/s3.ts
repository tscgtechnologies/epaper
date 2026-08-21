import { StorageProvider } from "./index";

export class S3StorageProvider implements StorageProvider {
  private endpoint: string;
  private bucket: string;

  constructor() {
    this.endpoint = process.env.S3_ENDPOINT || "";
    this.bucket = process.env.S3_BUCKET || "epaper-files";
  }

  async upload(_buffer: Buffer, filename: string, _mimeType: string): Promise<string> {
    // S3/R2 direct upload abstraction fallback or REST S3 client implementation
    console.log(`[S3StorageProvider] Mock upload for ${filename} to bucket ${this.bucket}`);
    return this.getUrl(filename);
  }

  async delete(key: string): Promise<void> {
    console.log(`[S3StorageProvider] Delete ${key}`);
  }

  getUrl(key: string): string {
    if (this.endpoint) {
      return `${this.endpoint}/${this.bucket}/${key}`;
    }
    return `https://${this.bucket}.s3.amazonaws.com/${key}`;
  }

  async exists(_key: string): Promise<boolean> {
    return true;
  }
}
