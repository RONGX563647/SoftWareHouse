import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export interface StoragePort {
  put(key: string, data: Buffer | Uint8Array): Promise<string>;
  get(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
}

export class LocalStorageAdapter implements StoragePort {
  private readonly root: string;

  constructor(root = process.env.LOCAL_STORAGE_DIR ?? path.join(process.cwd(), ".data", "uploads")) {
    this.root = path.resolve(root);
  }

  async put(key: string, data: Buffer | Uint8Array): Promise<string> {
    const file = this.resolve(key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, data);
    return key;
  }

  async get(key: string): Promise<Buffer> {
    return readFile(this.resolve(key));
  }

  async delete(key: string): Promise<void> {
    await unlink(this.resolve(key));
  }

  private resolve(key: string): string {
    const file = path.resolve(this.root, key);
    if (file !== this.root && !file.startsWith(this.root + path.sep)) {
      throw new Error("Invalid storage key");
    }
    return file;
  }
}
