// The page: start screen, editor, pointer handling, send. Logic lives in the tested modules.
import { Document, PALETTE, DEFAULT_WIDTH, fitPixelBudget } from './model.js';
import { ViewTransform, bounds, scaledWidth } from './geometry.js';
import { ToolController } from './tools.js';
import { GestureRouter } from './gestures.js';
import { drawShapes, exportBlob } from './render.js';
import { icon } from './icons.js';
import { t, isHebrew } from './i18n.js';

export const VERSION = '1.0';
const $ = (id) => document.getElementById(id);
const TOOLS = ['select', 'pen', 'highlight', 'line', 'arrow', 'doubleArrow', 'rect', 'ellipse', 'step', 'text', 'blur', 'eraser'];

const state = {
  picture: null, doc: null, ctl: null, view: null, minScale: 1, router: new GestureRouter(),
  tool: 'pen', colorIndex: 0, width: DEFAULT_WIDTH, penOnly: false, penSeen: false, busy: false,
  pointers: new Map(), // id -> {x, y, isPen, pressed}
  hover: null, dirty: true,
};

// ---------- Start page ----------
document.documentElement.lang = isHebrew ? 'he' : 'en';
document.documentElement.dir = isHebrew ? 'rtl' : 'ltr';
$('tagline').textContent = t.tagline;
$('openBtn').innerHTML = icon('gallery') + `<span>${t.open}</span>`;
$('hint').textContent = t.hint;
$('aboutBtn').innerHTML = icon('info', 18) + `<span>${t.about}</span>`;
$('credit').textContent = t.developedBy;
const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (iOS && !standalone) { $('install').textContent = t.install; $('install').hidden = false; }

$('openBtn').onclick = () => $('file').click();
$('aboutBtn').onclick = () => showSheet(`
  <img src="icons/logo.png" width="72" height="72" alt="" style="margin:0 auto">
  <h2>ZoomX</h2><p>${t.aboutText}</p>
  <p><b>${t.developedBy}</b><br>${t.copyright}<br>${t.version} ${VERSION}</p>
  <div class="buttons"><button class="secondary" data-close>${t.close}</button></div>`);
$('file').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) openFile(f); };
// A computer: paste a screenshot (Ctrl+V) or drop a picture on the page.
window.addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/')); if (f) openFile(f); });
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => { e.preventDefault(); const f = e.dataTransfer?.files?.[0]; if (f) openFile(f); });
// Stop Safari's own page zoom on pinch.
document.addEventListener('gesturestart', (e) => e.preventDefault());

