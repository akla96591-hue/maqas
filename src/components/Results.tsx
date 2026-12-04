import { useEffect, useState } from 'react';
import { Share2, ShoppingCart, RotateCcw, Loader2, Ruler, BadgeCheck, ChevronLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { GARMENT_OPTIONS, GENDER_OPTIONS, type Product } from '../lib/measurements';
import type { MeasureOutput } from './MeasureTool';

const ROWS: { key: keyof MeasureOutput['measurements']; label: string }[] = [
  { key: 'shoulder', label: 'عرض الكتفين' },
  { key: 'chest', label: 'محيط الصدر التقديري' },
  { key: 'waist', label: 'عرض الخصر' },
  { key: 'arm', label: 'طول الذراع' },
  { key: 'leg', label: 'طول الساق' },
  { key: 'total', label: 'الطول الكلي' },
];

export default function Results({ output, onRestart }: { output: MeasureOutput; onRestart: () => void }) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  const { gender, garment, heightCm, measurements, size } = output;
  const genderLabel = GENDER_OPTIONS.find((g) => g.value === gender)?.label ?? '';
  const garmentLabel = GARMENT_OPTIONS.find((g) => g.value === garment)?.label ?? '';

  useEffect(() => {
    supabase
      .from('products')
      .select('*')
      .eq('category', gender)
      .eq('garment', garment)
      .then(({ data, error }) => {
        if (error) setLoadError(true);
        else setProducts(
          (data as Product[]).filter((p) => p.sizes.split(',').includes(size.label))
        );
      });
  }, [gender, garment, size.label]);

  const shareText = [
    'مقاساتي من تطبيق "مقاسي الذكي":',
    `الطول: ${heightCm} سم — الفئة: ${genderLabel} — القطعة: ${garmentLabel}`,
    ...ROWS.map((r) => `${r.label}: ${measurements[r.key]} سم`),
    `المقاس العالمي المقترح: ${size.label} (${size.number})`,
  ].join('\n');

  const shareWhatsApp = () => {
    const phoneCountry = '966';
    const msg = encodeURIComponent(shareText);
    window.open(`https://wa.me/${phoneCountry}?text=${msg}`, '_blank');
  };

  return (
    <div className="pt-28 pb-20 sm:pt-32">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="card border-emeraldx-500/40 bg-gradient-to-b from-emeraldx-900/20 to-navy-800/60 text-center">
          <BadgeCheck className="mx-auto h-14 w-14 text-emeraldx-400" />
          <h1 className="mt-3 text-3xl font-extrabold">تم التقاط القياس بنجاح!</h1>
          <p className="mt-2 text-navy-300">
            {genderLabel} — {garmentLabel} — الطول المرجعي {heightCm} سم
          </p>
          <div className="mt-6 inline-flex items-center gap-4 rounded-2xl bg-navy-950/70 px-8 py-5">
            <div>
              <p className="text-xs font-semibold text-navy-300">المقاس العالمي</p>
              <p className="text-4xl font-extrabold text-emeraldx-400">{size.label}</p>
            </div>
            <div className="h-12 w-px bg-navy-600" />
            <div>
              <p className="text-xs font-semibold text-navy-300">المقاس الرقمي</p>
              <p className="text-4xl font-extrabold text-emeraldx-400">{size.number}</p>
            </div>
          </div>
        </div>

        <div className="card mt-6">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Ruler className="h-5 w-5 text-emeraldx-400" />
            جدول القياسات (سم)
          </h2>
          <div className="mt-4 overflow-hidden rounded-xl border border-navy-700">
            <table className="w-full text-right">
              <tbody>
                {ROWS.map((r, i) => (
                  <tr key={r.key} className={i % 2 === 0 ? 'bg-navy-900/50' : ''}>
                    <td className="px-4 py-3 font-semibold text-navy-200">{r.label}</td>
                    <td className="px-4 py-3 text-left font-extrabold text-emeraldx-300" dir="ltr">
                      {measurements[r.key]} cm
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-navy-400">
            * القياسات تقديرية بناءً على تحليل الذكاء الاصطناعي لنسب الجسم، مع هامش خطأ ±2 سم.
          </p>
          <button onClick={shareWhatsApp} className="btn-primary mt-6 w-full sm:w-auto">
            <Share2 className="h-5 w-5" />
            مشاركة المقاس عبر واتساب
          </button>
        </div>

        <div className="mt-12">
          <h2 className="section-title !text-2xl sm:!text-3xl">تسوق ملابس تناسب مقاسك تماماً</h2>
          <p className="mt-2 text-navy-300">منتجات مقترحة بمقاس {size.label} متوفرة لدى شركائنا.</p>
          {loadError && (
            <p className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">
              تعذر تحميل المنتجات المقترحة حالياً. حاول تحديث الصفحة.
            </p>
          )}
          {!loadError && products === null && (
            <div className="mt-6 flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-emeraldx-400" />
            </div>
          )}
          {products !== null && products.length === 0 && (
            <p className="mt-6 text-navy-300">لا توجد منتجات متاحة بهذا المقاس حالياً، تابعنا قريباً لمزيد من الخيارات.</p>
          )}
          {products !== null && products.length > 0 && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <div key={p.id} className="card group !p-0 overflow-hidden transition-transform duration-300 hover:-translate-y-1">
                  <div className="aspect-square overflow-hidden bg-navy-900">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-5xl">👕</div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold">{p.name}</h3>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-lg font-extrabold text-emeraldx-400">{p.price} ريال</span>
                      <span className="rounded-full bg-emeraldx-500/15 px-3 py-1 text-xs font-bold text-emeraldx-300">مقاسك: {size.label}</span>
                    </div>
                    <a
                      href={p.affiliateUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary mt-4 w-full !py-2.5 !text-sm"
                      aria-label={`اشترِ ${p.name} الآن`}
                    >
                      <ShoppingCart className="h-4 w-4" />
                      اشترِ الآن
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-12 text-center">
          <button onClick={onRestart} className="btn-secondary">
            <RotateCcw className="h-4 w-4" />
            قياس جديد
          </button>
        </div>
        <div className="mt-8 text-center">
          <button onClick={() => window.history.back()} className="inline-flex items-center gap-1 text-sm text-navy-400 hover:text-emeraldx-300">
            <ChevronLeft className="h-4 w-4" />
            رجوع
          </button>
        </div>
      </div>
    </div>
  );
}
