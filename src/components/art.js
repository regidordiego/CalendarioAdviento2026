import { heroPhoto } from "../data/photos.js";
import { assetUrl, escapeHtml as e } from "../lib/html.js";
const paths = {
  heart:
    '<path d="M24 39S6 29 6 17a10 10 0 0 1 18-6 10 10 0 0 1 18 6c0 12-18 22-18 22Z"/>',
  star: '<path d="m24 4 4 14 14 6-14 5-4 15-5-15L5 24l14-6Z"/><path d="m39 3 1 5 5 1-5 2-1 5-2-5-5-2 5-1Z"/>',
  gift: '<path d="M7 21h34v20H7zM4 14h40v7H4zM24 14v27M24 14C4 14 10-1 20 7l4 7Zm0 0C44 14 38-1 28 7l-4 7Z"/>',
  sprig:
    '<path d="M11 42 34 5M21 27C3 27 3 15 11 17c5 1 9 7 10 10Zm5-8C12 18 15 6 21 10c4 2 5 6 5 9Zm-8 15c17 3 22-8 15-8-6 0-11 4-15 8Zm11-20c13 2 17-7 11-7-4 0-8 3-11 7Z"/>',
  lock: '<rect x="12" y="22" width="24" height="20" rx="3"/><path d="M17 22v-8a7 7 0 0 1 14 0v8M24 30v5"/>',
  check: '<path d="m10 24 9 9 20-21"/>',
  envelope:
    '<rect x="5" y="11" width="38" height="28" rx="2"/><path d="m5 12 19 16 19-16M5 39l13-16M43 39 30 23"/>',
  home: '<path d="m5 22 19-17 19 17M11 17v26h26V17M20 43V29h9v14"/><path d="M22 18h4"/>',
  bow: '<path d="M24 21C5-2-3 21 24 21Zm0 0C43-2 51 21 24 21ZM24 21 12 44l-2-9-8 1 17-15M24 21l12 23 2-9 8 1-17-15"/>',
};
export function icon(name, className = "") {
  return `<svg class="icon ${className}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.star}</svg>`;
}
export function heroArt() {
  const base = assetUrl("assets/illustrations/diciembre");
  return `<figure class="cover-print">
    <img class="cover-still" src="${e(base)}.webp" srcset="${e(base)}-small.webp 640w, ${e(base)}.webp 1254w" sizes="(max-width: 760px) 95vw, 48vw" width="1254" height="1254" fetchpriority="high" alt="Sobre de papel burdeos con sello de lacre y una etiqueta atada con una cinta de seda.">
    ${heroPhoto.src ? `<img class="keepsake-photo" src="${e(assetUrl(heroPhoto.src))}" alt="${e(heroPhoto.alt)}">` : ""}
  </figure>`;
}
export function cordobaArt() {
  return `<svg class="cordoba-art" viewBox="0 0 440 140" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M20 125h400M35 125V65h370v60M48 65V43h18v22M374 65V43h18v22M53 43V19h8v24M379 43V19h8v24M212 65V27h17v38M218 27V9h5v18"/>${[76, 133, 190, 247, 304, 361].map((x) => `<path d="M${x - 16} 125V96a20 20 0 1 1 32 0v29M${x - 11} 125v-28a14 14 0 1 1 22 0v28"/>`).join("")}<path d="M25 133c75-8 118 8 195 0s128 8 195 0"/><circle cx="310" cy="25" r="10"/><path d="m140 13 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/></svg>`;
}
