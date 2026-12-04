import { useState } from 'react';
import { CheckCircle2, Loader2, Send, MessageCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { PARTNER_PLANS } from './PartnerPlans';

// ضع رقم الواتساب الخاص بك هنا بالصيغة الدولية بدون علامة + (مثال لليمن: 96777xxxxxxx)
const YOUR_WHATSAPP_NUMBER = '967770000000';

export default function PartnerForm() {
  const [form, setForm] = useState({ storeName: '', contactName: '', phone: '', email: '', plan: 'basic', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const openWhatsAppWithOrder = () => {
    const selectedPlan = PARTNER_PLANS.find((p) => p.id === form.plan);
    const planTitle = selectedPlan ? `${selectedPlan.name} (${selectedPlan.price})` : form.plan;

    const text = `مرحباً، أرغب في الاشتراك في نظام مقاسي الذكي للمتاجر:%0A` +
      `• *اسم المتجر/المحل:* ${form.storeName}%0A` +
      `• *اسم المسؤول:* ${form.contactName}%0A` +
      `• *رقم التواصل:* ${form.phone}%0A` +
      `• *الباقة المختارة:* ${planTitle}%0A` +
      (form.message ? `• *ملاحظات:* ${form.message}` : '');

    window.open(`https://wa.me{YOUR_WHATSAPP_NUMBER}?text=${text}`, '_blank');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');

    // محاولة الحفظ في قاعدة البيانات في الخلفية دون تعطيل العميل
    try {
      await supabase.from('partner_leads').insert({
        store_name: form.storeName,
        contact_name: form.contactName,
        phone: form.phone,
        email: form.email || null,
        plan: form.plan,
        message: form.message || null,
      });
    } catch {
      // تجاهل أي خطأ في قاعدة البيانات لضمان استمرار الطلب عبر واتساب
    }

    setStatus('sent');
    openWhatsAppWithOrder();
  };

  if (status === 'sent') {
    return (
      <div className="card mx-auto mt-12 max-w-xl text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emeraldx-400" />
        <h3 className="mt-4 text-xl font-bold">تم تجهيز طلب الاشتراك بنجاح!</h3>
        <p className="mt-2 text-navy-300">
          تم تحويلك إلى واتساب لإرسال تفاصيل متجرك مباشرة إلى فريق المبيعات وتفعيل الخدمة فوراً.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={openWhatsAppWithOrder} className="btn-primary">
            <MessageCircle className="h-5 w-5" /> فتح واتساب مرة أخرى
          </button>
          <button
            onClick={() => {
              setStatus('idle');
              setForm({ storeName: '', contactName: '', phone: '', email: '', plan: 'basic', message: '' });
            }}
            className="btn-secondary"
          >
            إرسال طلب جديد
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card mx-auto mt-12 max-w-xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-navy-200">اسم المتجر أو الخياط *</label>
          <input required value={form.storeName} onChange={set('storeName')} className="input-field" placeholder="مثال: أزياء الأناقة" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-navy-200">اسم المسؤول *</label>
          <input required value={form.contactName} onChange={set('contactName')} className="input-field" placeholder="الاسم الكامل" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-navy-200">رقم الواتساب للتواصل *</label>
          <input required type="tel" dir="ltr" value={form.phone} onChange={set('phone')} className="input-field" placeholder="+967 77X XXX XXX" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-navy-200">البريد الإلكتروني (اختياري)</label>
          <input type="email" dir="ltr" value={form.email} onChange={set('email')} className="input-field" placeholder="name@store.com" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-semibold text-navy-200">الباقة المطلوبة</label>
          <select value={form.plan} onChange={set('plan')} className="input-field">
            {PARTNER_PLANS.map((p) => (
              <option key={p.id} value={p.id}>{p.name} — {p.price} / شهرياً</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-semibold text-navy-200">ملاحظات إضافية</label>
          <textarea value={form.message} onChange={set('message')} rows={3} className="input-field resize-none" placeholder="أخبرنا عن نوع الملابس في متجرك..." />
        </div>
      </div>

      <button type="submit" disabled={status === 'sending'} className="btn-primary mt-6 w-full justify-center">
        {status === 'sending' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
        {status === 'sending' ? 'جارٍ التجهيز...' : 'إرسال الطلب عبر واتساب'}
      </button>
    </form>
  );
}
