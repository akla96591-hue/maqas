import { Check, Sparkles } from 'lucide-react';

export const PARTNER_PLANS = [
  {
    id: 'basic',
    name: 'باقة الخياطين والمتاجر الناشئة',
    price: '$15',
    period: 'شهرياً',
    desc: 'مثالية للخياطين ومحلات التفصيل والمتاجر الصغيرة',
    features: [
      'تجربة مجانية لمدة 7 أيام بدون التزام',
      'رابط خاص ترسله لزبائنك عبر الواتساب',
      'حتى 500 عملية قياس شهرياً',
      'عرض المقاسات الدقيقة بالسنتيمتر',
    ],
  },
  {
    id: 'pro',
    name: 'الباقة الاحترافية للمتاجر',
    price: '$39',
    period: 'شهرياً',
    desc: 'الأكثر طلباً لمتاجر الملابس الإلكترونية لتقليل المرتجعات',
    features: [
      'عمليات قياس غير محدودة طوال الشهر',
      'تخصيص الأداة بشعار وهوية متجرك',
      'ربط مباشر مع منتجات متجرك (API / رابط)',
      'توصيات تلقائية بالمقاس الأنسب للعميل',
      'دعم فني سريع عبر الواتساب',
    ],
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'باقة العلامات التجارية الكبرى',
    price: '$99',
    period: 'شهرياً',
    desc: 'للمصانع وسلاسل المتاجر ومنصات التسوق الكبيرة',
    features: [
      'كل مزايا الباقة الاحترافية بالكامل',
      'جدول مقاسات مخصص حسب قصّات مصنعك',
      'ربط متقدم مع أنظمة المخزون والطلبات',
      'مدير حساب مخصص وتقارير تحليلية',
    ],
  },
];

export default function PartnerPlans() {
  return (
    <div className="mt-14 grid gap-6 md:grid-cols-3">
      {PARTNER_PLANS.map((plan) => (
        <div
          key={plan.id}
          className={`card relative flex flex-col transition-transform duration-200 hover:-translate-y-1 ${
            plan.popular ? 'border-2 border-emeraldx-400 shadow-xl shadow-emeraldx-500/15' : ''
          }`}
        >
          {plan.popular && (
            <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full bg-emeraldx-500 px-3.5 py-1 text-xs font-extrabold text-navy-950 shadow-md">
              <Sparkles className="h-3.5 w-3.5" /> الأكثر طلباً
            </span>
          )}
          <h3 className="text-xl font-bold">{plan.name}</h3>
          <p className="mt-1.5 text-sm text-navy-300">{plan.desc}</p>
          <div className="mt-5 flex items-baseline gap-1.5" dir="ltr">
            <span className="text-4xl font-black text-emeraldx-400">{plan.price}</span>
            <span className="text-sm font-semibold text-navy-300">/ {plan.period}</span>
          </div>
          <ul className="mt-6 flex-1 space-y-3 border-t border-navy-800 pt-5">
            {plan.features.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emeraldx-400" strokeWidth={3} />
                <span className="text-navy-100">{f}</span>
              </li>
            ))}
          </ul>
          <a
            href="#partner-form"
            className={`mt-7 justify-center text-center ${plan.popular ? 'btn-primary !py-3 !text-base' : 'btn-secondary'}`}
          >
            ابدأ الآن مع {plan.name.split(' ')[0]}
          </a>
        </div>
      ))}
    </div>
  );
}
