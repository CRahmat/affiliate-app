import { promises as fs } from "fs";
import path from "path";
import type { ExtractedAsset } from "./extractAssets";

/** Simpan asset hasil ekstraksi upload ke `public/uploads/components/<uploadId>/...` supaya
 * langsung bisa diakses lewat static file serving Next.js. Cocok untuk lingkungan dev lokal
 * (Laragon) berskala kecil, khusus konten platform admin — bukan solusi production-grade
 * (tanpa CDN/isolasi per-tenant); kalau nanti di-deploy ke host nyata, ganti isi fungsi ini
 * dengan penyimpanan object storage sambil pertahankan signature yang sama. */
export async function saveUploadedAssets(uploadId: string, assets: ExtractedAsset[]): Promise<void> {
  if (assets.length === 0) return;

  const dir = path.join(process.cwd(), "public", "uploads", "components", uploadId);
  await fs.mkdir(dir, { recursive: true });

  await Promise.all(
    assets.map((asset) => {
      const fileName = asset.publicPath.split("/").pop()!;
      return fs.writeFile(path.join(dir, fileName), asset.content);
    })
  );
}
