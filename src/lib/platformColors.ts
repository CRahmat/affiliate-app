export const PLATFORM_COLOR_OPTIONS = [
  { value: "orange", label: "Oranye (mis. Shopee)", badgeClass: "bg-orange-500 text-white" },
  { value: "black", label: "Hitam (mis. TikTok Shop)", badgeClass: "bg-ink-950 text-white" },
  { value: "blue", label: "Biru", badgeClass: "bg-blue-600 text-white" },
  { value: "green", label: "Hijau", badgeClass: "bg-emerald-600 text-white" },
  { value: "pink", label: "Pink", badgeClass: "bg-pink-500 text-white" },
  { value: "purple", label: "Ungu", badgeClass: "bg-purple-600 text-white" },
  { value: "red", label: "Merah", badgeClass: "bg-red-600 text-white" },
  { value: "gray", label: "Abu-abu", badgeClass: "bg-ink-500 text-white" },
] as const;

export type PlatformColorValue = (typeof PLATFORM_COLOR_OPTIONS)[number]["value"];

const badgeClassByColor = new Map<string, string>(
  PLATFORM_COLOR_OPTIONS.map((opt) => [opt.value, opt.badgeClass])
);

export function platformBadgeClass(color: string): string {
  return badgeClassByColor.get(color) ?? "bg-ink-700 text-white";
}
