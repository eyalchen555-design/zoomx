// Hebrew when the phone is in Hebrew, otherwise English.
const he = {
  tagline: 'מסמנים על המסך ושולחים הלאה', open: 'פתיחת תמונה',
  hint: 'מצלמים מסך, פותחים כאן את ZoomX ובוחרים את התמונה', install: 'להתקנה באייפון: ב־Safari לוחצים שיתוף ← "הוספה למסך הבית"',
  about: 'אודות', aboutText: 'מסמנים על צילומי מסך ותמונות חיצים, הדגשות, מספרים, טקסט וטשטוש, ושולחים הלאה. התמונות לא יוצאות מהמכשיר.',
  developedBy: 'פותח על ידי אייל חן', copyright: '© 2026 אייל חן', version: 'גרסה',
  openFailed: 'לא ניתן לפתוח את התמונה', notPicture: 'הקובץ אינו תמונה',
  select: 'בחירה', pen: 'עט', highlight: 'מרקר', line: 'קו', arrow: 'חץ', doubleArrow: 'חץ כפול', rect: 'מלבן',
  ellipse: 'אליפסה', step: 'מספרי שלבים', text: 'טקסט', blur: 'טשטוש', eraser: 'מחק', clear: 'ניקוי הכול',
  width: 'עובי', penOnly: 'עט בלבד', textHint: 'הקלידו כאן', ok: 'אישור', cancel: 'ביטול', back: 'חזרה',
  undo: 'ביטול פעולה', redo: 'חזרה על פעולה', send: 'שליחה', copy: 'העתקה', delete: 'מחיקה',
  preparing: 'מכין את התמונה…', ready: 'התמונה מוכנה', shareNow: 'שליחה / שמירה', download: 'הורדת התמונה',
  shareTip: 'בתפריט שבא: ווטסאפ, מייל, או "שמירת תמונה" לתמונות', exportFailed: 'לא ניתן להכין את התמונה',
  discardTitle: 'לצאת מהציור?', discardText: 'מה שציירתם על התמונה הזאת יימחק.', discard: 'יציאה',
  close: 'סגירה',
};
const en = {
  tagline: 'Mark up the screen and send it on', open: 'Open picture',
  hint: 'Take a screenshot, open ZoomX here and pick the picture', install: 'To install on iPhone: in Safari tap Share → "Add to Home Screen"',
  about: 'About', aboutText: 'Mark up screenshots and photos with arrows, highlights, numbers, text and blur, then send them on. Pictures never leave your device.',
  developedBy: 'Developed by Eyal Chen', copyright: '© 2026 Eyal Chen', version: 'Version',
  openFailed: 'Could not open the picture', notPicture: 'That file is not a picture',
  select: 'Select', pen: 'Pen', highlight: 'Highlighter', line: 'Line', arrow: 'Arrow', doubleArrow: 'Double arrow', rect: 'Rectangle',
  ellipse: 'Ellipse', step: 'Step numbers', text: 'Text', blur: 'Blur', eraser: 'Eraser', clear: 'Clear all',
  width: 'Width', penOnly: 'Pencil only', textHint: 'Type here', ok: 'OK', cancel: 'Cancel', back: 'Back',
  undo: 'Undo', redo: 'Redo', send: 'Send', copy: 'Copy', delete: 'Delete',
  preparing: 'Preparing the picture…', ready: 'The picture is ready', shareNow: 'Send / Save', download: 'Download the picture',
  shareTip: 'In the menu: WhatsApp, Mail, or "Save Image" to Photos', exportFailed: 'Could not prepare the picture',
  discardTitle: 'Leave this drawing?', discardText: 'What you drew on this picture will be lost.', discard: 'Leave',
  close: 'Close',
};

const lang = (navigator.languages?.[0] || navigator.language || 'en').toLowerCase();
export const isHebrew = lang.startsWith('he') || lang.startsWith('iw');
export const t = isHebrew ? he : en;
