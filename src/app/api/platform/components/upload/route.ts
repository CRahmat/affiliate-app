import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { extractZipEntries, type ZipEntry } from "@/lib/componentUpload/extractZip";
import { detectEntryPointCandidates } from "@/lib/componentUpload/detectEntryPoint";
import { sanitizeTemplateHtml } from "@/lib/componentUpload/sanitizeHtml";
import { rewriteAssetUrls } from "@/lib/componentUpload/extractAssets";
import { saveUploadedAssets } from "@/lib/componentUpload/saveUploadedAssets";
import { segmentTemplateHeuristically } from "@/lib/componentUpload/segmentHeuristic";

export const maxDuration = 60;

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

function errorMessage(err: unknown, fallbackPrefix: string): string {
  const message = err instanceof Error ? err.message : String(err);
  return `${fallbackPrefix}: ${message}`;
}

export async function POST(request: Request) {
  try {
    await requirePlatformAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const entryPointPath = formData.get("entryPointPath");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "Ukuran file maksimal 20MB." }, { status: 400 });
    }

    const isZip = file.name.toLowerCase().endsWith(".zip");
    const isHtml = file.name.toLowerCase().endsWith(".html") || file.name.toLowerCase().endsWith(".htm");
    if (!isZip && !isHtml) {
      return NextResponse.json({ error: "File harus berupa .zip atau .html." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    let entries: ZipEntry[] = [];
    let entryPath: string;

    if (isZip) {
      entries = await extractZipEntries(buffer);

      if (typeof entryPointPath === "string" && entryPointPath) {
        entryPath = entryPointPath;
      } else {
        const detection = detectEntryPointCandidates(entries);
        if (!detection.resolved) {
          return NextResponse.json({ needsEntryPointPick: true, candidates: detection.candidates });
        }
        entryPath = detection.path;
      }
    } else {
      entryPath = file.name;
      entries = [{ path: file.name, content: buffer }];
    }

    const entryEntry = entries.find((e) => e.path === entryPath);
    if (!entryEntry) {
      return NextResponse.json({ error: "File entry point tidak ditemukan di dalam upload." }, { status: 400 });
    }

    const uploadId = randomUUID();
    const baseDir = entryPath.split("/").slice(0, -1).join("/");

    const sanitizedHtml = sanitizeTemplateHtml(entryEntry.content.toString("utf-8"));
    const { html, cssSource, assets } = rewriteAssetUrls(sanitizedHtml, entries, baseDir, uploadId);

    await saveUploadedAssets(uploadId, assets);

    const sections = segmentTemplateHeuristically(html);

    return NextResponse.json({
      uploadId,
      sourceUploadName: file.name,
      cssSource,
      sections,
    });
  } catch (err) {
    return NextResponse.json({ error: errorMessage(err, "Upload gagal diproses") }, { status: 500 });
  }
}
