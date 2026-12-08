/* ============================================================================
   PHOTOS
   The Photos tab: a ruled notebook. Each spread has two rows (photo + its paragraph) that zig-zag across the pages.
   ============================================================================ */

// ---- PHOTOS data -----------------------------------------------------------
// Entries fill the notebook in order, PHOTOS_PER_SPREAD per spread. Each entry is one ROW across the two pages and the rows zig-zag:
//   row 1: photo on the left page, its paragraph on the right page
//   row 2: paragraph on the left page, photo on the right page
//   fields: title, image, date (OPTIONAL date taken, e.g. "10-21-26"), text (string or list of paragraphs; supports **bold**, ==highlight==, *cursive*)
// On phones the pages become one column: photo, its paragraph, next photo, its paragraph.
// Visitors turn pages with the buttons or the left / right arrow keys.
const PHOTOS_PER_SPREAD = 2;   // photos per spread = rows across the two pages. 2 fits the screen best.
const PHOTOS = [
  {
    title: "Market Market",
    image: "img/photos/1.webp",
    date: "10-21-26",
    text: "*Picture of Market Market from my base.*",
  },
  {
    title: "Nimi 1v1",
    image: "img/photos/2.webp",
    date: "10-22-26",
    text: "*Fighting the strongest player in the server.*",
  },
  {
    title: "Assungk",
    image: "img/photos/3.webp",
    date: "10-22-26",
    text: "*A cute couple.*",
  },
  {
    title: "BASIL Stall",
    image: "img/photos/4.webp",
    date: "10-22-26",
    text: "*First set of supplies for sale. (business wasn't booming)*",
  },
  {
    title: "Klye",
    image: "img/photos/5.webp",
    date: "10-23-26",
    text: "*He looked so lost.*",
  },
  {
    title: "Olibears",
    image: "img/photos/6.webp",
    date: "10-23-26",
    text: "*Olibears and his medieval fantasy weapon (real).*",
  },
];

// ---- Photo notebook code ---------------------------------------------------
const photoBook = { spread: 0 };   // which spread is open (0 = the first)
const photoSpreadCount = () => Math.ceil(PHOTOS.length / PHOTOS_PER_SPREAD);

// The empty notebook (spread + Previous / Next buttons). showPhotoSpread() fills it.
function renderPhotoBook() {
  if (!PHOTOS.length) return `<p class="empty">No photos yet.</p>`;
  const total = photoSpreadCount();   // the "Page 1" label is a menu: pick a page to jump to it
  const options = Array.from({ length: total }, (_, i) => `<option value="${i}">Page ${i + 1}</option>`).join("");
  return `
  <div class="notebook">
    <div class="nb-spread" id="photo-spread" aria-live="polite"></div>
    <div class="nb-nav">
      <button class="btn nb-turn" type="button" data-photo-turn="-1" aria-label="Previous page"><span aria-hidden="true">&larr;</span><span class="nb-word" aria-hidden="true"> Previous</span></button>
      <label class="nb-count"><span class="sr">Jump to page</span><select id="photo-jump">${options}</select></label>
      <button class="btn nb-turn" type="button" data-photo-turn="1" aria-label="Next page"><span class="nb-word" aria-hidden="true">Next </span><span aria-hidden="true">&rarr;</span></button>
    </div>
  </div>`;
}

// One photo with its title label (click the photo to enlarge it). `order` = its place in the phone layout (photo, text, photo, text...).
const photoBand = (g, order) => {
  const p = PHOTOS[g];
  return `
    <div class="nb-band nb-pic${order > 1 ? " nb-lower" : ""}" style="order:${order}">
      <div class="photo"><button class="zoom" type="button" data-open="photo" data-key="${g}" aria-haspopup="dialog" aria-label="Enlarge photo: ${esc(p.title)}" disabled><div class="shot-frame"><img src="${esc(cardImg(p, "photos", p.title))}" alt="${esc(p.title)}" onload="this.parentNode.classList.add('has-img'); this.closest('button').disabled = false" onerror="this.remove()"></div></button></div>
      <p class="nb-title"><span>${esc(p.title)}</span></p>
    </div>`;
};
// The optional date and paragraph(s) of one photo, written on the ruled lines.
const textBand = (g, order) => {
  const p = PHOTOS[g];
  return `<div class="nb-band nb-text${order > 1 ? " nb-lower" : ""}" style="order:${order}">${p.date ? `<time class="nb-date">${esc(p.date)}</time>` : ""}${toParas(p.text)}</div>`;
};

// Draws the open spread. dir: 1 = turned forward, -1 = turned back (plays the page-turn), 0 = first draw.
function showPhotoSpread(dir = 0) {
  const el = $("photo-spread");
  if (!el) return;
  const s = photoBook.spread, first = s * PHOTOS_PER_SPREAD;
  const left = [], right = [];
  for (let g = first, row = 0; g < Math.min(first + PHOTOS_PER_SPREAD, PHOTOS.length); g++, row++) {
    const pic = photoBand(g, row * 2), text = textBand(g, row * 2 + 1);
    if (row % 2 === 0) { left.push(pic); right.push(text); }   // even rows: photo left, paragraph right
    else { left.push(text); right.push(pic); }                  // odd rows: the other way round
  }
  el.innerHTML = `
    <div class="nb-page nb-left">${left.join("")}</div>
    <div class="nb-page nb-right">${right.join("")}</div>`;
  el.classList.remove("turn-next", "turn-prev");
  if (dir) { void el.offsetWidth; el.classList.add(dir > 0 ? "turn-next" : "turn-prev"); }
  $("photo-jump").value = String(s);   // one spread = one page; the menu between the buttons shows which one is open
  const buttons = [...main.querySelectorAll("[data-photo-turn]")];
  buttons.forEach((b) => { b.disabled = Number(b.dataset.photoTurn) < 0 ? s === 0 : s === photoSpreadCount() - 1; });
  if (document.activeElement?.disabled) buttons.find((b) => !b.disabled)?.focus();   // keep keyboard focus on a working button
}

// Jump straight to a page (spread) number, 0 = the first. Plays the page-turn in the right direction.
function jumpPhotoPage(target) {
  const to = Math.max(0, Math.min(photoSpreadCount() - 1, Number(target) || 0));
  if (to === photoBook.spread) return;
  const dir = to > photoBook.spread ? 1 : -1;
  photoBook.spread = to;
  showPhotoSpread(dir);
}

// Turn one spread forward (1) or back (-1). Does nothing past the first or last spread.
function turnPhotoPage(dir) {
  const next = photoBook.spread + dir;
  if (next < 0 || next >= photoSpreadCount()) return;
  photoBook.spread = next;
  showPhotoSpread(dir);
}

function photoPopup(key) {
  const p = PHOTOS[Number(key)];
  if (!p) return "";
  // Just the picture, zoomed. No title, no X: click the picture, click outside it, or press Esc to close.
  // (The title is kept for screen readers only.)
  return `<h3 id="modal-title" class="sr">${esc(p.title)}</h3><img class="lb-img" data-close src="${esc(cardImg(p, "photos", p.title))}" alt="${esc(p.title)}">`;
}
