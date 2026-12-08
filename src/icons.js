// Toolbar icons: the same 24x24 path data as ZoomX Windows and Android, drawn as rounded strokes.
const PATHS = {
  select: 'M3,3 L6,3 M9,3 L12,3 M15,3 L17,3 M3,6 L3,9 M3,12 L3,15 M3,18 L3,17 M17,6 L17,9 M6,17 L9,17 M12,12 L21,15 L17,17 L15,21 Z',
  copy: 'M8,8 L20,8 L20,20 L8,20 Z M4,16 L4,4 L16,4',
  pen: 'M4,20 L8,19 L19,8 L16,5 L5,16 Z M14,6 L17,9',
  highlight: 'M3,7 L21,7 L21,17 L3,17 Z M6,12 L18,12 M6,10 L6,14 M10,10 L10,14 M14,10 L14,14',
  line: 'M5,19 L19,5',
  arrow: 'M5,19 L19,5 M10,5 L19,5 L19,14',
  doubleArrow: 'M5,19 L19,5 M10,5 L19,5 L19,14 M5,10 L5,19 L14,19',
  rect: 'M4,6 L20,6 L20,18 L4,18 Z',
  rotRect: 'M3,11 L10,4 L21,15 L14,22 Z',
  ellipse: 'M4,12 A8,6 0 1 0 20,12 A8,6 0 1 0 4,12 Z',
  step: 'M12,3 A9,9 0 1 0 12,21 A9,9 0 1 0 12,3 Z M10,9 L12.5,7.5 L12.5,16.5 M10,16.5 L15,16.5',
  text: 'M5,6 L19,6 M12,6 L12,19 M9,19 L15,19',
  blur: 'M12,5 A7,7 0 1 0 12,19 A7,7 0 1 0 12,5 Z M9,9 L9.01,9 M15,9 L15.01,9 M12,12 L12.01,12 M9,15 L9.01,15 M15,15 L15.01,15',
  eraser: 'M8,20 L3,15 L13,5 L20,12 L12,20 Z M8,10 L15,17 M8,20 L20,20',
  undo: 'M9,8 L5,12 L9,16 M5,12 L15,12 A4,4 0 0 1 15,20 L13,20',
  redo: 'M15,8 L19,12 L15,16 M19,12 L9,12 A4,4 0 0 0 9,20 L11,20',
  clear: 'M4,7 L20,7 M9,7 L9,4 L15,4 L15,7 M6,7 L7,20 L17,20 L18,7',
  save: 'M12,4 L12,15 M7,10 L12,15 L17,10 M5,20 L19,20',
  send: 'M3,11 L21,3 L13,21 L11,13 Z M11,13 L21,3',
  whatsapp: 'M12,3 A9,9 0 1 1 7.5,19.8 L3,21 L4.2,16.5 A9,9 0 0 1 12,3 Z M9,8 L10.5,8 L11.2,10 L10.2,11 C10.8,12.5 11.5,13.2 13,13.8 L14,12.8 L16,13.5 L16,15 C12,15.5 8.5,12 9,8 Z',
  share: 'M18,3 A2.5,2.5 0 1 0 18,8 A2.5,2.5 0 1 0 18,3 Z M6,9.5 A2.5,2.5 0 1 0 6,14.5 A2.5,2.5 0 1 0 6,9.5 Z M18,16 A2.5,2.5 0 1 0 18,21 A2.5,2.5 0 1 0 18,16 Z M8.2,10.8 L15.8,6.7 M8.2,13.2 L15.8,17.3',
  back: 'M15,5 L8,12 L15,19',
  gallery: 'M4,5 L20,5 L20,19 L4,19 Z M4,16 L9,11 L13,15 L16,12 L20,16 M15,9 L15.01,9',
  info: 'M12,3 A9,9 0 1 0 12,21 A9,9 0 1 0 12,3 Z M12,11 L12,16 M12,8 L12.01,8',
  pdf: 'M6,3 L14,3 L19,8 L19,21 L6,21 Z M14,3 L14,8 L19,8 M9,13 L16,13 M9,17 L14,17',
  signature: 'M3,16 C5,8 8,7 8,12 C8,17 10,18 12,13 C13,10 14,15 16,14 L21,13 M3,20 L21,20',
  next: 'M9,5 L16,12 L9,19',
  camera: 'M3,8 L7,8 L9,5 L15,5 L17,8 L21,8 L21,19 L3,19 Z M12,10 A3,3 0 1 0 12,16 A3,3 0 1 0 12,10 Z',
  edit: 'M4,20 L8,19 L19,8 L16,5 L5,16 Z M13,20 L20,20',
  pencil: 'M5,19 L7,13 L16,4 L20,8 L11,17 Z M14,6 L18,10 M5,19 L3,21',
  plus: 'M12,5 L12,19 M5,12 L19,12',
  minus: 'M5,12 L19,12',
};

export function icon(name, size = 24) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`;
}
