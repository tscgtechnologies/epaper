import { StorageProvider } from "./index";

export class SupabaseStorageProvider implements StorageProvider {
  private supabaseUrl: string;
  private serviceKey: string;
  private bucket: string;

  constructor() {
    this.supabaseUrl = process.env.SUPABASE_URL || "";
    this.serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
    this.bucket = process.env.SUPABASE_BUCKET || "epaper-files";
  }

  async upload(buffer: Buffer, filename: string, mimeType: string): Promise<string> {
    if (!this.supabaseUrl || !this.serviceKey) {
      throw new Error("Supabase credentials (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) missing in environment.");
    }
    const endpoint = `${this.supabaseUrl}/storage/v1/object/${this.bucket}/${filename}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.serviceKey}`,
        "Content-Type": mimeType,
        x_upsert: "true",
      },
      body: buffer as unknown as BodyInit,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Supabase upload failed: ${res.statusText} - ${errText}`);
    }

    return this.getUrl(filename);
  }

  async delete(key: string): Promise<void> {
    const endpoint = `${this.supabaseUrl}/storage/v1/object/${this.bucket}/${key}`;
    await fetch(endpoint, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${this.serviceKey}`,
      },
    });
  }

  getUrl(key: string): string {
    return `${this.supabaseUrl}/storage/v1/object/public/${this.bucket}/${key}`;
  }

  async exists(key: string): Promise<boolean> {
    try {
      const res = await fetch(this.getUrl(key), { method: "HEAD" });
      return res.ok;
    } catch {
      return false;
    }
  }
}
