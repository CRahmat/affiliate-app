import * as cheerio from "cheerio";
import type { ZipEntry } from "./extractZip";

export type ExtractedAsset = { publicPath: string; content: Buffer };

const CSS_URL_RE = /url\(\s*(['"]?)([^'")]+)\1\s*\)/gi;

function isExternalUrl(url: string): boolean {
  return /^(https?:)?\/\//i.test(url) || url.startsWith("data:") || url.startsWith("#");
}

/** Resolve path relatif ala POSIX (path ZIP selalu pakai "/") terhadap direktori dasar. */
function resolveZipPath(baseDir: string, relPath: string): string {
  const segments = [...baseDir.split("/").filter(Boolean), ...relPath.split("/")];
  const resolved: string[] = [];
  for (const seg of segments) {
    if (seg === "." || seg === "") continue;
    if (seg === "..") {
      resolved.pop();
      continue;
    }
    resolved.push(seg);
  }
  return resolved.join("/");
}

/** Selalu prefix dengan `index` (unik per asset baru — cuma dipanggil sekali per `zipPath`
 * berkat cache di `assetPublicPathByZipPath`) supaya dua file dengan basename sama di folder
 * ZIP berbeda (mis. `img/logo.png` dan `icons/logo.png`) tidak saling menimpa saat ditulis ke
 * folder publik yang flat (`/uploads/components/<uploadId>/...`). */
function safeAssetName(zipPath: string, index: number): string {
  const base = zipPath.split("/").pop() || "asset";
  const cleaned = base.replace(/[^a-zA-Z0-9._-]+/g, "-") || "asset";
  return `${index}-${cleaned}`;
}

/** Tulis ulang referensi asset relatif (`<img src>`, CSS `url(...)`) di dalam HTML + CSS
 * template supaya menunjuk ke path publik hasil upload (`/uploads/components/<uploadId>/...`),
 * dan kumpulkan konten asset yang perlu disimpan ke disk. `baseDir` adalah folder tempat file
 * HTML entry-point berada di dalam ZIP (dipakai buat resolve path relatif). Juga menarik keluar
 * konten `<style>` inline dan stylesheet yang di-`<link>` jadi satu string `cssSource`,
 * menghapus tag-tag itu dari `html` supaya tidak dobel saat di-render lewat Shadow DOM. */
export function rewriteAssetUrls(
  html: string,
  zipEntries: ZipEntry[],
  baseDir: string,
  uploadId: string
): { html: string; cssSource: string; assets: ExtractedAsset[] } {
  const $ = cheerio.load(html, { xmlMode: false });
  const assets: ExtractedAsset[] = [];
  const assetPublicPathByZipPath = new Map<string, string>();
  let assetIndex = 0;

  function resolveAsset(rawUrl: string, fromDir: string = baseDir): string | null {
    if (isExternalUrl(rawUrl)) return null;
    const zipPath = resolveZipPath(fromDir, rawUrl.split(/[?#]/)[0]);
    const entry = zipEntries.find((e) => e.path === zipPath);
    if (!entry) return null;

    const existing = assetPublicPathByZipPath.get(zipPath);
    if (existing) return existing;

    const name = safeAssetName(zipPath, assetIndex++);
    const publicPath = `/uploads/components/${uploadId}/${name}`;
    assets.push({ publicPath, content: entry.content });
    assetPublicPathByZipPath.set(zipPath, publicPath);
    return publicPath;
  }

  function rewriteCssUrls(css: string, fromDir: string = baseDir): string {
    return css.replace(CSS_URL_RE, (match, _quote, url) => {
      const resolved = resolveAsset(url.trim(), fromDir);
      return resolved ? `url(${resolved})` : match;
    });
  }

  $("img[src]").each((_, el) => {
    const src = $(el).attr("src") ?? "";
    const resolved = resolveAsset(src);
    if (resolved) $(el).attr("src", resolved);
  });

  // `srcset` = daftar `"<url> <descriptor>, <url> <descriptor>, ..."` — tanpa ini, gambar
  // resolusi tinggi/retina di template responsif diam-diam 404 karena masih menunjuk path
  // relatif ZIP yang sudah tidak ada setelah asset dipindah ke folder publik.
  $("img[srcset]").each((_, el) => {
    const srcset = $(el).attr("srcset") ?? "";
    const rewritten = srcset
      .split(",")
      .map((part) => {
        const trimmed = part.trim();
        const spaceIdx = trimmed.search(/\s/);
        const url = spaceIdx === -1 ? trimmed : trimmed.slice(0, spaceIdx);
        const descriptor = spaceIdx === -1 ? "" : trimmed.slice(spaceIdx);
        const resolved = resolveAsset(url);
        return `${resolved ?? url}${descriptor}`;
      })
      .join(", ");
    $(el).attr("srcset", rewritten);
  });

  $("[style]").each((_, el) => {
    const style = $(el).attr("style") ?? "";
    if (style.includes("url(")) $(el).attr("style", rewriteCssUrls(style));
  });

  // Tailwind arbitrary-value background (nilai "bg" + kurung siku berisi fungsi CSS "url") menaruh
  // URL di dalam nama class, bukan `style`/CSS biasa — tanpa baris ini backgroundnya diam-diam 404
  // setelah asset dipindah ke folder publik. (Sengaja tidak ditulis sebagai contoh literal di
  // komentar ini — scanner konten Tailwind kita sendiri membaca teks mentah semua file source,
  // termasuk komentar, jadi contoh literal di sini akan ikut ter-compile jadi CSS asli yang
  // mencoba me-resolve path yang tidak ada dan bikin build aplikasi ini sendiri gagal.)
  $("[class*='url(']").each((_, el) => {
    const cls = $(el).attr("class") ?? "";
    const rewritten = cls.replace(CSS_URL_RE, (match, _quote, url) => {
      const resolved = resolveAsset(url.trim());
      return resolved ? `url(${resolved})` : match;
    });
    if (rewritten !== cls) $(el).attr("class", rewritten);
  });

  // CSS mensyaratkan semua `@import` muncul di baris paling awal stylesheet, sebelum aturan lain
  // — kalau tercampur di urutan dokumen aslinya (mis. setelah sebuah <style>), browser akan diam-
  // diam mengabaikannya. Kumpulkan terpisah lalu taruh duluan saat digabung di akhir.
  const importParts: string[] = [];
  const cssParts: string[] = [];

  $("style").each((_, el) => {
    cssParts.push(rewriteCssUrls($(el).html() ?? ""));
    $(el).remove();
  });

  $('link[rel="stylesheet"][href]').each((_, el) => {
    const href = ($(el).attr("href") ?? "").trim();
    if (!href) {
      $(el).remove();
      return;
    }
    if (isExternalUrl(href)) {
      // Stylesheet CDN (Tailwind Play CDN, Google Fonts, Bootstrap, dst) tidak ada di dalam ZIP
      // untuk diambil isinya — pertahankan efeknya lewat `@import` di `cssSource` supaya browser
      // pengunjung yang tetap mengambilnya saat render, bukan diam-diam hilang.
      importParts.push(`@import url("${href.replace(/"/g, "%22")}");`);
    } else {
      const zipPath = resolveZipPath(baseDir, href.split(/[?#]/)[0]);
      const entry = zipEntries.find((e) => e.path === zipPath);
      if (entry) {
        const cssDir = zipPath.split("/").slice(0, -1).join("/");
        const cssText = entry.content.toString("utf-8");
        cssParts.push(rewriteCssUrls(cssText, cssDir));
      }
    }
    $(el).remove();
  });

  return { html: $.html(), cssSource: [...importParts, ...cssParts].join("\n\n"), assets };
}
