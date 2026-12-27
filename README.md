# RETAC El Arish — Guest Links, Menu & TV Channels / ريتاك العريش

صفحة النزلاء: منيو المطعم (عربي/إنجليزي) مع «الشيك» لحساب الأصناف والأسعار،
وقائمة قنوات التلفزيون، وروابط الحجز والتواصل.

## التشغيل محليًا

افتح `index.html` مباشرة في المتصفح — كل المسارات نسبية، فلا حاجة لخادم محلي.

> الخطوط والروابط الخارجية (Google Fonts، واتساب، فيسبوك، إنستجرام، الخرائط
> والموقع الرسمي) تحتاج اتصالًا بالإنترنت. محتوى الصفحة والصور والمنيو وقائمة
> القنوات والشيك تعمل محليًا بالكامل.

## تركيب الملفات

الموقع كله **ملفات نصية فقط** — لا توجد أي ملفات صور أو PDF منفصلة، لأن كل
الصور (صور الأصناف، اللوجو، وصورة المطعم) مضمّنة داخل الكود نفسه.

```text
index.html          هيكل الصفحة: الرئيسية + المنيو + قنوات التلفزيون + الشيك
README.md           هذا الملف
assets/
  styles.css        التصميم والألوان والتنسيق المتجاوب
  data.js           النصوص عربي/إنجليزي، أصناف المنيو والأسعار، وقنوات
                    التلفزيون (بيانات فقط، من غير صور)
  images-1.js …
  images-8.js       كل الصور المضمّنة (FOOD_IMAGES + SITE_IMAGES)
                    متقسمة ملفات صغيرة (كل ملف أقل من 800KB) عشان
                    الرفع على GitHub يعدّي من غير خطأ الحجم
  app.js            منطق التشغيل: اللغة، البحث، الفئات، تفاصيل الصنف، والشيك
```

## أين تعدّل؟

- **الأسعار وأصناف المنيو وقنوات التلفزيون والنصوص:** `assets/data.js`
- **الشكل والألوان والمسافات:** `assets/styles.css`
- **طريقة عمل البحث والشيك والتنقل بين الصفحات:** `assets/app.js`
- **ترتيب أقسام الصفحة والروابط الظاهرة:** `index.html`

## النشر على GitHub Pages

من إعدادات الريبو: **Settings ← Pages ← Build and deployment ← Deploy from a
branch**، واختر الفرع `main` والمجلد `/ (root)`، ثم احفظ. بعد دقيقة تقريبًا
تظهر الصفحة على رابط GitHub Pages الخاص بالريبو، ويمكن وضعه في QR للنزلاء.

---

## Run locally

Open `index.html` in a browser — all paths are relative, so no local server is
required. Google Fonts and external links need an internet connection; the page
content, images, menu, TV channels, and bill work fully offline.

The whole site is **text files only**: every image (menu photos, logo, and the
restaurant photo) is embedded as a data URI in `assets/images-1.js` … `assets/images-8.js`
(`FOOD_IMAGES` + `SITE_IMAGES`, split so each file is under 800KB
and pushes to GitHub in a single request); `assets/data.js` holds
menu/TV/text data only, so there are no separate image or PDF files
to upload.

## Publish on GitHub Pages

In the repo: **Settings → Pages → Build and deployment → Deploy from a
branch**, choose branch `main` and folder `/ (root)`, then save. The page
appears on the repo's GitHub Pages URL within about a minute, ready to put in
a guest QR code.
