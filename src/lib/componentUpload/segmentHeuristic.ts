import * as cheerio from "cheerio";
import type { AnyNode } from "domhandler";
import type { DraftField, DraftSection } from "./schema";

const MAX_SECTIONS = 20;
const MAX_FIELDS_PER_SECTION = 20;
const RICHTEXT_MIN_LENGTH = 150;

const CATEGORY_KEYWORDS: [RegExp, string][] = [
  [/hero|banner|jumbotron/i, "hero"],
  [/testimonial|review|feedback/i, "testimonial"],
  [/footer/i, "footer"],
  [/header|navbar/i, "header"],
  [/cta|call-to-action|promo/i, "cta"],
  [/gallery|photo|image-grid/i, "gallery"],
  [/product|featured/i, "produk"],
  [/faq|question/i, "faq"],
  [/contact|kontak/i, "contact"],
  [/team|profile|about|spotlight/i, "profile"],
];

function elementSignature($el: cheerio.Cheerio<AnyNode>): string {
  const tag = $el.prop("tagName")?.toLowerCase() ?? "";
  const id = $el.attr("id") ?? "";
  const cls = $el.attr("class") ?? "";
  return `${tag} ${id} ${cls}`;
}

function guessCategory($el: cheerio.Cheerio<AnyNode>): string {
  const signature = elementSignature($el);
  for (const [pattern, category] of CATEGORY_KEYWORDS) {
    if (pattern.test(signature)) return category;
  }
  return "section";
}

function truncate(text: string, max: number): string {
  const trimmed = text.trim().replace(/\s+/g, " ");
  return trimmed.length > max ? `${trimmed.slice(0, max - 1)}…` : trimmed;
}

/** Tag yang sudah dianggap section sesungguhnya — kalau ini satu-satunya anak `<body>`, JANGAN
 * di-unwrap (isinya sendiri, bukan daftar section lain). */
const SEMANTIC_SECTION_TAGS = new Set(["section", "header", "footer", "nav", "article", "aside"]);

const MAX_UNWRAP_DEPTH = 5;

/** Pilih elemen kandidat "section" tingkat atas: anak elemen langsung dari `<body>`, dengan
 * "unwrap" berulang (sampai `MAX_UNWRAP_DEPTH` level) selama body cuma punya satu wrapper
 * div/main generik (pola `<body><div id="root"><div id="app">...</div></div></body>` yang umum di
 * hasil build framework SPA/export static bertingkat) supaya section sesungguhnya tidak
 * tersembunyi beberapa level di bawah — dulu cuma di-unwrap satu kali, jadi template semacam itu
 * terdeteksi sebagai satu section raksasa dengan semua field tercampur. Berhenti di level mana pun
 * anak tunggalnya sendiri sudah berupa elemen sectioning semantik (mis. `<section>...</section>`)
 * — itu bukan wrapper, itu section-nya sendiri. */
function findSectionCandidates($: cheerio.CheerioAPI): cheerio.Cheerio<AnyNode>[] {
  let children = $("body").children();

  for (let depth = 0; depth < MAX_UNWRAP_DEPTH && children.length === 1; depth++) {
    const onlyChild = children.first();
    const tag = onlyChild.prop("tagName")?.toLowerCase() ?? "";
    const grandChildren = onlyChild.children();
    if (SEMANTIC_SECTION_TAGS.has(tag) || grandChildren.length <= 1) break;
    children = grandChildren;
  }

  return children
    .toArray()
    .map((el) => $(el))
    .filter(($el) => $el.text().trim().length > 0 || $el.find("img").length > 0);
}

let fieldCounter = 0;
function nextFieldKey(kind: string): string {
  fieldCounter += 1;
  return `${kind}_${fieldCounter}`;
}

/** Deteksi field editable di dalam satu elemen section: heading/paragraf pendek jadi field
 * "text" (atau "richtext" kalau cukup panjang), `<img src>` jadi "image", `<a href>` jadi "link"
 * (plus field "text" terpisah untuk teks tampilannya kalau ada) — lalu ganti isi/atributnya
 * langsung di DOM dengan token `{{tempKey}}`. Murni berbasis struktur HTML, tanpa LLM. */
function extractFields($: cheerio.CheerioAPI, $section: cheerio.Cheerio<AnyNode>): DraftField[] {
  const fields: DraftField[] = [];

  $section.find("h1, h2, h3, h4, h5, h6, p").each((_, el) => {
    if (fields.length >= MAX_FIELDS_PER_SECTION) return;
    const $el = $(el);
    if ($el.find("a, img").length > 0) return; // biarkan elemen anak yang lebih spesifik yang menangani
    const text = $el.text().trim();
    if (text.length < 2) return;

    const tempKey = nextFieldKey("text");
    const isLong = text.length >= RICHTEXT_MIN_LENGTH;
    fields.push({
      tempKey,
      label: truncate(text, 40) || "Teks",
      type: isLong ? "richtext" : "text",
      defaultValue: text,
    });
    $el.text(`{{${tempKey}}}`);
  });

  $section.find("img[src]").each((_, el) => {
    if (fields.length >= MAX_FIELDS_PER_SECTION) return;
    const $el = $(el);
    const src = ($el.attr("src") ?? "").trim();
    if (!src) return;

    const tempKey = nextFieldKey("image");
    fields.push({
      tempKey,
      label: truncate($el.attr("alt") ?? "Gambar", 40) || "Gambar",
      type: "image",
      defaultValue: src,
    });
    $el.attr("src", `{{${tempKey}}}`);
  });

  $section.find("a[href]").each((_, el) => {
    if (fields.length >= MAX_FIELDS_PER_SECTION) return;
    const $el = $(el);
    const href = ($el.attr("href") ?? "").trim();
    if (!href || href === "#") return;

    const linkKey = nextFieldKey("link");
    fields.push({
      tempKey: linkKey,
      label: "Link Tombol",
      type: "link",
      defaultValue: href,
    });
    $el.attr("href", `{{${linkKey}}}`);

    const linkText = $el.text().trim();
    if (linkText.length >= 2 && fields.length < MAX_FIELDS_PER_SECTION) {
      const textKey = nextFieldKey("text");
      fields.push({
        tempKey: textKey,
        label: truncate(linkText, 40) || "Teks Tombol",
        type: "text",
        defaultValue: linkText,
      });
      $el.text(`{{${textKey}}}`);
    }
  });

  return fields;
}

/** Segmentasi HTML template jadi beberapa section + deteksi field editable, murni pakai
 * heuristik struktur DOM (tanpa panggilan LLM/API — nol biaya token). Sanitasi HTML harus sudah
 * dijalankan sebelum fungsi ini dipanggil. */
export function segmentTemplateHeuristically(sanitizedHtml: string): DraftSection[] {
  const $ = cheerio.load(sanitizedHtml);
  fieldCounter = 0;

  const candidates = findSectionCandidates($).slice(0, MAX_SECTIONS);
  const sections: DraftSection[] = [];

  candidates.forEach(($section, index) => {
    // Ambil heading & kategori SEBELUM extractFields memutasi DOM (mengganti isi teks dengan
    // token placeholder) — kalau dibalik, nama section akan berisi token mentah seperti
    // "{{text_1}}" alih-alih judul aslinya.
    const heading = $section.find("h1, h2, h3, h4, h5, h6").first().text().trim();
    const category = guessCategory($section);
    const suggestedName = heading ? truncate(heading, 60) : `Section ${index + 1}`;

    const fields = extractFields($, $section);

    sections.push({
      suggestedName,
      suggestedCategory: category,
      html: $.html($section),
      fields,
    });
  });

  return sections;
}
