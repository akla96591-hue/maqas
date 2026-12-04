import { Check } from 'lucide-react';

export const PARTNER_PLANS = [
  {
    id: 'basic',
    name: 'الباقة الأساسية',
    price: 199,
    desc: 'مثالية للمتاجر الصغيرة والخياطين الأفراد',
    features: ['حتى 500 قياس شهرياً', 'أداة القياس بهوية متجرك', 'عرض المقاس العالمي للعميل', 'تقارير شهرية بسيطة'],
  },
  {
    id: 'pro',
    name: 'الباقة الاحترافية',
    price: 499,
    desc: 'الأكثر ملاءمة للمتاجر المتوسطة النمو',
    features: ['قياسات غير محدودة', 'واجهة برمجية لربط المتجر (API)', 'توصيات منتجات مخصصة', 'تقارير مفصلة عن المقاسات', 'دعم فني ذو أولوية'],
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'باقة المؤسسات',
    price: 999,
    desc: 'للسلاسل الكبرى ومنصات التجارة الإلكترونية',
    features: ['كل مزايا الاحترافية', 'ربط متقدم مع أنظمة المخزون', 'مدير حساب مخصص', 'تخصيص كامل للهوية البصرية', 'اتفاقية مستوى خدمة SLA'],
  },
];

export default function PartnerPlans() {
  return (
    <div className="mt-14 grid gap-6 md:grid-cols-3">
      {PARTNER_PLANS.map((plan) => (
        <div
          key={plan.id}
          className={`card relative flex flex-col ${plan.popular ? 'border-2 border-emeraldx-400 shadow-emeraldx-500/10' : ''}`}
        >
          {plan.popular && (
            <span className="absolute -top-3 right-6 rounded-full bg-emeraldx-500 px-3 py-1 text-xs font-bold text-navy-950">
              الأكثر طلباً
            </span>
          )}
          <h3 className="text-xl font-bold">{plan.name}</h3>
          <p className="mt-1 text-sm text-navy-300">{plan.desc}</p>
          <div className="mt-4 flex items-baseline gap-1">
            <span className="text-4xl font-extrabold text-emeraldx-400">{plan.price}</span>
            <span className="text-sm text-navy-300">ريال / شهرياً</span>
          </div>
          <ul className="mt-6 flex-1 space-y-3">
            {plan.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emeraldx-400" strokeWidth={3} />
                <span className="text-navy-200">{f}</span>
              </li>
            ))}
          </ul>
          <a href="#partner-form" className={`mt-6 ${plan.popular ? 'btn-primary !py-3 !text-base' : 'btn-secondary'}`}>
            اشترك في {plan.name}
          </a>
        </div>
      ))}
    </div>
  );
}
