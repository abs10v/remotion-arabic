<div dir="rtl">

# remotion-arabic

تحريك النص العربي في [Remotion](https://www.remotion.dev) بدون تقطّع الحروف أو انعكاس ترتيب الكلمات الإنجليزية والأرقام.

[English](README.md)

## المشكلة

- تأثير الكتابة المعتاد يغيّر شكل كل حرف عند ظهور الحرف التالي.
- إظهار النص كلمة كلمة يقلب Galaxy S25 Ultra.
- النطاقات مثل 50-70% تنعكس بعد الكلمة العربية.
- خاصية `letter-spacing` تفصل الحروف المتصلة.

## التثبيت

</div>

```bash
npm install https://github.com/abs10v/remotion-arabic/releases/download/v0.1.0/remotion-arabic-0.1.0.tgz
```

```tsx
import { ArabicTypewriter } from "remotion-arabic";

<ArabicTypewriter text="استخدم كود SAVE-20 قبل نهاية اليوم" speed={18} />;
```

<div dir="rtl">

## المكونات

- `ArabicText`: نص ثابت بترتيب صحيح.
- `ArabicTypewriter`: تأثير كتابة بأشكال حروف ثابتة.
- `ArabicWordReveal`: ظهور الكلمات واحدة تلو الأخرى.
- `KashidaStretch`: مدّ الكلمات بالكشيدة.
- `ArabicCountUp`: عدّاد أرقام داخل جملة.

حمّل خطًا عربيًا في مشروعك. تفاصيل الخصائص والحدود في [README الإنجليزي](README.md).

الرخصة: MIT.

</div>
