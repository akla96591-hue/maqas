import { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { PARTNER_PLANS } from './PartnerPlans';

export default function PartnerForm() {
  const [form, setForm] = useState({ storeName: '', contactName: '', phone: '', email: '', plan: 'basic', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    const { error } = await supabase.from('partner_leads').insert({
      store_name: form.storeName,
      contact_name: form.contactName,
      phone: form.phone,
      email: form.email || null,
      plan: form.plan,
      message: form.message || null,
    });
    if (error) {
      setStatus('error');
      return;
    }
    setStatus('sent');
  };

  if (status === 'sent') {
    return (
      <div className="card mx-auto mt-12 max-w-xl text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emeraldx-400" />
        <h3 className="mt-4 text-xl font-bold">تم استلام طلبك بنجاح!</h3>
        <p className="mt-2 text-navy-300">
          شكراً لتواصلك معنا. سيتواصل فريق الشراكات معك خلال 24 ساعة عمل لتفعيل باقتك.
        </p>
        <button onClick={() => { setStatus('idle'); setForm({ storeName: '', contactName: '', phone: '', email: '', plan: 'basic', message: '' }); }} className="btn-secondary mt-6">
          إرسال طلب آخر
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card mx-auto mt-12 max-w-xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-navy-200">اسم المتجر *</label>
          <input required value={form.storeName} onChange={set('storeName')} className="input-field" placeholder="مثال: متجر الأناقة" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-navy-200">اسم المسؤول *</label>
          <input required value={form.contactName} onChange={set('contactName')} className="input-field" placeholder="الاسم الكامل" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-navy-200">رقم الجوال *</label>
          <input required type="tel" dir="ltr" value={form.phone} onChange={set('phone')} className="input-field" placeholder="+966 5X XXX XXXX" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-navy-200">البريد الإلكتروني</label>
          <input type="email" dir="ltr" value={form.email} onChange={set('email')} className="input-field" placeholder="name@store.com" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-semibold text-navy-200">الباقة المطلوبة</label>
          <select value={form.plan} onChange={set('plan')} className="input-field">
            {PARTNER_PLANS.map((p) => (
              <option key={p.id} value={p.id}>{p.name} — {p.price} ريال / شهرياً</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-semibold text-navy-200">رسالتك</label>
          <textarea value={form.message} onChange={set('message')} rows={3} className="input-field resize-none" placeholder="أخبرنا عن متجرك واحتياجاتك..." />
        </div>
      </div>
      {status === 'error' && (
        <p className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">
          حدث خطأ أثناء الإرسال. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.
        </p>
      )}
      <button type="submit" disabled={status === 'sending'} className="btn-primary mt-6 w-full">
        {status === 'sending' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
        {status === 'sending' ? 'جارٍ الإرسال...' : 'إرسال الطلب'}
      </button>
    </form>
  );
}
