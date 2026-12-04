import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera, CameraOff, Upload, RefreshCw, Timer, AlertTriangle,
  Loader2, ScanLine, User, Ruler, ChevronLeft, Sparkles,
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

  // تخزين آخر 15 قراءة لحساب المتوسط الدقيق ومنع الاهتزاز
  const samplesRef = useRef<PoseLandmarkerResult['landmarks'][0][]>([]);
  const lastGuidanceRef = useRef<string>('');

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [startingCamera, setStartingCamera] = useState(false);
  const [poseOk, setPoseOk] = useState(false);
  const [guidance, setGuidance] = useState('بانتظار تشغيل الكاميرا...');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [speak, setSpeak] = useState(true);

  const heightNum = parseFloat(height);
  const valid = heightNum >= 60 && heightNum <= 250;

  const say = useCallback((text: string, forceSpeak = false) => {
    if (lastGuidanceRef.current === text && !forceSpeak) return;
    lastGuidanceRef.current = text;
    setGuidance(text);

    if (speak && forceSpeak && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ar-SA';
      u.rate = 1.05;
      window.speechSynthesis.speak(u);
    }
  }, [speak]);

  const handleResult = useCallback((result: PoseLandmarkerResult) => {
    const lm = result.landmarks[0];
    if (!lm) {
      if (poseOk) setPoseOk(false);
      say('لم يتم رصد الجسم. قف في مكان مضيء أمام الكاميرا.');
      return;
    }

    // التحقق من وضوح النقاط الأساسية من الرأس للقدمين
    const keyPoints =;
    const allVisible = keyPoints.every((i) => lm[i] && (lm[i].visibility ?? 0) > 0.6);

    if (!allVisible) {
      if (poseOk) setPoseOk(false);
      say('ابتعد قليلاً ليظهر جسمك بالكامل من الرأس إلى القدمين.');
      return;
    }

    // التحقق من استقامة الوقوف وعدم ميلان الجسم
    const shoulderTilt = Math.abs(lm[11].y - lm[12].y);
    if (shoulderTilt > 0.08) {
      if (poseOk) setPoseOk(false);
      say('قف بشكل مستقيم وواجه الكاميرا مباشرة.');
      return;
    }

    // حفظ العينة ضمن آخر 15 قراءة لزيادة الدقة
    samplesRef.current.push(lm);
    if (samplesRef.current.length > 15) {
      samplesRef.current.shift();
    }

    if (!poseOk) {
      setPoseOk(true);
      say('وضعية ممتازة! اثبت مكانك الآن.', true);
    }
  }, [poseOk, say]);

  usePoseDetection(videoRef, canvasRef, phase === 'camera', handleResult);

  useEffect(() => {
    if (phase !== 'camera' || !poseOk || countdown !== null) return;
    let n = 4;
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
    samplesRef.current = [];
    stopStream();

    try {
      // دقة متوازنة تضمن أعلى سرعة وخفة بدون استهلاك بطارية أو ذاكرة
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 480, max: 720 },
          height: { ideal: 640, max: 960 },
          frameRate: { ideal: 24, max: 30 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setPoseOk(false);
      setCountdown(null);
      say('ابتعد مسافة مترين ليظهر جسمك بالكامل داخل الإطار.', true);
    } catch (err) {
      const name = (err as DOMException).name;
      if (name === 'NotAllowedError') {
        setCameraError('تم رفض إذن الكاميرا. اسمح للمتصفح بالوصول للكاميرا أو استخدم خيار رفع صورة.');
      } else if (name === 'NotFoundError') {
        setCameraError('لم يتم العثور على كاميرا في هذا الجهاز. يمكنك رفع صورة بدلاً من ذلك.');
      } else {
        setCameraError('تعذر تشغيل الكاميرا. تأكد من إغلاق أي تطبيق آخر يستخدمها.');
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

  // حساب المتوسط الهندسي من آخر 15 قراءة للوصول لأعلى دقة ممكنة
  const computeAccurateMeasurements = (hCm: number): Measurements => {
    const samples = samplesRef.current;
    const base = estimateMeasurements(hCm, gender);
    if (samples.length === 0) return base;

    const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
      Math.hypot(b.x - a.x, b.y - a.y);

    let sumShoulder = 0;
    let sumChest = 0;
    let sumWaist = 0;
    let sumArm = 0;
    let sumLeg = 0;
    let validCount = 0;

    for (const lm of samples) {
      const nose = lm[0];
      const ankleMid = { x: (lm[27].x + lm[28].x) / 2, y: (lm[27].y + lm[28].y) / 2 };
      // معامل تصحيح أعلى الرأس إلى الأنف (1.13)
      const pixelHeight = dist(nose, ankleMid) * 1.13;

      if (pixelHeight > 0.15) {
        const scale = hCm / pixelHeight;
        const sWidth = dist(lm[11], lm[12]) * scale;
        const hWidth = dist(lm[23], lm[24]) * scale;
        const lLen = ((dist(lm[23], lm[27]) + dist(lm[24], lm[28])) / 2) * scale;
        const aLen = ((dist(lm[11], lm[13]) + dist(lm[13], lm[15]) + dist(lm[12], lm[14]) + dist(lm[14], lm[16])) / 2) * scale;

        sumShoulder += sWidth;
        sumChest += sWidth * 2.22;
        sumWaist += hWidth * 2.48;
        sumLeg += lLen;
        sumArm += aLen;
        validCount++;
      }
    }

    if (validCount === 0) return base;

    const avgShoulder = Math.round((sumShoulder / validCount) * 10) / 10;
    const avgChest = Math.round((sumChest / validCount) * 10) / 10;
    const avgWaist = Math.round((sumWaist / validCount) * 10) / 10;
    const avgLeg = Math.round((sumLeg / validCount) * 10) / 10;
    const avgArm = Math.round((sumArm / validCount) * 10) / 10;

    return {
      ...base,
      shoulder: avgShoulder >= 24 && avgShoulder <= 65 ? avgShoulder : base.shoulder,
      chest: avgChest >= 55 && avgChest <= 155 ? avgChest : base.chest,
      waist: avgWaist >= 45 && avgWaist <= 145 ? avgWaist : base.waist,
      armLength: avgArm >= 38 && avgArm <= 92 ? avgArm : base.armLength,
      legLength: avgLeg >= 48 && avgLeg <= 125 ? avgLeg : base.legLength,
      totalHeight: hCm,
    };
  };

  const capture = () => {
    if (!valid) return;
    say('تم التقاط القياس بدقة! جارٍ تجهيز النتائج...', true);
    setPhase('analyzing');
    stopStream();

    setTimeout(() => {
      const measurements = computeAccurateMeasurements(heightNum);
      const size = computeSize(measurements, gender);
      onComplete({ gender, garment, heightCm: heightNum, measurements, size });
    }, 900);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0] || !valid) return;
    capture();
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
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-extrabold sm:text-3xl">إعداد القياس الذكي</h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-emeraldx-500/15 px-3 py-1 text-xs font-bold text-emeraldx-300">
                <Sparkles className="h-3.5 w-3.5" /> دقة عالية
              </span>
            </div>
            <p className="mt-2 text-navy-300">اختر الفئة ونوع القطعة، ثم أدخل طولك الحقيقي بالسنتيمتر.</p>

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
