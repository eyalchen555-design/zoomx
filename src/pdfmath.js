// Sizes, names and placement for PDF pages (plain math, tested with Node). Same numbers as ZoomX Android PdfMath.kt.

/** About 200 dpi; a page is never drawn larger than MAX_SIDE pixels on its long side (iPhone memory). */
export const SCALE = 200 / 72, MAX_SIDE = 2400;

/** The picture size (pixels) a page shown w×h points is drawn at. */
export function pixelSize(w, h) {
  const s = Math.min(SCALE, MAX_SIDE / Math.max(1, w, h));
  return { width: Math.max(1, Math.round(w * s)), height: Math.max(1, Math.round(h * s)) };
}

/** The file name without its folder and ".pdf", safe to use in a new file's name. */
export function baseName(name) {
  const base = name.split(/[\/]/).pop().replace(/\.pdf$/i, '');
  const safe = base.replace(/[\/:*?"<>|\n\r]/g, '_').trim();
  return (safe || 'document').slice(0, 80);
}

/**
 * pdf-lib drawImage options that lay a picture drawn as the page is shown (turned clockwise by the page's /Rotate)
 * exactly over the page box {x, y, width, height} (PDF units, y up). pdf-lib turns counter-clockwise about (x, y).
 */
export function overlayPlacement(rotate, box) {
  const r = (((rotate % 360) + 360) % 360), { x, y, width: w, height: h } = box;
  switch (r) {
    case 90: return { x: x + w, y, width: h, height: w, rotate: 90 };
    case 180: return { x: x + w, y: y + h, width: w, height: h, rotate: 180 };
    case 270: return { x, y: y + h, width: h, height: w, rotate: 270 };
    default: return { x, y, width: w, height: h, rotate: 0 };
  }
}
