import { useCallback, useState } from 'react';
import Navbar from './components/Navbar';
import { Hero, HowItWorks, Features, PartnersSection, Footer } from './components/Landing';
import PartnerPlans from './components/PartnerPlans';
import PartnerForm from './components/PartnerForm';
import MeasureTool, { type MeasureOutput } from './components/MeasureTool';
import Results from './components/Results';

type View = 'home' | 'measure' | 'results';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [output, setOutput] = useState<MeasureOutput | null>(null);

  const scrollTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const goHome = useCallback(() => {
    setView('home');
    window.scrollTo({ top: 0 });
  }, []);

  const goMeasure = useCallback(() => {
    setView('measure');
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar onNavigate={(v) => (v === 'home' ? goHome() : goMeasure())} onAnchor={scrollTo} />

      <main>
        {view === 'home' && (
          <>
            <Hero onStart={goMeasure} />
            <HowItWorks />
            <Features />
            <PartnersSection>
              <PartnerPlans />
              <div id="partner-form" className="scroll-mt-24">
                <PartnerForm />
              </div>
            </PartnersSection>
          </>
        )}

        {view === 'measure' && (
          <MeasureTool onComplete={(o) => { setOutput(o); setView('results'); window.scrollTo({ top: 0 }); }} onBack={goHome} />
        )}

        {view === 'results' && output && (
          <Results output={output} onRestart={goMeasure} />
        )}
      </main>

      <Footer onNavigate={goHome} />
    </div>
  );
}
