import {
  BuildingDef,
  Direction,
  NPCDef,
  NPCLocationSlot,
  NPCRuntime,
  TileKind,
  TimeOfDaySlot,
} from '../types/game';
import { isTileSolid } from '../engine/worldHelpers';
import { BUILDINGS } from './buildings';
import { NPCS } from './npcs';

export const TIME_OF_DAY_META: Record<
  TimeOfDaySlot,
  { label: string; shortLabel: string; range: string }
> = {
  morning: { label: 'Morning', shortLabel: 'Morning', range: '6:00 AM – 12:00 PM' },
  afternoon: { label: 'Afternoon', shortLabel: 'Afternoon', range: '12:00 PM – 5:30 PM' },
  evening: { label: 'Evening', shortLabel: 'Evening', range: '5:30 PM – 9:30 PM' },
  night: { label: 'Night', shortLabel: 'Night', range: '9:30 PM – 6:00 AM' },
};

export function getTimeOfDaySlot(minutes: number): TimeOfDaySlot {
  const m = ((minutes % 1440) + 1440) % 1440;
  if (m >= 360 && m < 720) return 'morning';
  if (m >= 720 && m < 1050) return 'afternoon';
  if (m >= 1050 && m < 1290) return 'evening';
  return 'night';
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isWalkableOutdoorTile(tile: TileKind | undefined): boolean {
  return Boolean(tile && !isTileSolid(tile) && tile !== 'water' && tile !== 'door' && tile !== 'rail');
}

function isWalkableIndoorTile(tile: TileKind | undefined): boolean {
  return Boolean(
    tile && !isTileSolid(tile) && tile !== 'door' && tile !== 'exit_mat' && tile !== 'water'
  );
}

interface BuildingSpatialCache {
  safeFloorCache: Map<string, [number, number][]>;
  residentialPool: BuildingDef[];
  socialPool: BuildingDef[];
}

let cachedSpatial: BuildingSpatialCache | null = null;

function getSpatialCache(): BuildingSpatialCache {
  if (cachedSpatial) return cachedSpatial;

  const safeFloorCache = new Map<string, [number, number][]>();
  const residentialPool: BuildingDef[] = [];
  const socialPool: BuildingDef[] = [];

  for (const b of Object.values(BUILDINGS)) {
    const safe: [number, number][] = [];
    for (let y = 2; y < b.height - 2; y++) {
      for (let x = 2; x < b.width - 2; x++) {
        if (isWalkableIndoorTile(b.tiles[y]?.[x])) {
          safe.push([x, y]);
        }
      }
    }
    if (safe.length === 0) {
      safe.push([Math.max(2, Math.floor(b.spawnX)), Math.max(2, Math.floor(b.spawnY) - 1)]);
    }
    safeFloorCache.set(b.id, safe);

    // Exclude player's personal home so neighbours sleep at inns, homestays & resorts
    if (
      b.id !== 'home' &&
      /hotel|inn|homestay|residen|villa|lodge|suite|chalet|resort|hostel/i.test(
        `${b.id} ${b.name}`
      )
    ) {
      residentialPool.push(b);
    }

    if (
      /kopitiam|bistro|cafe|kafe|warung|mall|mydin|aeon|lotus|giant|gateway|masjid|surau|badminton|futsal|hall|park|bakery|roti|kopi|siew_pau|club/i.test(
        `${b.id} ${b.name} ${b.subtitle}`
      )
    ) {
      socialPool.push(b);
    }
  }

  cachedSpatial = { safeFloorCache, residentialPool, socialPool };
  return cachedSpatial;
}

function pickIndoorTile(buildingId: string, seedKey: string, prefX?: number, prefY?: number): [number, number] {
  const b = BUILDINGS[buildingId];
  if (!b) return [5, 4];
  if (
    prefX !== undefined &&
    prefY !== undefined &&
    isWalkableIndoorTile(b.tiles[prefY]?.[prefX])
  ) {
    return [prefX, prefY];
  }
  const cache = getSpatialCache();
  const safe = cache.safeFloorCache.get(buildingId);
  if (!safe || safe.length === 0) return [Math.floor(b.spawnX), Math.max(2, Math.floor(b.spawnY) - 1)];
  const idx = hashString(seedKey) % safe.length;
  return safe[idx];
}

function findSafeOutdoorTile(
  outdoorMap: TileKind[][],
  targetX: number,
  targetY: number,
  maxRadius = 6
): [number, number] {
  const tx = Math.round(targetX);
  const ty = Math.round(targetY);
  if (isWalkableOutdoorTile(outdoorMap[ty]?.[tx])) {
    return [tx, ty];
  }
  for (let r = 1; r <= maxRadius; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
        const nx = tx + dx;
        const ny = ty + dy;
        if (isWalkableOutdoorTile(outdoorMap[ny]?.[nx])) {
          return [nx, ny];
        }
      }
    }
  }
  return [337, 199]; // Padang MPS Clocktower safe fallback
}

function getNpcWorldAnchor(npc: NPCDef): [number, number] {
  if (npc.sceneId === 'outdoor') return [npc.x, npc.y];
  const b = BUILDINGS[npc.sceneId];
  if (b) return [b.outdoorDoorX, b.outdoorDoorY + 1];
  return [337, 199];
}

function findNearestBuildings(
  pool: BuildingDef[],
  wx: number,
  wy: number,
  excludeId: string,
  count: number
): BuildingDef[] {
  const ranked: { b: BuildingDef; distSq: number }[] = [];
  for (const b of pool) {
    if (b.id === excludeId) continue;
    const dx = b.outdoorDoorX - wx;
    const dy = b.outdoorDoorY - wy;
    ranked.push({ b, distSq: dx * dx + dy * dy });
  }
  ranked.sort((a, b) => a.distSq - b.distSq);
  return ranked.slice(0, count).map((r) => r.b);
}

