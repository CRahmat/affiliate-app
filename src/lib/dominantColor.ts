import sharp from "sharp";

const SAMPLE_SIZE = 48;

/**
 * Perkiraan warna dominan produk dari foto/PNG-nya: unduh gambar, kecilkan, lalu
 * rata-ratakan piksel yang bukan latar (putih/hitam/abu-abu polos atau transparan).
 * Best-effort — kegagalan jaringan/format tidak boleh menggagalkan alur simpan produk.
 */
export async function getDominantColor(imageUrl: string): Promise<string | null> {
  try {
    const res = await fetch(imageUrl);
    if (!res.ok) return null;
    const buffer = Buffer.from(await res.arrayBuffer());

    const { data, info } = await sharp(buffer)
      .resize(SAMPLE_SIZE, SAMPLE_SIZE, { fit: "inside" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const channels = info.channels;
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    let count = 0;
    let rAllSum = 0;
    let gAllSum = 0;
    let bAllSum = 0;
    let allCount = 0;

    for (let i = 0; i < data.length; i += channels) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = channels >= 4 ? data[i + 3] : 255;

      if (a < 32) continue;

      rAllSum += r;
      gAllSum += g;
      bAllSum += b;
      allCount += 1;

      const isNearWhite = r > 235 && g > 235 && b > 235;
      const isNearBlack = r < 20 && g < 20 && b < 20;
      const isFlatGray = Math.abs(r - g) < 8 && Math.abs(g - b) < 8 && Math.abs(r - b) < 8 && (r > 200 || r < 40);
      if (isNearWhite || isNearBlack || isFlatGray) continue;

      rSum += r;
      gSum += g;
      bSum += b;
      count += 1;
    }

    if (count === 0) {
      if (allCount === 0) return null;
      return toHex(rAllSum / allCount, gAllSum / allCount, bAllSum / allCount);
    }

    return toHex(rSum / count, gSum / count, bSum / count);
  } catch {
    return null;
  }
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toPart = (n: number) => clamp(n).toString(16).padStart(2, "0");
  return `#${toPart(r)}${toPart(g)}${toPart(b)}`;
}
