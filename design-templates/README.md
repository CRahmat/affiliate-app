# Design Templates

Folder ini menampung template mentah (HTML/CSS/JS) yang jadi referensi visual —
**bukan** bagian dari aplikasi Next.js yang jalan (tidak di-import, tidak di-build,
tidak dirender). Isinya cuma sumber untuk dikonversi jadi komponen React di
`src/components/homepage/` (atau lokasi lain yang sesuai), lalu disambungkan ke
data asli aplikasi (produk, merek, pengaturan situs, dst).

## Cara pakai

1. Taruh tiap template di subfolder sendiri, nama bebas tapi deskriptif:

   ```
   design-templates/
     nama-template-1/
       index.html
       style.css
       script.js
       assets/            (gambar, font, dll — kalau ada)
     nama-template-2/
       ...
   ```

2. Beri tahu Claude: "convert section X dari `design-templates/nama-template-1`
   jadi komponen homepage" (atau minta seluruh template dipecah jadi beberapa
   section sekaligus).

3. Setiap section akan dikonversi jadi komponen React + Tailwind mandiri di
   `src/components/homepage/`, mengikuti pola `*Section.tsx` yang sudah ada
   (`HeroSection`, `BestSellingSection`, `DealsSection`, dst) — props-driven,
   data asli (bukan konten contoh dari template), warna & tipografi mengikuti
   tema situs (`storefront-theme` di `globals.css`) supaya konsisten dengan
   section lain. Elemen yang mengklaim identitas nyata di template asal (nama
   brand, akun media sosial, lokasi, dsb.) akan diganti dengan data dinamis
   aplikasi, bukan disalin apa adanya.

4. Section-section itu lalu tinggal disusun/dikombinasikan jadi halaman —
   sejalan dengan arah "kumpulan section yang bisa digabung-gabung jadi tema
   sendiri" yang sudah dibahas sebelumnya.

## Catatan

- File di sini tidak perlu valid sebagai aplikasi yang bisa dijalankan sendiri
  (boleh cuma potongan HTML/CSS/JS hasil export dari tool desain) — cukup jelas
  untuk dijadikan referensi konversi.
- Kalau template mengandung library JS pihak ketiga (carousel, animasi, dll),
  sebutkan saat minta konversi — supaya bisa dicek apakah perlu dependency
  baru atau cukup direplikasi pakai yang sudah ada di project (Tailwind,
  lucide-react, dst).