function is24HourPost(npc: NPCDef): boolean {
  const b = npc.sceneId !== 'outdoor' ? BUILDINGS[npc.sceneId] : undefined;
  const hay = `${npc.id} ${npc.role} ${npc.locationLabel} ${b?.name || ''} ${b?.subtitle || ''}`;
  return /hospital|klinik|clinic|bomba|polis|ipd|toll|tol |petronas|shell|petron|caltex|7-eleven|kk super|family ?mart|mamak|al-bistro|bistro|hotel|inn|resort|homestay|villa|chalet|suite|lodge/i.test(
    hay
  );
}

function isNightOpenVenue(npc: NPCDef): boolean {
  const b = npc.sceneId !== 'outdoor' ? BUILDINGS[npc.sceneId] : undefined;
  const hay = `${npc.role} ${npc.locationLabel} ${b?.name || ''} ${b?.subtitle || ''}`;
  return /mall|aeon|lotus|mydin|giant|gateway|bistro|cafe|kafe|kopi|warung|sukan|badminton|futsal|stadium|masjid|surau|cinema|food|supper|satay|seafood|night/i.test(
    hay
  );
}

interface CoreScheduleSeed {
  morning?: Partial<NPCLocationSlot> & { sceneId: string };
  afternoon?: Partial<NPCLocationSlot> & { sceneId: string };
  evening?: Partial<NPCLocationSlot> & { sceneId: string };
  night?: Partial<NPCLocationSlot> & { sceneId: string };
}

