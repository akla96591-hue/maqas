import { useEffect, useState } from 'react';
import { Share2, ShoppingCart, RotateCcw, Ruler, BadgeCheck, Copy, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { GARMENT_OPTIONS, GENDER_OPTIONS, type Product } from '../lib/measurements';
import type { MeasureOutput } from './MeasureTool';

const ROWS: { key: keyof MeasureOutput['measurements']; label: string }[] = [
  { key: 'shoulder', label: 'عرض الكتفين' },
  { key: 'chest', label: 'محيط الصدر التقديري' },
  { key: 'waist', label: 'عرض الخصر' },
  { key: 'armLength', label: 'طول الذراع' },
  { key: 'legLength', label: 'طول الساق' },
  { key: 'totalHeight', label: 'الطول الكلي' },
];

// منتجات افتراضية احتياطية لضمان عمل قسم الربح حتى في حال انقطاع قاعدة البيانات
const FALLBACK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'قميص كاجوال قطن فاخر بقصّة عصرية',
    category: 'male',
    garment: 'shirt',
    price: 25,
    sizes: 'XS,S,M,L,XL,XXL',
    imageUrl: 'https://unsplash.com',
    affiliateUrl: 'https://amazon.com',
  },
  {
    id: '2',
    name: 'فستان سهرة أنيق بتصميم انسيابي',
    category: 'female',
    garment: 'dress',
    price: 45,
    sizes: 'XS,S,M,L,XL,XXL',
    imageUrl: 'https://unsplash.com',
    affiliateUrl: 'https://amazon.com',
  },
  {
    id: '3',
    name: 'بنطلون جينز مريح عالي الجودة',
    category: 'male',
    garment: 'pants',
    price: 30,
    sizes: 'XS,S,M,L,XL,XXL',
    imageUrl: 'https://unsplash.com',
    affiliateUrl: 'https://amazon.com',
  },
  {
    id: '4',
    name: 'طقم ملابس أطفال قطني مريح',
    category: 'kids',
    garment: 'shirt',
    price: 18,
    sizes: 'XS,S,M,L,XL,XXL',
    imageUrl: 'https://unsplash.com',
    affiliateUrl: 'https://amazon.com',
  },
];

export default function Results({ output, onRestart }: { output: MeasureOutput; onRestart: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [copied, setCopied] = useState(false);

  const { gender, garment, heightCm, measurements, size } = output;
  const genderLabel = GENDER_OPTIONS.find((g) => g.value === gender)?.label ?? '';
  const garmentLabel = GARMENT_OPTIONS.find((g) => g.value === garment)?.label ?? '';

  useEffect(() => {
    let active = true;
    supabase
      .from('products')
      .select('*')
      .eq('category', gender)
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data && data.length > 0) {
          const matched = (data as Product[]).filter((p) => p.sizes.split(',').includes(size.label));
          setProducts(matched.length > 0 ? matched : (data as Product[]).slice(0, 3));
        } else {
          const fallback = FALLBACK_PRODUCTS.filter((p) => p.category === gender);
          setProducts(fallback.length > 0 ? fallback : FALLBACK_PRODUCTS.slice(0, 3));
        }
      });
    return () => { active = false; };
  }, [gender, garment, size.label]);

  const shareText = [
    '📏 *مقاساتي من تطبيق مقاسي الذكي:*',
    `• الفئة: ${genderLabel} | القطعة: ${garmentLabel}`,
    `• الطول الكلي: ${heightCm} سم`,
    ...ROWS.map((r) => `• ${r.label}: ${measurements[r.key] ?? '-'} سم`),
    `✅ *المقاس المقترح:* ${size.label} (${size.number})`,
  ].join('\n');

  const shareWhatsApp = () => {
    const msg = encodeURIComponent(shareText);
    window.open(`https://whatsapp.com{msg}`, '_blank');
  };

  const copyMeasurements = () => {
    navigator.clipboard?.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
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
          <div className="mt-6 inline-flex items-center gap-6 rounded-2xl bg-navy-950/80 px-8 py-5 border border-navy-700/60">
            <div>
              <p className="text-xs font-semibold text-navy-300">المقاس العالمي</p>
              <p className="mt-1 text-4xl font-black text-emeraldx-400">{size.label}</p>
            </div>
            <div className="h-12 w-px bg-navy-700" />
            <div>
              <p className="text-xs font-semibold text-navy-300">المقاس الرقمي</p>
              <p className="mt-1 text-4xl font-black text-emeraldx-400">{size.number}</p>
            </div>
          </div>
        </div>

        <div className="card mt-6">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Ruler className="h-5 w-5 text-emeraldx-400" />
            جدول القياسات الدقيقة (سم)
          </h2>
          <div className="mt-4 overflow-hidden rounded-xl border border-navy-700">
            <table className="w-full text-right">
              <tbody>
                {ROWS.map((r, i) => (
                  <tr key={r.key} className={i % 2 === 0 ? 'bg-navy-900/50' : ''}>
                    <td className="px-4 py-3.5 font-semibold text-navy-200">{r.label}</td>
                    <td className="px-4 py-3.5 text-left font-extrabold text-emeraldx-300" dir="ltr">
                      {measurements[r.key] ?? heightCm} cm
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-navy-400">
            * تم حساب هذه القياسات باستخدام الرؤية الحاسوبية بناءً على نسب الجسم والطول المدخل.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={shareWhatsApp} className="btn-primary flex-1 justify-center sm:flex-initial">
              <Share2 className="h-5 w-5" />
              إرسال المقاس عبر واتساب
            </button>
            <button onClick={copyMeasurements} className="btn-secondary flex-1 justify-center sm:flex-initial">
              {copied ? <Check className="h-5 w-5 text-emeraldx-400" /> : <Copy className="h-5 w-5" />}
              {copied ? 'تم النسخ!' : 'نسخ المقاسات'}
            </button>
          </div>
        </div>

        {products.length > 0 && (
          <div className="mt-12">
            <h2 className="section-title !text-2xl sm:!text-3xl">تسوق ملابس تناسب مقاسك تماماً</h2>
            <p className="mt-2 text-navy-300">تشكيلة مختارة متوفرة بمقاسك ({size.label}) جاهزة للطلب.</p>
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
                    <h3 className="font-bold line-clamp-1">{p.name}</h3>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-lg font-extrabold text-emeraldx-400" dir="ltr">${p.price}</span>
                      <span className="rounded-full bg-emeraldx-500/15 px-3 py-1 text-xs font-bold text-emeraldx-300">مقاسك: {size.label}</span>
                    </div>
                    <a
                      href={p.affiliateUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary mt-4 w-full justify-center !py-2.5 !text-sm hover:border-emeraldx-400 hover:text-emeraldx-300"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      اطلبها بمقاسك الآن
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-12 text-center">
          <button onClick={onRestart} className="btn-primary px-8">
            <RotateCcw className="h-5 w-5" />
            أخذ قياس جديد
          </button>
        </div>
      </div>
    </div>
  );
}
