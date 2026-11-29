import { vouchers } from "../data/calendar.js";
import { galleryPhotos } from "../data/photos.js";
import { labels } from "../data/labels.js";
import { escapeHtml as e, assetUrl } from "../lib/html.js";
import { icon } from "./art.js";
import { voucherGalleryMarkup } from "./voucher-ticket.js";

export function letterMarkup(letter) {
  if (letter.placeholder || !letter.text.trim()) return "";
  return `<div class="letter-paper">${icon("envelope")}<p class="letter-text">${e(letter.text)}</p></div>`;
}
export function photoMarkup(photo) {
  return `<figure class="photo-frame">${photo.src ? `<img src="${e(assetUrl(photo.src))}" alt="${e(photo.alt)}" loading="lazy" />` : `<div class="photo-placeholder">${icon("heart")}<span>${e(labels.photoPlaceholder)}</span><small>Un instante que merece quedarse.</small></div>`}${photo.caption ? `<figcaption>${e(photo.caption)}</figcaption>` : ""}</figure>`;
}
export function couponMarkup(voucher, redeemed) {
  return `<article class="coupon ${redeemed ? "is-redeemed" : ""}"><div class="coupon-number">VALE <span>${e(voucher.id)}</span></div><div class="coupon-body"><span class="tiny-caps">UN REGALO PARA DISFRUTAR JUNTOS</span><h3>${e(voucher.title)}</h3><p>${e(voucher.description)}</p><small>${e(labels.voucherNote)}</small><div class="coupon-action" data-coupon-action="${e(voucher.id)}"><button class="text-button" data-redeem="${e(voucher.id)}">${redeemed ? e(labels.undo) : e(labels.redeem)} <span aria-hidden="true">↗</span></button>${redeemed ? `<span class="redeemed-label">${icon("check")}${e(labels.redeemed)}</span>` : ""}</div></div>${icon("heart", "coupon-heart")}</article>`;
}
export function photoStrip(photos, label) {
  if (!photos.length) return "";
  return `<div class="photo-strip" role="group" aria-label="${e(label)}" tabindex="0">${photos.map(photoMarkup).join("")}</div>`;
}

function rewardMarkup(item, state) {
  switch (item.type) {
    case "physical":
      return `${item.heartMessages
        ? `<div class="heart-keepsakes">${item.heartMessages.map((message) => `<p>${e(message)}</p>`).join("")}</div>`
        : item.scratchPhoto
        ? photoMarkup(item.scratchPhoto)
        : `<div class="parcel-tag">Nº ${String(item.day).padStart(2, "0")}</div>`}
        ${item.note ? `<p class="gift-note">${e(item.note)}</p>` : ""}`;
    case "vouchers":
      if (item.interactionType === "voucher-envelope") {
        return voucherGalleryMarkup(item.voucherIds.map(id => vouchers.find(voucher => voucher.id === id)), item.voucherCompleteText);
      }
      return `<div class="coupon-list">${item.voucherIds
        .map((id) =>
          couponMarkup(
            vouchers.find((voucher) => voucher.id === id),
            state.redeemed.includes(id),
          ),
        )
        .join("")}</div><p class="fine-print">${e(labels.voucherPhysical)}</p>`;
    case "letter":
      return letterMarkup(item.letter);
    case "memory":
      return photoStrip(galleryPhotos, "Más fotografías del recuerdo");
    case "in-person":
      return `<div class="meeting-art">${icon("sprig")}${icon("heart")}${icon("sprig")}</div><p class="gift-note">${e(item.note)}</p>`;
    case "future":
      return `<h3 class="future-title">${e(item.revealTitle)}</h3><p>${e(item.revealMessage)}</p>${letterMarkup(item.letter)}`;
    case "pending":
      return `<div class="pending-note">${icon("star")}</div>`;
    default:
      return "";
  }
}

export function contentMarkup(item, state) {
  const photo = item.image ? photoMarkup(item.image) : "";
  const memory = item.memoryText ? `<p class="gift-note">${e(item.memoryText)}</p>` : "";
  const content = photo + rewardMarkup(item, state) + memory;
  const wrapped = item.interactionType === "envelope" && content
    ? `<details class="revealed-envelope" open><summary><span class="folded-label">Desplegar el contenido</span><span class="unfolded-label">Plegar el contenido</span></summary>${content}</details>`
    : content;
  if (item.revealMode !== "after-package") return wrapped;
  return `<div class="future-scene">${icon("home")}<span>Un lugar para nosotros.</span><i class="window-light"></i></div>
    <button class="primary-button" data-reveal-future>${e(item.revealLabel)} <span aria-hidden="true">→</span></button>
    <div id="future-letter" hidden>${wrapped}</div>`;
}