// Bespoke multi-zone daily routines for the 32 core named Seremban townsfolk
const CORE_SCHEDULES: Record<string, CoreScheduleSeed> = {
  ah_chong: {
    morning: { sceneId: 'kopitiam', x: 4, y: 3, locationLabel: 'Kedai Kopi Dato’ Bandar', dir: 'down', activity: 'Brewing first pot of Hainanese Kopi O' },
    afternoon: { sceneId: 'kopitiam', x: 6, y: 4, locationLabel: 'Kedai Kopi Dato’ Bandar', dir: 'left', activity: 'Serving afternoon kaya toast & teh tarik' },
    evening: { sceneId: 'outdoor', x: 346, y: 219, locationLabel: 'Taman Tasik Seremban', dir: 'right', activity: 'Taking an evening stroll by Taman Tasik' },
    night: { sceneId: 'taman_tasik_hotel', x: 5, y: 5, locationLabel: 'Klana Resort Residence', dir: 'down', activity: 'Resting at Klana Resort for the night' },
  },
  mei: {
    morning: { sceneId: 'siew_pau', x: 6, y: 4, locationLabel: 'Kedai Siew Pau Empayar', dir: 'down', activity: 'Baking golden morning Siew Pau batches' },
    afternoon: { sceneId: 'siew_pau', x: 5, y: 4, locationLabel: 'Kedai Siew Pau Empayar', dir: 'down', activity: 'Packing takeaway Siew Pau boxes' },
    evening: { sceneId: 'palm_mall', x: 7, y: 5, locationLabel: 'Palm Mall Seremban', dir: 'left', activity: 'Browsing evening treats at Palm Mall' },
    night: { sceneId: 'd_sora_hotel', x: 4, y: 4, locationLabel: 'Palm Seremban Residence', dir: 'down', activity: 'Resting at Kemayan Square for the night' },
  },
  timah: {
    morning: { sceneId: 'pasar', x: 11, y: 5, locationLabel: 'Pasar Besar Seremban', dir: 'left', activity: 'Selling fresh kampung fruits & cili api' },
    afternoon: { sceneId: 'pasar', x: 10, y: 5, locationLabel: 'Pasar Besar Seremban', dir: 'down', activity: 'Sorting afternoon turmeric & spices' },
    evening: { sceneId: 'warung_koop', x: 6, y: 4, locationLabel: 'Warung Taman Koop', dir: 'left', activity: 'Enjoying evening teh tarik with neighbours' },
    night: { sceneId: 'taman_tasik_hotel', x: 8, y: 4, locationLabel: 'Klana Resort Residence', dir: 'down', activity: 'Home for the night near Lorong Tasik' },
  },
  ramli: {
    morning: { sceneId: 'pasar', x: 5, y: 6, locationLabel: 'Pasar Besar Seremban', dir: 'right', activity: 'Chatting & shopping at Pasar Besar' },
    afternoon: { sceneId: 'kopitiam', x: 7, y: 5, locationLabel: 'Kedai Kopi Dato’ Bandar', dir: 'left', activity: 'Reading the afternoon paper over Kopi O' },
    evening: { sceneId: 'outdoor', x: 337, y: 199, locationLabel: 'Padang MPS Clocktower', dir: 'down', activity: 'Watching sunset at Padang MPS' },
    night: { sceneId: 'taman_tasik_hotel', x: 9, y: 5, locationLabel: 'Klana Resort Residence', dir: 'left', activity: 'Turning in for the night' },
  },
  salleh: {
    morning: { sceneId: 'station', x: 4, y: 4, locationLabel: 'Stesen Keretapi Seremban', dir: 'down', activity: 'Dispatching morning KTM Komuter trains' },
    afternoon: { sceneId: 'station', x: 6, y: 4, locationLabel: 'Stesen Keretapi Seremban', dir: 'right', activity: 'Welcoming afternoon ETS travellers' },
    evening: { sceneId: 'kopitiam', x: 5, y: 5, locationLabel: 'Kedai Kopi Dato’ Bandar', dir: 'up', activity: 'Unwinding after his railway shift' },
    night: { sceneId: 'd_sora_hotel', x: 6, y: 4, locationLabel: 'Palm Seremban Residence', dir: 'down', activity: 'Off-duty & resting for the night' },
  },
  aminah: {
    morning: { sceneId: 'muzium', x: 7, y: 4, locationLabel: 'Kompleks Kraf & Adat', dir: 'down', activity: 'Curating Minangkabau craft exhibits' },
    afternoon: { sceneId: 'muzium', x: 5, y: 5, locationLabel: 'Kompleks Kraf & Adat', dir: 'right', activity: 'Hosting afternoon heritage visitors' },
    evening: { sceneId: 'outdoor', x: 346, y: 219, locationLabel: 'Taman Tasik Island', dir: 'down', activity: 'Writing heritage notes by the lake' },
    night: { sceneId: 'temiang_klana', x: 5, y: 4, locationLabel: 'Temiang Hillside Inn', dir: 'down', activity: 'Resting at Temiang residence' },
  },
  sifu_lim: {
    morning: { sceneId: 'temple', x: 6, y: 4, locationLabel: 'Pavilion Bukit Jung', dir: 'down', activity: 'Lighting morning sandalwood incense' },
    afternoon: { sceneId: 'temple', x: 4, y: 5, locationLabel: 'Pavilion Bukit Jung', dir: 'right', activity: 'Tending the temple courtyard lanterns' },
    evening: { sceneId: 'kopitiam', x: 8, y: 4, locationLabel: 'Kedai Kopi Dato’ Bandar', dir: 'left', activity: 'Sipping herbal tea with old friends' },
    night: { sceneId: 'temple', x: 6, y: 4, locationLabel: 'Pavilion Bukit Jung Quarters', dir: 'down', activity: 'Keeping peaceful night lantern watch' },
  },
  zul: {
    morning: { sceneId: 'outdoor', x: 346, y: 219, locationLabel: 'Taman Tasik Jetty', dir: 'left', activity: 'Preparing swan paddleboats on Taman Tasik' },
    afternoon: { sceneId: 'tasik_kiosk', x: 4, y: 3, locationLabel: 'Kiosk Taman Tasik', dir: 'down', activity: 'Scooping icy cendol in midday heat' },
    evening: { sceneId: 'tasik_kiosk', x: 4, y: 4, locationLabel: 'Kiosk Taman Tasik', dir: 'down', activity: 'Serving dusk cendol by the lakeside' },
    night: { sceneId: 'taman_tasik_hotel', x: 10, y: 4, locationLabel: 'Klana Resort Residence', dir: 'left', activity: 'Resting after closing the lakeside kiosk' },
  },
  aisyah: {
    morning: { sceneId: 'outdoor', x: 337, y: 199, locationLabel: 'Padang MPS Clocktower', dir: 'down', activity: 'Sketching Padang MPS heritage facades' },
    afternoon: { sceneId: 'palm_mall', x: 4, y: 5, locationLabel: 'Palm Mall Seremban', dir: 'right', activity: 'Cooling off & sketching café life indoors' },
    evening: { sceneId: 'outdoor', x: 346, y: 219, locationLabel: 'Taman Tasik Island', dir: 'up', activity: 'Painting sunset reflections on the lake' },
    night: { sceneId: 'd_sora_hotel', x: 8, y: 5, locationLabel: 'Palm Seremban Residence', dir: 'down', activity: 'Sorting sketchbook pages at home' },
  },
  raju: {
    morning: { sceneId: 'outdoor', x: 346, y: 219, locationLabel: 'Taman Tasik Island', dir: 'right', activity: 'Brisk morning walk around Taman Tasik' },
    afternoon: { sceneId: 'kopitiam', x: 4, y: 5, locationLabel: 'Kedai Kopi Dato’ Bandar', dir: 'up', activity: 'Sharing afternoon stories over Teh Tarik' },
    evening: { sceneId: 'outdoor', x: 275, y: 227, locationLabel: 'Padang Taman Oakland', dir: 'left', activity: 'Evening tai-chi stretch at Oakland Park' },
    night: { sceneId: 'mambau_resort', x: 6, y: 4, locationLabel: 'Mambau Country Inn', dir: 'down', activity: 'Heading home to Mambau for the night' },
  },
  mike: {
    morning: { sceneId: 'mike_man_motor', x: 4, y: 4, locationLabel: 'Mike & Man Motor Sdn. Bhd.', dir: 'down', activity: 'Tuning morning kapcai & Myvi engines' },
    afternoon: { sceneId: 'mike_man_motor', x: 6, y: 4, locationLabel: 'Mike & Man Motor Sdn. Bhd.', dir: 'right', activity: 'Checking workshop alignments & repairs' },
    evening: { sceneId: 'oakland_bistro', x: 6, y: 4, locationLabel: 'Bistro Taman Oakland', dir: 'left', activity: 'Grabbing Char Kway Teow supper after work' },
    night: { sceneId: 'mambau_resort', x: 4, y: 5, locationLabel: 'Mambau Country Inn', dir: 'down', activity: 'Heading home to rest for the night' },
  },
  man: {
    morning: { sceneId: 'mike_man_motor', x: 10, y: 5, locationLabel: 'Mike & Man Motor Sdn. Bhd.', dir: 'left', activity: 'Servicing kapcais in the workshop bay' },
    afternoon: { sceneId: 'mike_man_motor', x: 8, y: 5, locationLabel: 'Mike & Man Motor Sdn. Bhd.', dir: 'down', activity: 'Calibrating workshop tools & spare parts' },
    evening: { sceneId: 'warung_koop', x: 5, y: 5, locationLabel: 'Warung Taman Koop', dir: 'right', activity: 'Unwinding with evening Teh Ais' },
    night: { sceneId: 'mambau_resort', x: 9, y: 4, locationLabel: 'Mambau Country Inn', dir: 'left', activity: 'Resting at home in Mambau' },
  },
  ros: {
    morning: { sceneId: 'warung_koop', x: 4, y: 3, locationLabel: 'Warung & Kedai Taman Koop', dir: 'down', activity: 'Prepping nasi lemak & kuih for morning' },
    afternoon: { sceneId: 'warung_koop', x: 5, y: 4, locationLabel: 'Warung & Kedai Taman Koop', dir: 'down', activity: 'Serving afternoon laksa & icy drinks' },
    evening: { sceneId: 'warung_koop', x: 4, y: 4, locationLabel: 'Warung & Kedai Taman Koop', dir: 'left', activity: 'Serving neighbourhood dinner regulars' },
    night: { sceneId: 'sen_dsora_prima', x: 5, y: 4, locationLabel: 'Prima Senawang Residence', dir: 'down', activity: 'Resting at home after closing the warung' },
  },
  din: {
    morning: { sceneId: 'outdoor', x: 352, y: 256, locationLabel: 'Taman Koop · Padang Zamrud', dir: 'down', activity: 'Watering hibiscus beds around Padang Zamrud' },
    afternoon: { sceneId: 'warung_koop', x: 7, y: 5, locationLabel: 'Warung & Kedai Taman Koop', dir: 'left', activity: 'Stopping indoors for iced Milo & shade' },
    evening: { sceneId: 'outdoor', x: 352, y: 256, locationLabel: 'Taman Koop · Padang Zamrud', dir: 'right', activity: 'Chatting with families on the evening green' },
    night: { sceneId: 'sen_dsora_prima', x: 8, y: 5, locationLabel: 'Prima Senawang Residence', dir: 'down', activity: 'Home for the night' },
  },
  siti: {
    morning: { sceneId: 'palm_mall', x: 3, y: 5, locationLabel: 'Palm Mall Seremban', dir: 'down', activity: 'Brewing brown-sugar boba pearls' },
    afternoon: { sceneId: 'palm_mall', x: 5, y: 5, locationLabel: 'Palm Mall Seremban', dir: 'right', activity: 'Serving afternoon mall shoppers' },
    evening: { sceneId: 'outdoor', x: 300, y: 178, locationLabel: 'Palm Mall Promenade', dir: 'down', activity: 'Taking an evening stroll outside Palm Mall' },
    night: { sceneId: 'd_sora_hotel', x: 7, y: 5, locationLabel: 'Palm Seremban Residence', dir: 'left', activity: 'Resting at home in Kemayan Square' },
  },
  jason: {
    morning: { sceneId: 'palm_mall', x: 9, y: 5, locationLabel: 'Palm Mall Seremban', dir: 'down', activity: 'Prepping cinema lobby & arcade machines' },
    afternoon: { sceneId: 'palm_mall', x: 11, y: 6, locationLabel: 'Palm Mall Seremban', dir: 'left', activity: 'Welcoming afternoon matinee moviegoers' },
    evening: { sceneId: 'palm_mall', x: 10, y: 5, locationLabel: 'Palm Mall Seremban', dir: 'down', activity: 'Hosting evening cinema crowd' },
    night: { sceneId: 'd_sora_hotel', x: 10, y: 4, locationLabel: 'Palm Seremban Residence', dir: 'down', activity: 'Heading home after the last screening' },
  },
  mei_ling: {
    morning: { sceneId: 'gateway', x: 4, y: 4, locationLabel: 'Seremban Gateway', dir: 'down', activity: 'Opening Gateway Café with morning lattes' },
    afternoon: { sceneId: 'gateway', x: 6, y: 5, locationLabel: 'Seremban Gateway', dir: 'left', activity: 'Chatting with travellers along the PLUS link' },
    evening: { sceneId: 'aeon_s2', x: 6, y: 5, locationLabel: 'AEON Mall Seremban 2', dir: 'right', activity: 'Evening grocery & boutique trip at AEON S2' },
    night: { sceneId: 's2_hotel_garden', x: 5, y: 4, locationLabel: 'Hotel Seri S2 Residence', dir: 'down', activity: 'Resting at Seremban 2 for the night' },
  },
  faizal: {
    morning: { sceneId: 'toll_booth', x: 4, y: 4, locationLabel: 'Plaza Tol Seremban', dir: 'down', activity: 'Overseeing morning PLUS Exit 218 lanes' },
    afternoon: { sceneId: 'oakland_bistro', x: 6, y: 5, locationLabel: 'Bistro Taman Oakland', dir: 'left', activity: 'Lunch break at Bistro Taman Oakland' },
    evening: { sceneId: 'toll_booth', x: 4, y: 4, locationLabel: 'Plaza Tol Seremban', dir: 'down', activity: 'Monitoring golden-hour highway traffic' },
    night: { sceneId: 'toll_booth', x: 5, y: 4, locationLabel: 'Plaza Tol Seremban (24h)', dir: 'down', activity: '24-hour PLUS Toll night shift supervision' },
  },
  uncle_tan: {
    morning: { sceneId: 'pasar', x: 8, y: 5, locationLabel: 'Pasar Besar Seremban', dir: 'right', activity: 'Hand-picking fresh prawns & chives at Pasar' },
    afternoon: { sceneId: 'oakland_bistro', x: 4, y: 3, locationLabel: 'Bistro Taman Oakland', dir: 'down', activity: 'Firing up the wok for afternoon diners' },
    evening: { sceneId: 'oakland_bistro', x: 5, y: 4, locationLabel: 'Bistro Taman Oakland', dir: 'down', activity: 'Serving sizzling Char Kway Teow supper' },
    night: { sceneId: 'd_sora_hotel', x: 5, y: 5, locationLabel: 'Palm Seremban Residence', dir: 'down', activity: 'Heading home after closing the kitchen' },
  },
  nadia: {
    morning: { sceneId: 'outdoor', x: 275, y: 227, locationLabel: 'Padang Taman Oakland', dir: 'down', activity: 'Morning jog through Oakland Park' },
    afternoon: { sceneId: 'columbia_asia', x: 7, y: 5, locationLabel: 'Columbia Asia Hospital', dir: 'left', activity: 'Consulting colleagues at Columbia Asia' },
    evening: { sceneId: 'oakland_bistro', x: 8, y: 5, locationLabel: 'Bistro Taman Oakland', dir: 'left', activity: 'Having evening dinner in Taman Oakland' },
    night: { sceneId: 's2_hotel_garden', x: 7, y: 5, locationLabel: 'Hotel Seri S2 Residence', dir: 'down', activity: 'Resting at home in Seremban 2' },
  },
  hana: {
    morning: { sceneId: 'aeon_s2', x: 5, y: 4, locationLabel: 'AEON Mall Seremban 2', dir: 'down', activity: 'Setting up the AEON S2 Food Hall' },
    afternoon: { sceneId: 'aeon_s2', x: 7, y: 5, locationLabel: 'AEON Mall Seremban 2', dir: 'left', activity: 'Welcoming weekend families at AEON S2' },
    evening: { sceneId: 'outdoor', x: 232, y: 286, locationLabel: 'S2 City Park Promenade', dir: 'up', activity: 'Evening breeze walk through S2 City Park' },
    night: { sceneId: 's2_hotel_garden', x: 9, y: 4, locationLabel: 'Hotel Seri S2 Residence', dir: 'left', activity: 'Home for the night in Seremban 2' },
  },
  kavitha: {
    morning: { sceneId: 'lotus_s2', x: 4, y: 4, locationLabel: 'Lotus’s Seremban 2', dir: 'down', activity: 'Baking warm Pandan Chiffon & kaya puffs' },
    afternoon: { sceneId: 'lotus_s2', x: 6, y: 4, locationLabel: 'Lotus’s Seremban 2', dir: 'right', activity: 'Tending the afternoon bakery counter' },
    evening: { sceneId: 's2_library', x: 6, y: 5, locationLabel: 'Perpustakaan & Kelab S2', dir: 'left', activity: 'Reading quietly at Perpustakaan S2' },
    night: { sceneId: 's2_hotel_garden', x: 4, y: 5, locationLabel: 'Hotel Seri S2 Residence', dir: 'down', activity: 'Home for the night near S2 Park' },
  },
  boss_lim: {
    morning: { sceneId: 'nsk_s2', x: 6, y: 4, locationLabel: 'NSK Trade City Seremban 2', dir: 'down', activity: 'Unloading fresh Negeri Sembilan produce' },
    afternoon: { sceneId: 'nsk_s2', x: 5, y: 5, locationLabel: 'NSK Trade City Seremban 2', dir: 'right', activity: 'Running afternoon wholesale specials' },
    evening: { sceneId: 'gateway', x: 5, y: 4, locationLabel: 'Seremban Gateway', dir: 'left', activity: 'Grabbing evening coffee at Seremban Gateway' },
    night: { sceneId: 'd_sora_hotel', x: 9, y: 4, locationLabel: 'Palm Seremban Residence', dir: 'left', activity: 'Resting for the night' },
  },
  farid: {
    morning: { sceneId: 'stadium_paroi', x: 3, y: 4, locationLabel: 'Stadium Tuanku Abdul Rahman', dir: 'down', activity: 'Leading dawn sprint drills at Stadium Paroi' },
    afternoon: { sceneId: 'stadium_paroi', x: 6, y: 5, locationLabel: 'Stadium Tuanku Abdul Rahman', dir: 'right', activity: 'Prepping pitch cones for afternoon training' },
    evening: { sceneId: 'paroi_hall', x: 6, y: 5, locationLabel: 'Dewan Sukan Paroi', dir: 'left', activity: 'Cheering on evening badminton rallies' },
    night: { sceneId: 'lav_hotel_palm', x: 5, y: 4, locationLabel: 'Paroi Hilltop Inn', dir: 'down', activity: 'Resting at Paroi Hilltop Inn' },
  },
  aiman: {
    morning: { sceneId: 'outdoor', x: 432, y: 196, locationLabel: 'Stadium Paroi Plaza', dir: 'left', activity: 'Morning 5km run around Stadium Paroi' },
    afternoon: { sceneId: 'paroi_hall', x: 7, y: 5, locationLabel: 'Dewan Sukan Paroi', dir: 'down', activity: 'Hydrating & stretching indoors at Paroi Hall' },
    evening: { sceneId: 'outdoor', x: 432, y: 196, locationLabel: 'Stadium Paroi Plaza', dir: 'right', activity: 'Cool-down jog under dusk stadium lights' },
    night: { sceneId: 'lav_hotel_palm', x: 8, y: 4, locationLabel: 'Paroi Hilltop Inn', dir: 'left', activity: 'Sleeping early ahead of tomorrow’s run' },
  },
  hafiz: {
    morning: { sceneId: 'terminal_one', x: 5, y: 4, locationLabel: 'Terminal One Seremban', dir: 'down', activity: 'Dispatching morning myBAS & KL coaches' },
    afternoon: { sceneId: 'terminal_one', x: 6, y: 5, locationLabel: 'Terminal One Seremban', dir: 'right', activity: 'Assisting afternoon Terminal One commuters' },
    evening: { sceneId: 'kopitiam', x: 6, y: 5, locationLabel: 'Kedai Kopi Dato’ Bandar', dir: 'left', activity: 'Enjoying hot dinner at Kedai Kopi' },
    night: { sceneId: 'd_sora_hotel', x: 6, y: 5, locationLabel: 'Palm Seremban Residence', dir: 'down', activity: 'Off-shift & resting for the night' },
  },
  johan: {
    morning: { sceneId: 'club_seremban', x: 4, y: 4, locationLabel: 'Royal Sungei Ujong Club', dir: 'down', activity: 'Organising heritage club archives' },
    afternoon: { sceneId: 'club_seremban', x: 7, y: 4, locationLabel: 'Royal Sungei Ujong Club', dir: 'left', activity: 'Hosting afternoon tea on the veranda' },
    evening: { sceneId: 'outdoor', x: 346, y: 219, locationLabel: 'Taman Tasik Island', dir: 'down', activity: 'Evening stroll beside Taman Tasik gardens' },
    night: { sceneId: 'temiang_klana', x: 8, y: 5, locationLabel: 'Temiang Hillside Inn', dir: 'left', activity: 'Resting at home in Temiang' },
  },
  hakim: {
    morning: { sceneId: 'masjid_negeri', x: 8, y: 4, locationLabel: 'Masjid Negeri Seremban', dir: 'down', activity: 'Morning courtyard welcome at Masjid Negeri' },
    afternoon: { sceneId: 'outdoor', x: 360, y: 223, locationLabel: 'Masjid Negeri Courtyard', dir: 'down', activity: 'Tending shaded palms outside Masjid Negeri' },
    evening: { sceneId: 'masjid_negeri', x: 6, y: 4, locationLabel: 'Masjid Negeri Seremban', dir: 'down', activity: 'Leading calm evening prayers under nine pillars' },
    night: { sceneId: 'masjid_negeri', x: 8, y: 4, locationLabel: 'Masjid Negeri Quarters', dir: 'down', activity: 'Peaceful night caretaker duty at Masjid Negeri' },
  },
  nurse_sarah: {
    morning: { sceneId: 'columbia_asia', x: 5, y: 4, locationLabel: 'Columbia Asia Hospital', dir: 'down', activity: 'Morning wellness rounds at Columbia Asia' },
    afternoon: { sceneId: 'columbia_asia', x: 6, y: 5, locationLabel: 'Columbia Asia Hospital', dir: 'right', activity: 'Afternoon outpatient care & checkups' },
    evening: { sceneId: 'oakland_bistro', x: 7, y: 4, locationLabel: 'Bistro Taman Oakland', dir: 'left', activity: 'Having warm herbal tea & dinner nearby' },
    night: { sceneId: 'columbia_asia', x: 5, y: 4, locationLabel: 'Columbia Asia Night Ward', dir: 'down', activity: 'Night shift wellness care (24h Hospital)' },
  },
  dr_kumar: {
    morning: { sceneId: 'htj_hospital', x: 5, y: 4, locationLabel: 'Hospital Tuanku Ja’afar', dir: 'down', activity: 'Morning ward rounds at HTJ Seremban' },
    afternoon: { sceneId: 'htj_hospital', x: 7, y: 4, locationLabel: 'Hospital Tuanku Ja’afar', dir: 'left', activity: 'Afternoon consultations at HTJ' },
    evening: { sceneId: 'kopitiam', x: 7, y: 4, locationLabel: 'Kedai Kopi Dato’ Bandar', dir: 'up', activity: 'Evening Kopi O break downtown' },
    night: { sceneId: 'htj_hospital', x: 5, y: 4, locationLabel: 'Hospital Tuanku Ja’afar (24h)', dir: 'down', activity: 'On peaceful 24-hour hospital night call' },
  },
  laila: {
    morning: { sceneId: 's2_library', x: 7, y: 4, locationLabel: 'Perpustakaan & Kelab S2', dir: 'down', activity: 'Shelving new Negeri Sembilan storybooks' },
    afternoon: { sceneId: 's2_library', x: 5, y: 5, locationLabel: 'Perpustakaan & Kelab S2', dir: 'right', activity: 'Helping afternoon readers at Perpustakaan S2' },
    evening: { sceneId: 'outdoor', x: 232, y: 286, locationLabel: 'S2 City Park Promenade', dir: 'left', activity: 'Relaxing walk through S2 City Park' },
    night: { sceneId: 's2_hotel_garden', x: 8, y: 5, locationLabel: 'Hotel Seri S2 Residence', dir: 'down', activity: 'Reading before sleep at home in S2' },
  },
  coach_chong: {
    morning: { sceneId: 'paroi_hall', x: 4, y: 4, locationLabel: 'Dewan Sukan Paroi', dir: 'down', activity: 'Morning badminton footwork drills' },
    afternoon: { sceneId: 'paroi_hall', x: 6, y: 4, locationLabel: 'Dewan Sukan Paroi', dir: 'right', activity: 'Coaching youth shuttlecock rallies' },
    evening: { sceneId: 'paroi_hall', x: 5, y: 5, locationLabel: 'Dewan Sukan Paroi', dir: 'down', activity: 'Hosting lively after-work badminton matches' },
    night: { sceneId: 'lav_hotel_palm', x: 6, y: 5, locationLabel: 'Paroi Hilltop Inn', dir: 'down', activity: 'Resting at Paroi Hilltop Inn for the night' },
  },
};

