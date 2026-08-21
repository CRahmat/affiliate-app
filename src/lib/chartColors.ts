// Palet kategorikal yang sudah divalidasi (urutan tetap, aman untuk CVD).
// Dipakai khusus untuk chart — beda dari warna badge platform yang dipilih bebas oleh admin.
export const CHART_CATEGORICAL = [
  "#2a78d6", // blue
  "#eb6834", // orange
  "#1baf7a", // aqua
  "#eda100", // yellow
  "#e87ba4", // magenta
  "#008300", // green
  "#4a3aa7", // violet
  "#e34948", // red
] as const;

export function chartColorAt(index: number): string {
  return CHART_CATEGORICAL[index % CHART_CATEGORICAL.length];
}

export const CHART_TEXT_MUTED = "#898781";
export const CHART_GRIDLINE = "#e1e0d9";
export const CHART_SUCCESS_TEXT = "#006300";
