// Turns pointer events (in picture coordinates) into shapes. Same rules as ZoomX Android.
import { PALETTE, DEFAULT_WIDTH, shape, translated } from './model.js';
import { hits, inBounds, scaledWidth } from './geometry.js';

const MIN_STEP = 1.5, MIN_SIZE = 3, COPY_OFFSET = 40, SELECT_RADIUS = 16;

export class ToolController {
  tool = 'pen';
  style = { color: PALETTE[0], width: DEFAULT_WIDTH };
  imageWidth = 1080;
  /** A two-point shape shorter than this (picture pixels) is a tap; set from the zoom by the page. */
  tapTolerance = MIN_SIZE;
  preview = null;
  /** Shapes the eraser is touching now (drawn dimmed, removed on release). */
  erasing = new Set();
  /** The shape picked with the select tool, and the original hidden while it is dragged. */
  selected = null;
  hidden = null;
  onTextRequested = () => {};

  #start = null; #gTool = 'pen'; #gStyle = this.style; #erasingNow = false; #points = []; #pressures = [];
  #pen = false; #lastErase = null;

  constructor(doc) { this.doc = doc; }

  down(p, pressure = 1, erase = false, fromPen = pressure !== 1) {
    this.cancel();
    this.#start = p; this.#gTool = this.tool; this.#gStyle = this.style;
    if (this.tool === 'select' && !erase) { this.#selectAt(p); return; }
    this.#erasingNow = erase || this.tool === 'eraser';
    if (this.#erasingNow) { this.#eraseAt(p); return; }
    this.#pen = fromPen;
    if (this.#gTool === 'pen') { this.#points.push(p); this.#pressures.push(pressure); }
    this.#update(p);
  }

  move(p, pressure = 1) {
    const a = this.#start;
    if (!a) return;
    if (this.#gTool === 'select' && !this.#erasingNow) {
      if (this.hidden) this.preview = translated(this.hidden, p.x - a.x, p.y - a.y);
      return;
    }
    if (this.#erasingNow) { this.#eraseAt(p); return; }
    if (this.#gTool === 'pen') {
      const last = this.#points[this.#points.length - 1];
      if (Math.hypot(p.x - last.x, p.y - last.y) < MIN_STEP) return;
      this.#points.push(p); this.#pressures.push(pressure);
    }
    this.#update(p);
  }

  up(p, pressure = 1) {
    const a = this.#start;
    if (!a) return;
    const far = Math.hypot(p.x - a.x, p.y - a.y) >= Math.max(MIN_SIZE, this.tapTolerance);
    if (this.#gTool === 'select' && !this.#erasingNow) {
      if (this.hidden && far) {
        const moved = translated(this.hidden, p.x - a.x, p.y - a.y);
        this.doc.replace(this.hidden, moved); this.selected = moved;
      }
    } else if (this.#erasingNow) {
      this.#eraseAt(p); this.doc.remove([...this.erasing]);
    } else if (this.#gTool === 'pen') {
      const last = this.#points[this.#points.length - 1];
      if (p.x !== last.x || p.y !== last.y) { this.#points.push(p); this.#pressures.push(pressure); }
      this.doc.add(this.#stroke());
    } else if (this.#gTool === 'step') {
      this.doc.add(shape('step', this.#gStyle, { center: p, number: this.doc.nextStepNumber() }));
    } else if (this.#gTool === 'text') {
      this.onTextRequested(p);
    } else if (far) {
      const s = this.#twoPoint(a, p); if (s) this.doc.add(s);
    }
    this.cancel();
  }

  cancel() {
    this.#start = null; this.preview = null; this.erasing = new Set(); this.#erasingNow = false;
    this.hidden = null; this.#lastErase = null; this.#points = []; this.#pressures = [];
  }

  commitText(at, text) {
    if (text.trim()) this.doc.add(shape('text', this.style, { at, text: text.trim(), size: this.style.width * 5 }));
  }

  copySelected() {
    if (!this.selected) return;
    const d = scaledWidth(COPY_OFFSET, this.imageWidth), copy = translated(this.selected, d, d);
    this.doc.add(copy); this.selected = copy;
  }
  deleteSelected() { if (this.selected) { this.doc.remove([this.selected]); this.selected = null; } }
  deselect() { this.selected = null; }
  /** Forgets a selection that undo, redo or clear took off the picture. */
  dropStaleSelection() { if (this.selected && !this.doc.shapes.includes(this.selected)) this.selected = null; }

  #selectAt(p) {
    const r = scaledWidth(SELECT_RADIUS, this.imageWidth) + this.tapTolerance, w = this.imageWidth;
    const s = this.selected;
    if (!(s && (hits(s, p, r, w) || inBounds(s, p, w)))) this.selected = this.doc.shapes.findLast((x) => hits(x, p, r, w)) ?? null;
    this.hidden = this.selected;
  }

  #stroke() { return shape('stroke', this.#gStyle, { points: [...this.#points], pressures: this.#pen ? [...this.#pressures] : [] }); }

  #update(p) {
    const t = this.#gTool;
    if (t === 'pen') this.preview = this.#stroke();
    else if (t === 'step') this.preview = shape('step', this.#gStyle, { center: p, number: this.doc.nextStepNumber() });
    else if (t === 'text' || t === 'eraser') this.preview = null;
    else this.preview = this.#twoPoint(this.#start, p);
  }

  #twoPoint(a, b) {
    const t = this.#gTool, st = this.#gStyle;
    if (t === 'highlight') return shape('highlight', { ...st, color: st.color.slice(0, 7) + '66' }, { a, b });
    return ['line', 'arrow', 'doubleArrow', 'rect', 'ellipse', 'blur'].includes(t) ? shape(t, st, { a, b }) : null;
  }

  // Sweeps the eraser from the last point to this one, so a fast swipe does not skip shapes.
  #eraseAt(p) {
    const radius = scaledWidth(Math.max(12, this.#gStyle.width * 2), this.imageWidth);
    const from = this.#lastErase ?? p;
    const steps = Math.max(1, Math.floor(Math.hypot(p.x - from.x, p.y - from.y) / (radius / 2)));
    for (let i = 0; i <= steps; i++) {
      const q = { x: from.x + ((p.x - from.x) * i) / steps, y: from.y + ((p.y - from.y) * i) / steps };
      for (const s of this.doc.shapes) if (!this.erasing.has(s) && hits(s, q, radius, this.imageWidth)) this.erasing.add(s);
    }
    this.#lastErase = p;
  }
}
