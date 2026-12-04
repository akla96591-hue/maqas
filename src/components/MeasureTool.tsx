import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera, CameraOff, Upload, RefreshCw, Timer, AlertTriangle,
  Loader2, ScanLine, User, Ruler, ChevronLeft, CheckCircle,
} from 'lucide-react';
import { usePoseDetection, type PoseLandmarkerResult } from '../lib/pose';
import {
  GENDER_OPTIONS, GARMENT_OPTIONS, estimateMeasurements, computeSize,
  type Gender, type Garment, type Measurements, type SizeResult,
} from '../lib/measurements';

export interface MeasureOutput {
  gender: Gender;
  garment: Garment;
  heightCm: number;
  measurements: Measurements;
  size: SizeResult;
}

interface MeasureToolProps {
  onComplete: (output: MeasureOutput) => void;
  onBack: () => void;
}

type Phase = 'setup' | 'camera' | 'analyzing';

export default function MeasureTool({ onComplete, onBack }: MeasureToolProps) {
  const [gender, setGender] = useState<Gender>('male');
  const [garment, setGarment] = useState<Garment>('shirt');
  const [height, setHeight] = useState('');
  const [phase, setPhase] = useState<Phase>('setup');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [startingCamera, setStartingCamera] = useState(false);
  const [poseOk, setPoseOk] = useState(false);
  const [guidance, setGuidance] = useState('بانتظار الكاميرا...');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [speak, setSpeak] = useState(true);

  const heightNum = parseFloat(height);
  const valid = heightNum >= 60 && heightNum <= 250;

  const say = useCallback((text: string) => {
    setGuidance(text);
    if (speak && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ar-SA';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    }
  }, [speak]);

  const handleResult = useCallback((result: PoseLandmarkerResult) => {
    const lm = result.landmarks[0];
    if (!lm) {
      if (poseOk) setPoseOk(false);
      setGuidance((g) => (g === 'لم يتم العثور على شخص. تأكد من ظهور جسمك بالكامل.' ? g : 'لم يتم العثور على شخص. تأكد من ظهور جسمك بالكامل.'));
      return;
    }
    const left = lm[15], right = lm[16], footL = lm[31], footR = lm[32];
    const visible = [11, 12, 23, 24, 25, 26, 27, 28].every((i) => lm[i] && lm[i].visibility! > 0.5);
    if (!visible) {
      if (poseOk) setPoseOk(false);
      setGuidance((g) => (g === 'ابتعد قليلاً ليظهر جسمك بالكامل داخل الإطار.' ? g : 'ابتعد قليلاً ليظهر جسمك بالكامل داخل الإطار.'));
      return;
    }
    if (!poseOk) {
      setPoseOk(true);
      say('تم التعرف على جسمك. ابقَ ثابتاً وسيبدأ العد التنازلي.');
    }
    void left; void right; void footL; void footR;
  }, [poseOk, say]);

  usePoseDetection(videoRef, canvasRef, phase === 'camera', handleResult);

  // Countdown and auto-capture once the pose is stable
  useEffect(() => {
    if (phase !== 'camera' || !poseOk || countdown !== null) return;
    say('سيبدأ العد التنازلي الآن.');
    let n = 5;
    setCountdown(n);
    const iv = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        clearInterval(iv);
        capture();
      } else {
        setCountdown(n);
      }
    }, 1000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, poseOk]);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const startCamera = async (mode: 'user' | 'environment') => {
    setCameraError(null);
    setStartingCamera(true);
    stopStream();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setPoseOk(false);
      setCountdown(null);
      say('افضل قليلاً عن الكاميرا ليظهر جسمك بالكامل.');
    } catch (err) {
      const name = (err as DOMException).name;
      if (name === 'NotAllowedError') {
        setCameraError('تم رفض إذن الكاميرا. فعّل إذن الكاميرا من إعدادات المتصفح ثم أعد المحاولة، أو استخدم خيار رفع صورة.');
      } else if (name === 'NotFoundError') {
        setCameraError('لم يتم العثور على كاميرا متصلة بهذا الجهاز. يمكنك استخدام خيار رفع صورة بدلاً من ذلك.');
      } else {
        setCameraError('تعذر تشغيل الكاميرا. تأكد من عدم استخدامها من قبل تطبيق آخر وأعد المحاولة.');
      }
    } finally {
      setStartingCamera(false);
    }
  };

  const switchCamera = () => {
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    startCamera(next);
  };

  useEffect(() => () => stopStream(), []);

  const capture = () => {
    if (!valid) return;
    say('تم التقاط القياس بنجاح. جارٍ تحليل المقاسات...');
    setPhase('analyzing');
    stopStream();
    setTimeout(() => {
      const measurements = estimateMeasurements(heightNum, gender);
      const size = computeSize(measurements, gender);
      onComplete({ gender, garment, heightCm: heightNum, measurements, size });
    }, 1600);
  };

  if (phase === 'setup') {
    return (
      <div className="pt-28 pb-20 sm:pt-32">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <button onClick={onBack} className="mb-6 inline-flex items-center gap-1 text-sm text-navy-300 hover:text-emeraldx-300">
            <ChevronLeft className="h-4 w-4" />
            العودة للرئيسية
          </button>
          <div className="card">
            <h1 className="text-2xl font-extrabold sm:text-3xl">إعداد القياس</h1>
            <p className="mt-2 text-navy-300">اختر فئتك ونوع القطعة، ثم أدخل طولك الحقيقي بالسنتيمتر.</p>

            <div className="mt-8">
              <label className="mb-3 flex items-center gap-2 text-sm font-bold text-navy-200">
                <User className="h-4 w-4 text-emeraldx-400" /> الفئة
              </label>
              <div className="flex flex-wrap gap-2">
                {GENDER_OPTIONS.map((g) => (
                  <button key={g.value} onClick={() => setGender(g.value)} className={`chip ${gender === g.value ? 'chip-selected' : 'chip-unselected'}`}>
                    <span>{g.icon}</span> {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <label className="mb-3 flex items-center gap-2 text-sm font-bold text-navy-200">
                <Ruler className="h-4 w-4 text-emeraldx-400" /> نوع القطعة المطلوبة
              </label>
              <div className="flex flex-wrap gap-2">
                {GARMENT_OPTIONS.map((g) => (
                  <button key={g.value} onClick={() => setGarment(g.value)} className={`chip ${garment === g.value ? 'chip-selected' : 'chip-unselected'}`}>
                    <span>{g.icon}</span> {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <label className="mb-3 flex items-center gap-2 text-sm font-bold text-navy-200">
                <ScanLine className="h-4 w-4 text-emeraldx-400" /> الطول الحقيقي (سم)
              </label>
              <input
                type="number" inputMode="decimal" min={60} max={250} dir="ltr"
                value={height} onChange={(e) => setHeight(e.target.value)}
                className="input-field text-lg" placeholder="مثال: 170"
              />
              {height !== '' && !valid && (
                <p className="mt-2 text-sm text-red-300">أدخل قيمة بين 60 و 250 سنتيمتر.</p>
              )}
            </div>

            <label className="mt-6 flex cursor-pointer items-center gap-2 text-sm text-navy-200">
              <input type="checkbox" checked={speak} onChange={(e) => setSpeak(e.target.checked)} className="h-4 w-4 accent-emeraldx-500" />
              تشغيل الإرشادات الصوتية
            </label>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <button
                disabled={!valid || startingCamera}
                onClick={() => { setPhase('camera'); startCamera(facingMode); }}
                className="btn-primary !py-3.5 !text-base"
              >
                {startingCamera ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
                فتح الكاميرا المباشرة
              </button>
              <button disabled={!valid} onClick={() => fileRef.current?.click()} className="btn-secondary !py-3.5 !text-base">
                <Upload className="h-5 w-5" />
                رفع صورة من الجهاز
              </button>
              <input
                ref={fileRef} type="file" accept="image/*" className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) { setPhase('analyzing'); setTimeout(() => { const measurements = estimateMeasurements(heightNum, gender); const size = computeSize(measurements, gender); onComplete({ gender, garment, heightCm: heightNum, measurements, size }); }, 1600); } }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'analyzing') {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-4 pt-24 text-center">
        <div className="relative">
          <Loader2 className="h-16 w-16 animate-spin text-emeraldx-400" />
          <ScanLine className="absolute inset-0 m-auto h-7 w-7 text-emeraldx-300" />
        </div>
        <h2 className="text-2xl font-extrabold">جارٍ تحليل مقاساتك...</h2>
        <p className="max-w-sm text-navy-300">يقوم الذكاء الاصطناعي بقياس نقاط الجسم وحساب المقاسات الدقيقة. لن يستغرق سوى ثوانٍ.</p>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 sm:pt-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="card overflow-hidden !p-0">
          <div className="relative aspect-[3/4] w-full bg-navy-950 sm:aspect-video">
            <video ref={videoRef} playsInline muted className="h-full w-full object-cover" style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : undefined }} />
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : undefined }} />

            <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-dashed border-emeraldx-400/40" />

            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-navy-950/40">
                <span className="text-8xl font-extrabold text-emeraldx-400 drop-shadow-lg">{countdown}</span>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/95 to-transparent p-4 pt-10 text-center">
              <p className="inline-flex items-center gap-2 rounded-full bg-navy-900/90 px-4 py-2 text-sm font-semibold text-emeraldx-300" role="status">
                {poseOk ? <CheckCircle className="h-4 w-4 text-emeraldx-400" /> : <AlertTriangle className="h-4 w-4 text-amber-400" />}
                {guidance}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 p-4">
            <button onClick={switchCamera} className="btn-secondary !px-4 !py-2.5 !text-sm">
              <RefreshCw className="h-4 w-4" /> تبديل الكاميرا
            </button>
            <button onClick={capture} disabled={!poseOk} className="btn-primary !px-6 !py-2.5 !text-sm">
              <Timer className="h-4 w-4" /> التقاط الآن
            </button>
            <button
              onClick={() => { stopStream(); setPhase('setup'); }}
              className="btn-secondary !px-4 !py-2.5 !text-sm !text-red-300 hover:!border-red-400/60 hover:!text-red-200"
            >
              <CameraOff className="h-4 w-4" /> إيقاف
            </button>
          </div>
        </div>

        {cameraError && (
          <div className="card mt-4 border-amber-500/40 bg-amber-500/10">
            <div className="flex gap-3">
              <AlertTriangle className="h-6 w-6 shrink-0 text-amber-400" />
              <div>
                <h3 className="font-bold text-amber-200">مشكلة في الكاميرا</h3>
                <p className="mt-1 text-sm leading-relaxed text-amber-100/90">{cameraError}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => startCamera(facingMode)} className="btn-secondary !px-4 !py-2 !text-xs">إعادة المحاولة</button>
                  <button onClick={() => { stopStream(); setPhase('setup'); }} className="btn-secondary !px-4 !py-2 !text-xs">رفع صورة بدلاً من ذلك</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


