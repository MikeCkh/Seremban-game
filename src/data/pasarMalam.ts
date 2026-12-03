import { PasarMalamEventDef } from '../types/game';

export const PASAR_MALAM_OPEN_MINUTES = 17 * 60; // 1020 (5:00 PM)
export const PASAR_MALAM_CLOSE_MINUTES = 24 * 60; // 1440 (12:00 AM Midnight)

export const PASAR_MALAM_EVENTS: PasarMalamEventDef[] = [
  {
    id: 'pm_padang_mps',
    name: 'Pasar Malam Padang MPS',
    district: 'Bandar Seremban · Padang MPS',
    roadName: 'Jalan Yam Tuan',
    cycleDay: 1,
    dayLabel: 'Day 1 (Mon Cycle)',
    openMinutes: PASAR_MALAM_OPEN_MINUTES,
    closeMinutes: PASAR_MALAM_CLOSE_MINUTES,
    centerX: 338,
    centerY: 200,
    spawnX: 338,
    spawnY: 201,
    padBounds: { x1: 334, y1: 199, x2: 341, y2: 201 },
    stallTiles: [
      [335, 200],
      [336, 200],
      [339, 200],
      [340, 200],
    ],
    shopId: 'pasar_malam_padang_mps',
    specialtyItemIds: ['apam_balik', 'ramly_special', 'air_katira', 'wau_bulan'],
    vendorName: 'Mak Cik Zaiton & Abang Ramly',
    description:
      'String lights illuminate the historic Padang MPS lawn beside the Clocktower with sizzling burgers, crispy apam balik, and chilled air katira.',
  },
  {
    id: 'pm_taman_koop',
    name: 'Pasar Malam Taman Koop',
    district: 'Taman Koop · Jalan Zamrud',
    roadName: 'Jalan Zamrud Utara',
    cycleDay: 3,
    dayLabel: 'Day 3 (Wed Cycle)',
    openMinutes: PASAR_MALAM_OPEN_MINUTES,
    closeMinutes: PASAR_MALAM_CLOSE_MINUTES,
    centerX: 351,
    centerY: 257,
    spawnX: 351,
    spawnY: 259,
    padBounds: { x1: 347, y1: 256, x2: 354, y2: 259 },
    stallTiles: [
      [348, 257],
      [349, 257],
      [352, 257],
      [353, 257],
    ],
    shopId: 'pasar_malam_taman_koop',
    specialtyItemIds: ['ayam_percik', 'putu_piring', 'keropok_lekor', 'wau_bulan'],
    vendorName: 'Pak Hamid Percik',
    description:
      'Neighbourhood evening bazaar along Jalan Zamrud famous for smoky charcoal ayam percik, warm putu piring, and crisp keropok lekor.',
  },
  {
    id: 'pm_centrio_s2',
    name: 'Pasar Malam Centrio S2',
    district: 'Seremban 2 · Centrio & Uptown',
    roadName: 'Persiaran S2 B1',
    cycleDay: 5,
    dayLabel: 'Day 5 (Fri Cycle)',
    openMinutes: PASAR_MALAM_OPEN_MINUTES,
    closeMinutes: PASAR_MALAM_CLOSE_MINUTES,
    centerX: 202,
    centerY: 162,
    spawnX: 202,
    spawnY: 164,
    padBounds: { x1: 198, y1: 161, x2: 205, y2: 164 },
    stallTiles: [
      [199, 162],
      [200, 162],
      [203, 162],
      [204, 162],
    ],
    shopId: 'pasar_malam_centrio_s2',
    specialtyItemIds: ['ramly_special', 'tau_fu_fah', 'keropok_lekor', 'wau_bulan'],
    vendorName: 'Kak Nora & Uncle Tan',
    description:
      'Friday night pop-up market in Seremban 2 with ginger tau fu fah, Ramly specials, and glowing Wau Bulan lanterns.',
  },
  {
    id: 'pm_nilai_sentral',
    name: 'Pasar Malam Dataran Nilai',
    district: 'Bandar Baru Nilai · AEON Plaza',
    roadName: 'Persiaran Pusat Bandar Nilai',
    cycleDay: 6,
    dayLabel: 'Day 6 (Sat Cycle)',
    openMinutes: PASAR_MALAM_OPEN_MINUTES,
    closeMinutes: PASAR_MALAM_CLOSE_MINUTES,
    centerX: 294,
    centerY: 54,
    spawnX: 294,
    spawnY: 56,
    padBounds: { x1: 290, y1: 53, x2: 297, y2: 56 },
    stallTiles: [
      [291, 54],
      [292, 54],
      [295, 54],
      [296, 54],
    ],
    shopId: 'pasar_malam_nilai',
    specialtyItemIds: ['ayam_percik', 'air_katira', 'tau_fu_fah', 'wau_bulan'],
    vendorName: 'Haji Ismail Bazaar',
    description:
      'Bustling Saturday night student & family market outside AEON Nilai featuring smoky percik grills and cool katira drinks.',
  },
  {
    id: 'pm_lukut_waterfront',
    name: 'Pasar Malam Lukut Waterfront',
    district: 'Lukut · Sungai Lukut Promenade',
    roadName: 'Jalan Besar Lukut',
    cycleDay: 7,
    dayLabel: 'Day 7 (Sun Cycle)',
    openMinutes: PASAR_MALAM_OPEN_MINUTES,
    closeMinutes: PASAR_MALAM_CLOSE_MINUTES,
    centerX: 19,
    centerY: 244,
    spawnX: 19,
    spawnY: 246,
    padBounds: { x1: 15, y1: 243, x2: 22, y2: 246 },
    stallTiles: [
      [16, 244],
      [17, 244],
      [20, 244],
      [21, 244],
    ],
    shopId: 'pasar_malam_lukut',
    specialtyItemIds: ['keropok_lekor', 'apam_balik', 'putu_piring', 'wau_bulan'],
    vendorName: 'Kak Lina Sungai Lukut',
    description:
      'Breezy Sunday coastal night market beside Sungai Lukut serving hot Losong keropok lekor, apam balik, and coconut putu piring.',
  },
];

