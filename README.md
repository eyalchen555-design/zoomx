# ZoomX for iPhone (web app)

Mark up a screenshot or photo and send it on. Developed by Eyal Chen.

## התקנה באייפון
1. פותחים ב־**Safari** את כתובת האפליקציה.
2. לוחצים **שיתוף** (הריבוע עם החץ) ← **הוספה למסך הבית** ← **הוסף**.
3. אייקון ZoomX מופיע במסך הבית. אחרי הפעם הראשונה הוא עובד גם בלי אינטרנט.

## שימוש
מצלמים מסך ← פותחים את ZoomX ← **פתיחת תמונה** ← מסמנים ← **שליחה** ← **שליחה / שמירה** (ווטסאפ, מייל, או "שמירת תמונה").
כלים: בחירה (הזזה, העתקה, מחיקה), עט, מרקר, קו, חץ, חץ כפול, מלבן, אליפסה, מספרים, טקסט, טשטוש, מחק. שתי אצבעות מזיזות ומגדילות.
באייפד עם Apple Pencil: לחץ חזק יותר נותן קו עבה יותר; אחרי הנגיעה הראשונה של העט האצבעות רק מזיזות ("עט בלבד").
התמונות לא יוצאות מהמכשיר.

## Phone checklist
1. Install from Safari (Add to Home Screen); icon and name are right; opens full screen.
2. Open a screenshot; it fits the screen. Open a 48 MP photo; it opens upright.
3. Each tool draws; undo/redo/clear; colors and width.
4. Text: the box opens with the keyboard; Hebrew is drawn right-to-left.
5. Two fingers pan/zoom; the picture cannot be flung off screen.
6. Select: tap a shape → frame; drag moves; Copy; Delete; Undo brings back.
7. Send → Ready → Send/Save → WhatsApp and "Save Image" work at full size.
8. Airplane mode: the app still opens and works.
9. iPad + Pencil: pressure width; palm on screen does not draw.

## Development
`npm test` (Node 18+). Browser check: serve the folder (`python -m http.server`) and open `/tests/smoke.html`.
Bump `CACHE` in `sw.js` on every release.
