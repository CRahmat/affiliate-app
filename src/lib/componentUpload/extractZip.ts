import JSZip from "jszip";

export type ZipEntry = { path: string; content: Buffer };

const MAX_ENTRIES = 500;
const MAX_TOTAL_UNCOMPRESSED_BYTES = 100 * 1024 * 1024;

/** Ekstrak semua file dari buffer ZIP (folder di-skip, cuma file). Dipakai server-side saja.
 * Total ukuran hasil ekstraksi dan jumlah entry dibatasi SEBELUM didekompresi (pakai ukuran
 * uncompressed yang sudah tertulis di metadata ZIP) supaya zip bomb kecil-terkompresi-besar-
 * setelah-diekstrak tidak menghabiskan memori server. */
export async function extractZipEntries(buffer: Buffer): Promise<ZipEntry[]> {
  const zip = await JSZip.loadAsync(buffer);
  const files = Object.values(zip.files).filter((file) => !file.dir);

  if (files.length > MAX_ENTRIES) {
    throw new Error(`ZIP berisi terlalu banyak file (maksimal ${MAX_ENTRIES}).`);
  }

  let totalUncompressed = 0;
  for (const file of files) {
    // `_data.uncompressedSize` bukan API publik JSZip, tapi satu-satunya cara tahu ukuran hasil
    // dekompresi sebelum benar-benar mendekompresi tiap entry.
    const uncompressedSize = (file as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0;
    totalUncompressed += uncompressedSize;
    if (totalUncompressed > MAX_TOTAL_UNCOMPRESSED_BYTES) {
      throw new Error("Ukuran hasil ekstraksi ZIP melebihi batas maksimal (100MB).");
    }
  }

  const entries: ZipEntry[] = [];
  for (const file of files) {
    const content = await file.async("nodebuffer");
    entries.push({ path: file.name, content });
  }

  return entries;
}
