# RECAP X STUDIO — دليل الربط اليدوي (اختياري)

التطبيق يعمل كاملاً بدون أي حساب: بيانات Kitsu، التحليل المحلي، النص المحلي،
نطق الجهاز، المونتاج والتصدير داخل المتصفح. الربط التالي للتوسع فقط.

## 1) OpenAI (نص AI خارجي) — اختياري
1. أنشئ حساباً في https://platform.openai.com
2. من https://platform.openai.com/api-keys أنشئ مفتاحاً.
3. في RECAP X: الإعدادات ← AI Provider ← الصق المفتاح واحفظ.
المفتاح يُحفظ في متصفحك فقط.

## 2) ElevenLabs (صوت AI احترافي) — اختياري
1. أنشئ حساباً في https://elevenlabs.io
2. من https://elevenlabs.io/app/settings/api-keys انسخ المفتاح.
3. الإعدادات ← Voice Provider ← الصق المفتاح (وVoice ID إن أردت صوتاً محدداً).

## 3) Supabase (حسابات ومزامنة وتخزين) — اختياري
1. أنشئ مشروعاً مجانياً في https://supabase.com/dashboard
2. SQL Editor ← الصق محتوى `supabase/schema.sql` وشغّله.
3. Authentication ← فعّل Email وGoogle عند الحاجة.
4. انسخ Project URL وanon key إلى `config.js` (قيم عامة فقط، مع RLS مفعّل).
لا تضع service_role key في الواجهة أبداً.

## 4) خادم FFmpeg (تصدير طويل) — اختياري
التصدير الحالي حقيقي داخل المتصفح بزمن حقيقي. للمشاريع الطويلة:
شغّل خدمة FFmpeg على خادمك (وظائف render في جدول jobs) وضع رابطها في الإعدادات.

## 5) YouTube API — اختياري
من https://console.cloud.google.com/apis/credentials أنشئ OAuth client.
النشر لا يحدث تلقائياً دون موافقتك.
