import type { ZipEntry } from "./extractZip";

export type EntryPointResult =
  | { resolved: true; path: string }
  | { resolved: false; candidates: string[] };

/** Cari file HTML entry-point di dalam ZIP yang struktur foldernya bisa beda-beda:
 * 1. Kalau cuma ada satu file `.html` di mana pun -> pakai itu.
 * 2. Kalau ada beberapa `.html` tapi cuma satu bernama `index.html` (di kedalaman mana pun) ->
 *    pakai itu.
 * 3. Selain itu -> ambigu, kembalikan semua kandidat `.html` untuk dipilih manual oleh admin. */
export function detectEntryPointCandidates(entries: ZipEntry[]): EntryPointResult {
  const htmlPaths = entries.map((e) => e.path).filter((p) => p.toLowerCase().endsWith(".html"));

  if (htmlPaths.length === 1) {
    return { resolved: true, path: htmlPaths[0] };
  }

  const indexCandidates = htmlPaths.filter((p) => p.toLowerCase().split("/").pop() === "index.html");
  if (indexCandidates.length === 1) {
    return { resolved: true, path: indexCandidates[0] };
  }

  return { resolved: false, candidates: htmlPaths };
}
