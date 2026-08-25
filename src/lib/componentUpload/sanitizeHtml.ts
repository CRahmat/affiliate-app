import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "div", "section", "header", "footer", "nav", "main", "article", "aside",
  "h1", "h2", "h3", "h4", "h5", "h6", "p", "span", "a", "img", "br", "hr",
  "ul", "ol", "li", "button", "strong", "em", "b", "i", "small", "blockquote",
  "figure", "figcaption", "table", "thead", "tbody", "tr", "td", "th",
  "svg", "path", "circle", "rect", "line", "polygon", "polyline", "g", "defs",
  "style", "label", "form", "select", "option", "textarea", "input", "link",
  "script",
];

/** Sanitasi HTML template hasil upload: buang event-handler inline, `javascript:`/
 * `data:text/html` URL, dan tag berbahaya (iframe/object/embed) — dijalankan SEBELUM apa pun
 * (termasuk sebelum dikirim ke LLM), supaya konten berbahaya tidak pernah masuk ke pipeline
 * berikutnya. Karena `allowedAttributes` cuma mendaftarkan atribut aman secara eksplisit,
 * semua atribut `on*` (onclick, onerror, dst) otomatis ikut terbuang — tidak perlu filter
 * terpisah. `<script>` TIDAK dibuang lagi (platform admin yang meng-upload sudah setingkat
 * kepercayaan penuh, sama seperti mereka sudah dipercaya menyuntik HTML/CSS mentah) — dibutuhkan
 * banyak template modern (Tailwind Play CDN, carousel/tab/animasi) yang tanpa JS tampil
 * polos/rusak dibanding aslinya; `CustomComponentRenderer` yang menjalankannya secara nyata di
 * Shadow DOM (assignment lewat `innerHTML` tidak mengeksekusi `<script>`). */
export function sanitizeTemplateHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      "*": [
        "class", "id", "style", "data-*", "aria-*", "role",
        "width", "height", "viewBox", "fill", "stroke", "d",
        "cx", "cy", "r", "x", "y", "x1", "y1", "x2", "y2", "points",
      ],
      a: ["href", "target", "rel"],
      img: ["src", "srcset", "sizes", "alt", "loading"],
      input: ["type", "name", "placeholder", "value"],
      form: ["action", "method"],
      // Cuma dipakai untuk stylesheet (`rel="stylesheet"`) — konten/URL-nya ditarik ke
      // `cssSource` oleh `rewriteAssetUrls`, tag `<link>` itu sendiri lalu dibuang, jadi tidak
      // pernah nyangkut apa adanya di HTML section yang dirender.
      link: ["rel", "href", "type", "as"],
      script: ["src", "type", "async", "defer", "nomodule", "crossorigin"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    // `<style>` is kept only transiently — `rewriteAssetUrls` pulls its text content out into
    // `cssSource` and strips the tag before anything is persisted or rendered, so its content
    // never reaches the page as live, attacker-controlled CSS on its own.
    allowVulnerableTags: true,
  });
}