function resolveCoreSlot(
  npc: NPCDef,
  outdoorMap: TileKind[][],
  seed: Partial<NPCLocationSlot> & { sceneId: string },
  slotName: TimeOfDaySlot
): NPCLocationSlot {
  if (seed.sceneId === 'outdoor') {
    const [sx, sy] = findSafeOutdoorTile(outdoorMap, seed.x ?? npc.x, seed.y ?? npc.y);
    return {
      sceneId: 'outdoor',
      x: sx,
      y: sy,
      locationLabel: seed.locationLabel || npc.locationLabel,
      dir: seed.dir || npc.dir,
      wanderRadius: seed.wanderRadius ?? 2,
      activity: seed.activity,
    };
  }
  const b = BUILDINGS[seed.sceneId];
  const [ix, iy] = pickIndoorTile(
    seed.sceneId,
    `${npc.id}:${slotName}`,
    seed.x,
    seed.y
  );
  return {
    sceneId: b ? b.id : npc.sceneId,
    x: ix,
    y: iy,
    locationLabel: seed.locationLabel || b?.name || npc.locationLabel,
    dir: seed.dir || npc.dir,
    wanderRadius: seed.wanderRadius ?? 1,
    activity: seed.activity,
  };
}

function buildProceduralSchedule(
  npc: NPCDef,
  outdoorMap: TileKind[][]
): Record<TimeOfDaySlot, NPCLocationSlot> {
  const cache = getSpatialCache();
  const h = hashString(npc.id);
  const [wx, wy] = getNpcWorldAnchor(npc);

  const nearHomes = findNearestBuildings(cache.residentialPool, wx, wy, npc.sceneId, 3);
  const homeBuilding = nearHomes[h % Math.max(1, nearHomes.length)];
  const nearSocials = findNearestBuildings(cache.socialPool, wx, wy, npc.sceneId, 4);
  const socialBuilding = nearSocials[(h >>> 3) % Math.max(1, nearSocials.length)];

  const homeBaseSlot: NPCLocationSlot =
    npc.sceneId === 'outdoor'
      ? (() => {
          const [sx, sy] = findSafeOutdoorTile(outdoorMap, npc.x, npc.y);
          return {
            sceneId: 'outdoor',
            x: sx,
            y: sy,
            locationLabel: npc.locationLabel,
            dir: npc.dir,
            wanderRadius: npc.wanderRadius,
          };
        })()
      : (() => {
          const [ix, iy] = pickIndoorTile(npc.sceneId, `${npc.id}:base`, npc.x, npc.y);
          return {
            sceneId: npc.sceneId,
            x: ix,
            y: iy,
            locationLabel: npc.locationLabel,
            dir: npc.dir,
            wanderRadius: npc.wanderRadius,
          };
        })();

  const is24h = is24HourPost(npc);
  const isNightSocial = isNightOpenVenue(npc);

  // Night destination: 24h staff stay on duty ~55% of the time; everyone else goes home to a local hotel/homestay/villa
  const nightSlot: NPCLocationSlot = (() => {
    if (is24h && h % 11 < 6) {
      return {
        ...homeBaseSlot,
        activity: 'On peaceful night shift duty',
      };
    }
    if (npc.sceneId === 'outdoor' && h % 9 === 0 && socialBuilding) {
      const [sx, sy] = pickIndoorTile(socialBuilding.id, `${npc.id}:night_supper`);
      return {
        sceneId: socialBuilding.id,
        x: sx,
        y: sy,
        locationLabel: socialBuilding.name,
        dir: 'down',
        wanderRadius: 1,
        activity: `Having late supper at ${socialBuilding.name}`,
      };
    }
    if (homeBuilding) {
      const [hx, hy] = pickIndoorTile(homeBuilding.id, `${npc.id}:night_home`);
      return {
        sceneId: homeBuilding.id,
        x: hx,
        y: hy,
        locationLabel: `${homeBuilding.name}`,
        dir: 'down',
        wanderRadius: 1,
        activity: `Resting at ${homeBuilding.name} for the night`,
      };
    }
    return {
      ...homeBaseSlot,
      activity: 'Turning in quietly for the night',
    };
  })();

  if (npc.sceneId !== 'outdoor') {
    // Indoor Shopkeeper / Landmark Staff
    const b = BUILDINGS[npc.sceneId];
    const [frontX, frontY] = b
      ? findSafeOutdoorTile(outdoorMap, b.outdoorDoorX + ((h % 3) - 1), b.outdoorDoorY + 1)
      : findSafeOutdoorTile(outdoorMap, wx, wy);

    const morning: NPCLocationSlot = {
      ...homeBaseSlot,
      activity: `Opening ${npc.locationLabel} for the morning`,
    };

    // ~32% step outside onto their building's sidewalk in the afternoon for a breather
    const afternoon: NPCLocationSlot =
      h % 10 < 3 && b
        ? {
            sceneId: 'outdoor',
            x: frontX,
            y: frontY,
            locationLabel: `${b.district} · Outside ${b.name}`,
            dir: 'down',
            wanderRadius: 1,
            activity: `Taking an afternoon breather outside ${b.name}`,
          }
        : {
            ...homeBaseSlot,
            activity: `Welcoming afternoon visitors at ${npc.locationLabel}`,
          };

    // Evening: night venues stay lively inside; daytime shops visit nearby eateries/malls or step out to the plaza
    const evening: NPCLocationSlot = isNightSocial
      ? {
          ...homeBaseSlot,
          activity: `Serving lively evening crowd at ${npc.locationLabel}`,
        }
      : h % 2 === 0 && socialBuilding
      ? (() => {
          const [sx, sy] = pickIndoorTile(socialBuilding.id, `${npc.id}:eve`);
          return {
            sceneId: socialBuilding.id,
            x: sx,
            y: sy,
            locationLabel: socialBuilding.name,
            dir: 'left',
            wanderRadius: 1,
            activity: `Unwinding after work at ${socialBuilding.name}`,
          };
        })()
      : {
          sceneId: 'outdoor',
          x: frontX,
          y: frontY,
          locationLabel: b ? `${b.district} Evening Walk` : npc.locationLabel,
          dir: 'down',
          wanderRadius: 2,
          activity: 'Enjoying the cool evening breeze outdoors',
        };

    return { morning, afternoon, evening, night: nightSlot };
  }

  // Outdoor Community NPCs (400 townsfolk across Greater Seremban, Lukut, Springhill & Nilai)
  const morning: NPCLocationSlot = {
    ...homeBaseSlot,
    activity: `Out & about around ${npc.locationLabel}`,
  };

  // ~55% duck indoors into a nearby café/mall/library/clinic during warm midday afternoon
  const afternoon: NPCLocationSlot =
    h % 11 < 6 && socialBuilding
      ? (() => {
          const [sx, sy] = pickIndoorTile(socialBuilding.id, `${npc.id}:aft`);
          return {
            sceneId: socialBuilding.id,
            x: sx,
            y: sy,
            locationLabel: socialBuilding.name,
            dir: 'down',
            wanderRadius: 1,
            activity: `Taking shade & refreshments inside ${socialBuilding.name}`,
          };
        })()
      : {
          ...homeBaseSlot,
          activity: `Enjoying afternoon sights at ${npc.locationLabel}`,
        };

  // Evening: ~40% dine/gather inside a nearby evening venue, ~60% promenade outdoors near their district
  const evening: NPCLocationSlot =
    h % 5 < 2 && socialBuilding
      ? (() => {
          const [sx, sy] = pickIndoorTile(socialBuilding.id, `${npc.id}:eve`);
          return {
            sceneId: socialBuilding.id,
            x: sx,
            y: sy,
            locationLabel: socialBuilding.name,
            dir: 'right',
            wanderRadius: 1,
            activity: `Meeting friends for dinner at ${socialBuilding.name}`,
          };
        })()
      : (() => {
          const [ex, ey] = findSafeOutdoorTile(
            outdoorMap,
            homeBaseSlot.x + ((h % 5) - 2),
            homeBaseSlot.y + (((h >>> 2) % 3) - 1)
          );
          return {
            sceneId: 'outdoor',
            x: ex,
            y: ey,
            locationLabel: npc.locationLabel,
            dir: npc.dir,
            wanderRadius: 2,
            activity: `Evening stroll at ${npc.locationLabel}`,
          };
        })();

  return { morning, afternoon, evening, night: nightSlot };
}

