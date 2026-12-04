import { useState } from 'react';
import { Ruler, Menu, X } from 'lucide-react';

interface NavbarProps {
  onNavigate: (view: 'home' | 'measure') => void;
  onAnchor: (id: string) => void;
}

export default function Navbar({ onNavigate, onAnchor }: NavbarProps) {
  const [open, setOpen] = useState(false);

  const go = (id: string) => {
    setOpen(false);
    onNavigate('home');
    setTimeout(() => onAnchor(id), 50);
  };

  const links = [
    { label: 'الرئيسية', action: () => go('hero') },
    { label: 'ابدأ القياس', action: () => { setOpen(false); onNavigate('measure'); } },
    { label: 'كيف يعمل', action: () => go('how-it-works') },
    { label: 'للمتاجر والخياطين', action: () => go('partners') },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-navy-700/50 bg-navy-950/90 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          onClick={() => { setOpen(false); onNavigate('home'); }}
          className="flex items-center gap-2.5"
          aria-label="مقاسي الذكي — الرئيسية"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emeraldx-500 text-navy-950 shadow-lg shadow-emeraldx-500/30">
            <Ruler className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <span className="text-xl font-extrabold tracking-tight">
            مقاسي <span className="text-emeraldx-400">الذكي</span>
          </span>
        </button>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <button
              key={l.label}
              onClick={l.action}
              className="rounded-lg px-4 py-2 text-sm font-semibold text-navy-100 transition-colors hover:bg-navy-800 hover:text-emeraldx-300"
            >
              {l.label}
            </button>
          ))}
          <button onClick={() => { setOpen(false); onNavigate('measure'); }} className="btn-primary !px-5 !py-2.5 !text-sm mr-2">
            ابدأ القياس الآن
          </button>
        </div>

        <button
          className="rounded-lg p-2 text-navy-100 hover:bg-navy-800 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-navy-700/50 bg-navy-950/95 px-4 pb-4 md:hidden">
          {links.map((l) => (
            <button
              key={l.label}
              onClick={l.action}
              className="block w-full rounded-lg px-4 py-3 text-right text-sm font-semibold text-navy-100 hover:bg-navy-800 hover:text-emeraldx-300"
            >
              {l.label}
            </button>
          ))}
          <button onClick={() => { setOpen(false); onNavigate('measure'); }} className="btn-primary mt-3 w-full !py-3 !text-base">
            ابدأ القياس الآن
          </button>
        </div>
      )}
    </header>
  );
}
