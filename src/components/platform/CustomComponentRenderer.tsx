"use client";

import { useEffect, useRef } from "react";

/** `:root` dan elemen `html`/`body` tidak match apa pun di dalam Shadow DOM (tidak ada elemen
 * `<html>`/`<body>` sungguhan di sana) — jadi custom property (`--warna`, dst) dan base style
 * (font/background) yang nyaris selalu dideklarasikan lewat selector itu di template modern akan
 * diam-diam tidak berlaku sama sekali, bikin preview terlihat "polos"/berantakan dibanding
 * aslinya. `:host` adalah padanan yang benar untuk root shadow tree, jadi selector itu di-redirect
 * ke sana sebelum di-inject. */
function scopeCssForShadowDom(css: string): string {
  let scoped = css.replace(/:root\b/g, ":host");
  scoped = scoped.replace(/(^|[\s,{}])(?:html|body)\b(?![-\w])/g, "$1:host");
  return scoped;
}

/** Elemen `<script>` yang masuk lewat `innerHTML` diparse jadi markup inert — browser sengaja
 * tidak pernah menjalankannya lewat jalur itu. Bikin ulang tiap `<script>` sebagai elemen baru
 * (attribute + isi disalin apa adanya) lalu ganti yang lama supaya benar-benar dieksekusi —
 * dibutuhkan template yang bergantung pada JS (Tailwind Play CDN, carousel/tab/animasi). Catatan:
 * script tetap berjalan di Shadow DOM yang sama dengan konten sekitarnya secara eksekusi (bukan
 * sandbox penuh), tapi query berbasis `document.querySelector` di script lama tidak akan
 * menemukan elemen di dalam shadow tree ini — batasan bawaan Shadow DOM, bukan bug di sini. */
function executeInjectedScripts(root: ShadowRoot) {
  for (const oldScript of Array.from(root.querySelectorAll("script"))) {
    const newScript = document.createElement("script");
    for (const attr of Array.from(oldScript.attributes)) {
      newScript.setAttribute(attr.name, attr.value);
    }
    newScript.textContent = oldScript.textContent;
    oldScript.replaceWith(newScript);
  }
}

/** Render HTML/CSS hasil upload template apa adanya lewat Shadow DOM, supaya styling asli
 * template terisolasi dari Tailwind/reset global aplikasi (dan sebaliknya). Browser-only API —
 * komponen ini SELALU client-side dan baru menyuntik konten di `useEffect`, jadi section custom
 * tampil kosong sampai hydration selesai. Cuma leaf ini yang client-side; header/section lain di
 * sekitarnya tetap server-rendered seperti biasa. */
export function CustomComponentRenderer({ html, css }: { html: string; css: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const shadowRoot = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    shadowRoot.innerHTML = `<style>${scopeCssForShadowDom(css)}</style>${html}`;
    executeInjectedScripts(shadowRoot);

    return () => {
      shadowRoot.innerHTML = "";
    };
  }, [html, css]);

  return <div ref={hostRef} />;
}