export const PASAR_MALAM_WEEK_DAYS: {
  cycleDay: number;
  label: string;
  event: PasarMalamEventDef | null;
}[] = [1, 2, 3, 4, 5, 6, 7].map((cycleDay) => ({
  cycleDay,
  label: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][cycleDay - 1],
  event: PASAR_MALAM_EVENTS.find((e) => e.cycleDay === cycleDay) || null,
}));

export function getCycleDay(day: number): number {
  const safeDay = Math.max(1, Math.floor(day));
  return ((safeDay - 1) % 7) + 1;
}

export function getPasarMalamForDay(day: number): PasarMalamEventDef | null {
  const cd = getCycleDay(day);
  return PASAR_MALAM_EVENTS.find((e) => e.cycleDay === cd) || null;
}

export function isPasarMalamOpenNow(day: number, minutes: number): boolean {
  const evt = getPasarMalamForDay(day);
  if (!evt) return false;
  const m = ((minutes % 1440) + 1440) % 1440;
  return m >= evt.openMinutes && m < evt.closeMinutes;
}

export function getActivePasarMalam(day: number, minutes: number): PasarMalamEventDef | null {
  if (!isPasarMalamOpenNow(day, minutes)) return null;
  return getPasarMalamForDay(day);
}

export function getNextPasarMalam(
  day: number,
  minutes: number
): { event: PasarMalamEventDef; daysUntil: number; opensToday: boolean } {
  const todayEvt = getPasarMalamForDay(day);
  const m = ((minutes % 1440) + 1440) % 1440;
  if (todayEvt && m < todayEvt.closeMinutes) {
    return { event: todayEvt, daysUntil: 0, opensToday: true };
  }
  for (let offset = 1; offset <= 7; offset++) {
    const evt = getPasarMalamForDay(day + offset);
    if (evt) {
      return { event: evt, daysUntil: offset, opensToday: false };
    }
  }
  return { event: PASAR_MALAM_EVENTS[0], daysUntil: 1, opensToday: false };
}

export function isPasarMalamSolidAt(tx: number, ty: number, day: number, minutes: number): boolean {
  const active = getActivePasarMalam(day, minutes);
  if (!active) return false;
  for (const [sx, sy] of active.stallTiles) {
    if (sx === tx && sy === ty) return true;
  }
  return false;
}

export function formatTimeRemainingToClose(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  const rem = Math.max(0, Math.round(PASAR_MALAM_CLOSE_MINUTES - m));
  const hrs = Math.floor(rem / 60);
  const mins = rem % 60;
  if (hrs > 0) return `${hrs}h ${mins}m left`;
  return `${mins}m left`;
}
