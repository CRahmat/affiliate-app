// Daftar menu/privilege bawaan aplikasi. Dipakai untuk seed data Privilege
// dan untuk memetakan setiap item sidebar ke privilege key yang dibutuhkan.
export const MENU_DEFINITIONS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "analytics", label: "Analytics" },
  { key: "products", label: "Produk" },
  { key: "categories", label: "Kategori" },
  { key: "platforms", label: "Platform" },
  { key: "settings", label: "Pengaturan Situs" },
  { key: "users", label: "Pengguna" },
  { key: "roles", label: "Role" },
  { key: "privileges", label: "Privilege" },
] as const;
