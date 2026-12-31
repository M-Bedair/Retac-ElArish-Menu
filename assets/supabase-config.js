/* ============================================================
   RETAC menu — Supabase connection (shared pattern: menu + admin)
   ------------------------------------------------------------
   TODO قبل النشر: أنشئ مشروع Supabase على حساب الفندق
   (retac.elarish90@gmail.com)، ثم املأ القيمتين من
   Project Settings → API. المفتاح anon/publishable عام ومصمم
   للمتصفح؛ الحماية الحقيقية في RLS. لا تضع service_role هنا أبدًا.
   ============================================================ */
window.SUPABASE_CONFIG = {
  url: "https://hpcmycxhxfgdahjgstur.supabase.co",        /* TODO: https://<project-ref>.supabase.co */
  anonKey: "sb_publishable_y961p3hoXYwPc7XKNHUecg_AMKKGAek" /* TODO: anon / publishable key */
};
