export type Gender = 'male' | 'female' | 'kids';
export type Garment = 'shirt' | 'pants' | 'dress' | 'thobe';

export interface Measurements {
  shoulder: number;
  chest: number;
  waist: number;
  arm: number;
  leg: number;
  total: number;
}

export interface SizeResult {
  label: string;
  number: number;
}

export interface SavedMeasurement {
  id: string;
  gender: Gender;
  garment: Garment;
  heightCm: number;
  shoulder: number;
  chest: number;
  waist: number;
  arm: number;
  leg: number;
  total: number;
  sizeLabel: string;
  sizeNumber: number;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  affiliateUrl: string;
  sizes: string;
  category: Gender;
  garment: Garment;
}

export const GENDER_OPTIONS: { value: Gender; label: string; icon: string }[] = [
  { value: 'male', label: 'رجالي', icon: '👔' },
  { value: 'female', label: 'نسائي / فساتين', icon: '👗' },
  { value: 'kids', label: 'أطفال', icon: '🧒' },
];

export const GARMENT_OPTIONS: { value: Garment; label: string; icon: string }[] = [
  { value: 'shirt', label: 'قميص / تيشيرت', icon: '👕' },
  { value: 'pants', label: 'بنطلون', icon: '👖' },
  { value: 'dress', label: 'فستان', icon: '👗' },
  { value: 'thobe', label: 'ثوب / عباية', icon: '🥼' },
];

/**
 * Estimates body measurements from the user's real height using
 * standard anthropometric proportions of the human body.
 * Height = 7.5 head units; shoulder ≈ 23% of height, etc.
 */
export function estimateMeasurements(heightCm: number, gender: Gender): Measurements {
  const f = gender === 'female' ? 0.97 : gender === 'kids' ? 0.94 : 1;
  const shoulder = heightCm * 0.232 * f;
  const chest = heightCm * (gender === 'female' ? 0.53 : 0.52) * f;
  const waist = heightCm * (gender === 'female' ? 0.44 : 0.46) * f;
  const arm = heightCm * 0.33;
  const leg = heightCm * 0.47;
  return {
    shoulder: Math.round(shoulder * 10) / 10,
    chest: Math.round(chest * 10) / 10,
    waist: Math.round(waist * 10) / 10,
    arm: Math.round(arm * 10) / 10,
    leg: Math.round(leg * 10) / 10,
    total: Math.round(heightCm * 10) / 10,
  };
}

export function computeSize(m: Measurements, gender: Gender): SizeResult {
  const chest = m.chest;
  const kids = gender === 'kids';
  if (kids) {
    if (chest < 60) return { label: 'XS', number: 4 };
    if (chest < 66) return { label: 'S', number: 6 };
    if (chest < 72) return { label: 'M', number: 8 };
    if (chest < 78) return { label: 'L', number: 10 };
    return { label: 'XL', number: 12 };
  }
  if (chest < 84) return { label: 'XS', number: 38 };
  if (chest < 92) return { label: 'S', number: 40 };
  if (chest < 100) return { label: 'M', number: 42 };
  if (chest < 108) return { label: 'L', number: 44 };
  if (chest < 116) return { label: 'XL', number: 46 };
  if (chest < 124) return { label: 'XXL', number: 48 };
  return { label: '3XL', number: 52 };
}