async function openFile(file) {
  if (file.type && !file.type.startsWith('image/')) return toast(t.notPicture);
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode(); // Safari turns photos upright (EXIF) for <img>.
    const size = fitPixelBudget(img.naturalWidth, img.naturalHeight);
    const c = document.createElement('canvas');
    c.width = size.width; c.height = size.height;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, size.width, size.height);
    startEditing(c);
  } catch {
    toast(t.openFailed);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ---------- Editor ----------
const canvas = $('view'), vctx = canvas.getContext('2d');

function startEditing(picture) {
  if (state.picture) state.picture.width = 0; // let the old picture go (iPhone canvas memory)
  state.picture = picture;
  state.doc = new Document();
  state.ctl = new ToolController(state.doc);
  state.ctl.imageWidth = picture.width;
  state.ctl.onTextRequested = askText;
  applyStyle();
  $('start').hidden = true; $('editor').hidden = false;
  fit();
  refreshUi();
}

function fit() {
  const r = $('stage').getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
  if (!state.picture) return;
  const pad = 12;
  state.view = ViewTransform.fit(state.picture.width, state.picture.height, Math.max(1, r.width - 2 * pad), Math.max(1, r.height - 2 * pad)).pannedBy(pad, pad);
  state.minScale = state.view.scale;
  state.ctl?.cancel();
  invalidate();
}
new ResizeObserver(() => { if (!$('editor').hidden) fit(); }).observe($('stage'));

function invalidate() {
  if (state.dirty) return;
  state.dirty = true;
  requestAnimationFrame(paint);
}
state.dirty = false;

function paint() {
  state.dirty = false;
  const { picture, view, ctl } = state;
  if (!picture || !view) return;
  const dpr = canvas.width / canvas.clientWidth || 1;
  vctx.setTransform(1, 0, 0, 1, 0, 0);
  vctx.clearRect(0, 0, canvas.width, canvas.height);
  vctx.setTransform(dpr * view.scale, 0, 0, dpr * view.scale, dpr * view.offsetX, dpr * view.offsetY);
  vctx.shadowColor = 'rgba(20,24,52,.25)'; vctx.shadowBlur = 18 / view.scale;
  vctx.drawImage(picture, 0, 0);
  vctx.shadowColor = 'transparent';
  drawShapes(vctx, picture, state.doc.shapes, ctl.preview, ctl.erasing, ctl.hidden);
  vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // The picked shape (or where it is being dragged): a dashed frame.
  const picked = ctl.hidden ? (ctl.preview ?? ctl.selected) : ctl.selected;
  if (picked) {
    const [l, tp, r, b] = bounds(picked, picture.width);
    const a = view.toView({ x: l, y: tp }), z = view.toView({ x: r, y: b }), pad = 8;
    vctx.lineWidth = 4; vctx.strokeStyle = '#fff'; vctx.setLineDash([]);
    vctx.strokeRect(a.x - pad, a.y - pad, z.x - a.x + 2 * pad, z.y - a.y + 2 * pad);
    vctx.lineWidth = 2.5; vctx.strokeStyle = '#0EA5E9'; vctx.setLineDash([10, 7]);
    vctx.strokeRect(a.x - pad, a.y - pad, z.x - a.x + 2 * pad, z.y - a.y + 2 * pad);
    vctx.setLineDash([]);
  }
  // The Pencil hovering over the screen (iPad): a dot of the pen's color and size.
  if (state.hover) {
    const r = Math.max(3, scaledWidth(state.width, picture.width) * view.scale / 2);
    vctx.beginPath(); vctx.arc(state.hover.x, state.hover.y, r, 0, Math.PI * 2);
    vctx.fillStyle = PALETTE[state.colorIndex]; vctx.globalAlpha = 0.7; vctx.fill(); vctx.globalAlpha = 1;
    vctx.lineWidth = 1.5; vctx.strokeStyle = '#fff'; vctx.stroke();
  }
  positionSelectionActions();
}

/** Keeps part of the picture on the screen after a pan or zoom, so it cannot be lost. */
function clampView() {
  if (!state.view || !state.picture) return;
  state.view = state.view.clampedTo(state.picture.width, state.picture.height, canvas.clientWidth, canvas.clientHeight, 80);
}

// ---------- Pointers ----------
const local = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

function onPointer(e) {
  if (!state.picture) return;
  const isPen = e.pointerType === 'pen';
  const known = state.pointers.get(e.pointerId);
  if (e.type === 'pointermove' && isPen && e.buttons === 0) { state.hover = local(e); invalidate(); return; }
  if (e.type === 'pointerleave' || e.type === 'pointerout') { if (isPen) { state.hover = null; invalidate(); } return; }
  if (e.type === 'pointermove' && !known) return;
  e.preventDefault();

  const pressed = e.type === 'pointerdown' || (e.type === 'pointermove' && !!known?.pressed);
  const wasPressed = !!known?.pressed;
  if (e.type === 'pointerdown') try { canvas.setPointerCapture(e.pointerId); } catch { /* not a real pointer */ }
  const prev = new Map([...state.pointers].map(([id, p]) => [id, { ...p }]));
  const pos = local(e);
  state.pointers.set(e.pointerId, { ...pos, isPen, pressed });

  const touches = [...state.pointers].map(([id, p]) => ({
    id, isPen: p.isPen, pressed: id === e.pointerId ? pressed : p.pressed, wasPressed: id === e.pointerId ? wasPressed : p.pressed,
  }));
  state.ctl.tapTolerance = 8 / state.view.scale;
  state.router.penOnly = state.penOnly;
  const route = state.router.route(touches);
  const img = (p) => state.view.toImage(p);
  const pressure = isPen ? (e.pressure || 0.5) : 1;

  switch (route.type) {
    case 'navigate': navigate(prev); break;
    case 'cancelAndNavigate': state.ctl.cancel(); break;
    case 'down':
      if (route.cancel) state.ctl.cancel();
      if (route.id === e.pointerId) {
        if (isPen && !state.penSeen) { state.penSeen = true; setPenOnly(true); }
        state.hover = null;
        state.ctl.down(img(pos), pressure, false, isPen);
      }
      break;
    case 'move':
      if (route.id === e.pointerId) {
        // Apple Pencil sends extra points between frames: use them all for a smooth line.
        const events = e.getCoalescedEvents?.() || [e];
        for (const ce of events.length ? events : [e]) state.ctl.move(img(local(ce)), isPen ? (ce.pressure || 0.5) : 1);
      }
      break;
    case 'up':
      if (route.id === e.pointerId && e.type !== 'pointercancel') state.ctl.up(img(pos), pressure);
      else state.ctl.cancel();
      break;
  }
  if (!pressed) state.pointers.delete(e.pointerId);
  clampView();
  refreshUi();
  invalidate();
}

/** Two fingers move and zoom; one finger moves (Pencil-only mode). */
function navigate(prev) {
  const fingers = [...state.pointers].filter(([id, p]) => p.pressed && !p.isPen && prev.get(id)?.pressed);
  if (!fingers.length) return;
  if (fingers.length === 1) {
    const [id, p] = fingers[0], q = prev.get(id);
    state.view = state.view.pannedBy(p.x - q.x, p.y - q.y);
    return;
  }
  const [[ia, a], [ib, b]] = fingers, pa = prev.get(ia), pb = prev.get(ib);
  const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, pc = { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 };
  const d = Math.hypot(a.x - b.x, a.y - b.y), pd = Math.hypot(pa.x - pb.x, pa.y - pb.y);
  let v = state.view.pannedBy(c.x - pc.x, c.y - pc.y);
  if (pd > 0) v = v.zoomedBy(d / pd, c, state.minScale);
  state.view = v;
}

for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(type, onPointer);
// A mouse wheel or trackpad zooms (computers).
canvas.addEventListener('wheel', (e) => {
  if (!state.view) return;
  e.preventDefault();
  state.view = state.view.zoomedBy(Math.exp(-e.deltaY / 300), local(e), state.minScale);
  clampView();
  invalidate();
}, { passive: false });

// ---------- Toolbar ----------
function buildToolbar() {
  $('tools').innerHTML = TOOLS.map((k) => `<button class="tool" data-tool="${k}" title="${t[k]}" aria-label="${t[k]}">${icon(k)}</button>`).join('');
  $('tools').onclick = (e) => { const b = e.target.closest('[data-tool]'); if (b) selectTool(b.dataset.tool); };
  $('colors').innerHTML = PALETTE.map((c, i) => `<button class="color" data-i="${i}" style="background:${c}" aria-label="${c}"></button>`).join('');
  $('colors').onclick = (e) => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    state.colorIndex = +b.dataset.i;
    if (['eraser', 'blur', 'select'].includes(state.tool)) selectTool('pen'); else { applyStyle(); refreshUi(); }
  };
  $('widthLabel').textContent = t.width;
  $('width').oninput = (e) => { state.width = +e.target.value; applyStyle(); refreshUi(); };
  $('penOnly').onclick = () => setPenOnly(!state.penOnly);
  $('backBtn').innerHTML = icon('back'); $('backBtn').title = t.back;
  $('undoBtn').innerHTML = icon('undo'); $('undoBtn').title = t.undo;
  $('redoBtn').innerHTML = icon('redo'); $('redoBtn').title = t.redo;
  $('clearBtn').innerHTML = icon('clear'); $('clearBtn').title = t.clear;
  $('sendBtn').innerHTML = icon('send', 20) + `<span>${t.send}</span>`;
  $('undoBtn').onclick = () => { if (state.doc.undo()) afterHistory(); };
  $('redoBtn').onclick = () => { if (state.doc.redo()) afterHistory(); };
  $('clearBtn').onclick = () => { state.doc.clear(); afterHistory(); };
  $('backBtn').onclick = leave;
  $('sendBtn').onclick = send;
  $('selActions').innerHTML =
    `<button data-act="copy" style="background:var(--violet)">${icon('copy', 20)}<span>${t.copy}</span></button>` +
    `<button data-act="delete" style="background:var(--danger)">${icon('clear', 20)}<span>${t.delete}</span></button>`;
  $('selActions').onclick = (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'copy') state.ctl.copySelected(); else state.ctl.deleteSelected();
    refreshUi(); invalidate();
  };
}