export function resolveNPCSchedule(
  npc: NPCDef,
  outdoorMap: TileKind[][]
): Record<TimeOfDaySlot, NPCLocationSlot> {
  const coreSeed = CORE_SCHEDULES[npc.id];
  if (coreSeed) {
    const fallback = buildProceduralSchedule(npc, outdoorMap);
    return {
      morning: coreSeed.morning
        ? resolveCoreSlot(npc, outdoorMap, coreSeed.morning, 'morning')
        : fallback.morning,
      afternoon: coreSeed.afternoon
        ? resolveCoreSlot(npc, outdoorMap, coreSeed.afternoon, 'afternoon')
        : fallback.afternoon,
      evening: coreSeed.evening
        ? resolveCoreSlot(npc, outdoorMap, coreSeed.evening, 'evening')
        : fallback.evening,
      night: coreSeed.night
        ? resolveCoreSlot(npc, outdoorMap, coreSeed.night, 'night')
        : fallback.night,
    };
  }
  if (npc.timeOfDayLocations) {
    const fallback = buildProceduralSchedule(npc, outdoorMap);
    return {
      morning: npc.timeOfDayLocations.morning || fallback.morning,
      afternoon: npc.timeOfDayLocations.afternoon || fallback.afternoon,
      evening: npc.timeOfDayLocations.evening || fallback.evening,
      night: npc.timeOfDayLocations.night || fallback.night,
    };
  }
  return buildProceduralSchedule(npc, outdoorMap);
}

