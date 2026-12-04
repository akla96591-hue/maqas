import { ScanLine, Camera, Upload, Ruler, ShoppingBag, Share2, Store, ShieldCheck, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

export function Hero({ onStart }: { onStart: () => void }) {
  return (
    <section id="hero" className="relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(600px circle at 80% 10%, rgba(16,185,129,0.15), transparent 60%), radial-gradient(500px circle at 15% 30%, rgba(16,185,129,0.08), transparent 60%)',
        }}
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="chip chip-selected mx-auto">
            <Sparkles className="h-4 w-4" />
            مدعوم بالذكاء الاصطناعي
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            اعرف مقاس ملابسك بدقة
            <span className="text-emeraldx-400"> خلال ثوانٍ </span>
            بالكاميرا
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-navy-200 sm:text-xl">
            دون الحاجة لشريط قياس. قف أمام الكاميرا أو ارفع صورة، وسيقوم الذكاء الاصطناعي
            بتحليل جسمك واستخراج مقاساتك الدقيقة مع توصيات الملابس المناسبة لك.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button onClick={onStart} className="btn-primary w-full sm:w-auto">
              <ScanLine className="h-5 w-5" />
              ابدأ القياس الآن
            </button>
            <a href="#how-it-works" className="btn-secondary w-full sm:w-auto">
              كيف يعمل؟
            </a>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-navy-300">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emeraldx-400" />
              صورك لا تُحفظ على أي خادم
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Camera className="h-4 w-4 text-emeraldx-400" />
              يعمل مباشرة في متصفحك
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Ruler className="h-4 w-4 text-emeraldx-400" />
              دقة تصل إلى ±2 سم
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    icon: <Ruler className="h-8 w-8" />,
    title: 'أدخل طولك واختر الفئة',
    desc: 'حدد فئتك (رجالي، نسائي، أطفال) ونوع القطعة المطلوبة، ثم أدخل طولك الحقيقي بالسنتيمتر كمرجع دقيق للحساب.',
  },
  {
    icon: <Camera className="h-8 w-8" />,
    title: 'قف أمام الكاميرا أو ارفع صورة',
    desc: 'افتح الكاميرا المباشرة مع مؤقت عد تنازلي، أو ارفع صورة جاهزة من استوديو هاتفك. ستظهر نقاط القياس على جسمك مباشرة.',
  },
  {
    icon: <ShoppingBag className="h-8 w-8" />,
    title: 'احصل على مقاسك وتوصيات الملابس',
    desc: 'جدول قياسات دقيق بالسنتيمتر مع المقاس العالمي المقترح ومنتجات مقترحة تناسب مقاسك تماماً.',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="section-title">كيف يعمل؟</h2>
          <p className="mt-4 text-lg text-navy-300">ثلاث خطوات بسيطة تفصلك عن مقاسك الدقيق</p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title} className="card relative overflow-hidden transition-transform duration-300 hover:-translate-y-1">
              <span className="absolute -left-2 -top-4 text-8xl font-extrabold text-navy-700/40 select-none">
                {i + 1}
              </span>
              <div className="relative">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emeraldx-500/15 text-emeraldx-400">
                  {step.icon}
                </div>
                <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-navy-300">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: <Upload className="h-5 w-5" />, title: 'كاميرا مباشرة أو رفع صورة', desc: 'مع مؤقت عد تنازلي وتبديل بين الكاميرا الأمامية والخلفية.' },
  { icon: <ScanLine className="h-5 w-5" />, title: 'تتبع الهيكل لحظياً', desc: 'رسم نقاط الجسم أثناء المعاينة مع إرشادات نصية واضحة.' },
  { icon: <Share2 className="h-5 w-5" />, title: 'مشاركة بضغطة زر', desc: 'أرسل مقاساتك جاهزة للخياط أو المتجر عبر واتساب مباشرة.' },
];

export function Features() {
  return (
    <section className="pb-20 sm:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="card bg-gradient-to-l from-emeraldx-800/30 via-navy-800/60 to-navy-800/60">
          <div className="grid gap-8 md:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emeraldx-500/15 text-emeraldx-400">
                  {f.icon}
                </div>
                <div>
                  <h3 className="font-bold">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-navy-300">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function PartnersSection({ children }: { children: ReactNode }) {
  return (
    <section id="partners" className="border-t border-navy-700/50 bg-navy-900/50 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center">
          <span className="chip chip-selected mx-auto">
            <Store className="h-4 w-4" />
            للمتاجر والخياطين
          </span>
          <h2 className="section-title mt-6">قلّل مرتجعات الملابس إلى الحد الأدنى</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-navy-300">
            اربط أداة القياس الذكية بمتجرك الإلكتروني أو محلك، ودع عملاءك يعرفون مقاسهم الصحيح
            قبل الشراء. متاجرنا الشريكة سجّلت انخفاضاً كبيراً في نسبة الإرجاع.
          </p>
        </div>
        {children}
      </div>
    </section>
  );
}

export function Footer({ onNavigate }: { onNavigate: (view: 'home' | 'measure') => void }) {
  return (
    <footer className="border-t border-navy-700/50 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 text-center sm:px-6">
        <button onClick={() => onNavigate('home')} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emeraldx-500 text-navy-950">
            <Ruler className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <span className="text-lg font-extrabold">
            مقاسي <span className="text-emeraldx-400">الذكي</span>
          </span>
        </button>
        <p className="text-sm text-navy-300">
          قياس مقاسات الملابس بالذكاء الاصطناعي — دقيق، سريع، وبدون شريط قياس.
        </p>
        <p className="text-xs text-navy-400">© {new Date().getFullYear()} مقاسي الذكي. جميع الحقوق محفوظة.</p>
      </div>
    </footer>
  );
}