function selectTool(k) {
  state.tool = k;
  if (k !== 'select') state.ctl?.deselect();
  applyStyle(); refreshUi(); invalidate();
}
function setPenOnly(on) { state.penOnly = on; refreshUi(); }
function applyStyle() {
  if (!state.ctl) return;
  state.ctl.tool = state.tool;
  state.ctl.style = { color: PALETTE[state.colorIndex], width: state.width };
}
function afterHistory() { state.ctl.dropStaleSelection(); refreshUi(); invalidate(); }

function refreshUi() {
  for (const b of $('tools').children) b.classList.toggle('on', b.dataset.tool === state.tool);
  for (const b of $('colors').children) b.classList.toggle('on', +b.dataset.i === state.colorIndex);
  const d = Math.max(4, Math.min(26, state.width * 0.65));
  $('widthDot').innerHTML = `<i style="width:${d}px;height:${d}px;color:${PALETTE[state.colorIndex]}"></i>`;
  $('penOnly').className = 'chip' + (state.penOnly ? ' on' : '');
  $('penOnly').innerHTML = icon('pencil', 18) + `<span>${t.penOnly}</span>`;
  if (state.doc) {
    $('undoBtn').disabled = !state.doc.canUndo;
    $('redoBtn').disabled = !state.doc.canRedo;
    $('clearBtn').disabled = state.doc.shapes.length === 0;
  }
  $('sendBtn').disabled = state.busy;
  $('selActions').hidden = !(state.tool === 'select' && state.ctl?.selected);
}