function applySlotToRuntime(npc: NPCRuntime, slot: TimeOfDaySlot, snapPosition: boolean): void {
  const target = npc.timeOfDayLocations[slot];
  const sceneChanged = npc.sceneId !== target.sceneId;
  npc.currentTimeSlot = slot;
  npc.sceneId = target.sceneId;
  npc.x = target.x;
  npc.y = target.y;
  npc.locationLabel = target.locationLabel;
  npc.currentActivity = target.activity;
  if (target.dir) npc.dir = target.dir;
  if (target.wanderRadius !== undefined) npc.wanderRadius = target.wanderRadius;

  // Always snap seamlessly when changing scenes/buildings or on initial load
  if (snapPosition || sceneChanged || Math.hypot(npc.currX - target.x, npc.currY - target.y) > 8) {
    npc.currX = target.x;
    npc.currY = target.y;
    npc.targetX = target.x;
    npc.targetY = target.y;
  } else {
    npc.targetX = target.x;
    npc.targetY = target.y;
  }
  npc.animFrame = 0;
}

export function createNPCRuntimes(
  outdoorMap: TileKind[][],
  initialMinutes = 480
): NPCRuntime[] {
  const initialSlot = getTimeOfDaySlot(initialMinutes);
  return NPCS.map((n, idx) => {
    const timeOfDayLocations = resolveNPCSchedule(n, outdoorMap);
    const runtime: NPCRuntime = {
      ...n,
      currX: n.x,
      currY: n.y,
      targetX: n.x,
      targetY: n.y,
      moveTimer: 1.2 + ((idx * 37) % 25) * 0.1,
      animFrame: 0,
      animTimer: 0,
      timeOfDayLocations,
      currentTimeSlot: initialSlot,
      currentActivity: timeOfDayLocations[initialSlot].activity,
    };
    applySlotToRuntime(runtime, initialSlot, true);
    return runtime;
  });
}

export function updateNPCRuntimeSchedules(npcs: NPCRuntime[], minutes: number): boolean {
  const slot = getTimeOfDaySlot(minutes);
  let anyChanged = false;
  for (let i = 0; i < npcs.length; i++) {
    const npc = npcs[i];
    if (npc.currentTimeSlot !== slot) {
      applySlotToRuntime(npc, slot, false);
      anyChanged = true;
    }
  }
  return anyChanged;
}