function positionSelectionActions() {
  const bar = $('selActions');
  if (bar.hidden) return;
  bar.style.bottom = `${$('editor').getBoundingClientRect().bottom - $('stage').getBoundingClientRect().bottom + 14}px`;
}

// Desktop keys: Ctrl+Z / Ctrl+Y, Delete for the picked shape.
window.addEventListener('keydown', (e) => {
  if ($('editor').hidden || !$('sheet').hidden) return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); (e.shiftKey ? state.doc.redo() : state.doc.undo()) && afterHistory(); }
  else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); state.doc.redo() && afterHistory(); }
  else if ((k === 'delete' || k === 'backspace') && state.ctl.selected) { state.ctl.deleteSelected(); refreshUi(); invalidate(); }
});

// ---------- Text ----------
function askText(at) {
  showSheet(`<input type="text" id="textIn" placeholder="${t.textHint}" dir="auto" enterkeyhint="done">
    <div class="buttons"><button class="secondary" data-close>${t.cancel}</button><button class="primary" id="textOk">${t.ok}</button></div>`);
  const input = $('textIn');
  const commit = () => { state.ctl.commitText(at, input.value); hideSheet(); refreshUi(); invalidate(); };
  $('textOk').onclick = commit;
  input.onkeydown = (e) => { if (e.key === 'Enter') commit(); };
  input.focus(); // still inside the tap, so iPhone opens the keyboard
}

// ---------- Send ----------
// Safari only opens the Share menu straight from a tap, so the picture is prepared first and a second tap sends it.
async function send() {
  if (state.busy || !state.picture) return;
  state.busy = true; refreshUi();
  showSheet(`<h2>${t.preparing}</h2><div class="spinner"></div>`, false);
  let file;
  try {
    const blob = await exportBlob(state.picture, state.doc.shapes);
    const stamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
    file = new File([blob], `ZoomX-${stamp}.png`, { type: 'image/png' });
  } catch {
    state.busy = false; refreshUi(); hideSheet(); toast(t.exportFailed); return;
  }
  state.busy = false; refreshUi();
  const url = URL.createObjectURL(file);
  const canShare = !!navigator.canShare?.({ files: [file] });
  showSheet(`<h2>${t.ready}</h2>
    <img src="${url}" alt="" style="max-height:34vh;max-width:100%;object-fit:contain;border-radius:12px;margin:0 auto;box-shadow:0 4px 16px rgba(0,0,0,.15)">
    ${canShare ? `<p>${t.shareTip}</p>` : ''}
    <div class="buttons">
      ${canShare ? `<button class="primary" id="shareNow">${icon('send', 20)}<span>${t.shareNow}</span></button>` : ''}
      <a class="secondary" href="${url}" download="${file.name}">${t.download}</a>
      <button class="secondary" data-close>${t.close}</button>
    </div>`, true, () => URL.revokeObjectURL(url));
  if (canShare) $('shareNow').onclick = () => navigator.share({ files: [file] }).catch(() => {});
}

// ---------- Leaving ----------
function leave() {
  if (!state.doc?.shapes.length) return closeEditor();
  showSheet(`<h2>${t.discardTitle}</h2><p>${t.discardText}</p>
    <div class="buttons"><button class="secondary" data-close>${t.cancel}</button><button class="danger" id="leaveOk">${t.discard}</button></div>`);
  $('leaveOk').onclick = () => { hideSheet(); closeEditor(); };
}
function closeEditor() {
  $('editor').hidden = true; $('start').hidden = false;
  if (state.picture) state.picture.width = 0;
  state.picture = null; state.doc = null; state.ctl = null; state.pointers.clear();
}

// ---------- Sheets and messages ----------
let onSheetClosed = null;
function showSheet(html, closable = true, onClose = null) {
  onSheetClosed?.(); onSheetClosed = onClose;
  const back = $('sheet');
  back.firstElementChild.innerHTML = html;
  back.hidden = false;
  let pressedBack = false;
  back.onpointerdown = (e) => { pressedBack = e.target === back; };
  back.onclick = (e) => {
    if (!closable) return;
    if (e.target.closest('[data-close]') || (e.target === back && pressedBack)) hideSheet();
    pressedBack = false;
  };
}
function hideSheet() { $('sheet').hidden = true; onSheetClosed?.(); onSheetClosed = null; }
let toastTimer;
function toast(msg) {
  const el = $('toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

buildToolbar();
refreshUi();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then((r) => r.update()).catch(() => {});
  // A new version took over: reload once while on the start page; while editing, the next start gets it.
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && $('editor').hidden) location.reload(); });
}
