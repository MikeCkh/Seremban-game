import { ForageNode, LandmarkZone, TileKind } from '../types/game';
import { BUS_STOPS } from './busStops';
import { EXTRA_BUILDING_SPECS, RoomTemplate } from './googleMapsPlaces';
import { CORE_BX, CORE_BY, MAP_HEIGHT, MAP_WIDTH, OX, OY } from './mapConstants';
import { CATS, NPCS } from './npcs';
import { PASAR_MALAM_EVENTS } from './pasarMalam';

export { MAP_HEIGHT, MAP_WIDTH };

export interface BuildingFootprint3D {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  doorX: number;
  roof: TileKind;
  wall: TileKind;
  template?: RoomTemplate;
}

const CORE_LANDMARK_ZONES: LandmarkZone[] = [
  {
    id: 'aeon_zone',
    name: 'Seremban 2 · AEON Mall & NSK',
    subtitle: 'Persiaran Seremban 2',
    x1: 8,
    y1: 84,
    x2: 54,
    y2: 114,
    color: '#9333ea',
  },
  {
    id: 'lotus_zone',
    name: 'Seremban 2 · Lotus’s & S2 Park',
    subtitle: 'Persiaran S2 B1',
    x1: 8,
    y1: 115,
    x2: 54,
    y2: 175,
    color: '#0d9488',
  },
  {
    id: 'toll_zone',
    name: 'Plaza Tol Seremban · PLUS Highway',
    subtitle: 'North-South Expressway Exit 218',
    x1: 55,
    y1: 10,
    x2: 75,
    y2: 195,
    color: '#2563eb',
  },
  {
    id: 'gateway_zone',
    name: 'Seremban Gateway · Jalan Sungai Ujong',
    subtitle: 'Lifestyle Plaza & Cafés',
    x1: 76,
    y1: 45,
    x2: 96,
    y2: 67,
    color: '#16a34a',
  },
  {
    id: 'palm_mall_zone',
    name: 'Palm Mall · Kemayan Square',
    subtitle: 'Jalan Sungai Ujong',
    x1: 97,
    y1: 45,
    x2: 119,
    y2: 67,
    color: '#d97706',
  },
  {
    id: 'oakland_zone',
    name: 'Taman Oakland · Oakland Square',
    subtitle: 'Jalan Haruan Commercial Hub',
    x1: 76,
    y1: 68,
    x2: 118,
    y2: 112,
    color: '#b45309',
  },
  {
    id: 'pasar_zone',
    name: 'Jalan Tun Dr Ismail · Pasar Besar',
    subtitle: 'Central Wet Market District',
    x1: 14 + OX,
    y1: 6 + OY,
    x2: 29 + OX,
    y2: 18 + OY,
    color: '#ea580c',
  },
  {
    id: 'bandar_tunggal',
    name: 'Jalan Dato’ Bandar Tunggal',
    subtitle: 'Old Town Shophouses & Kopitiams',
    x1: 30 + OX,
    y1: 9 + OY,
    x2: 51 + OX,
    y2: 20 + OY,
    color: '#d97706',
  },
  {
    id: 'bukit_jung',
    name: 'Bukit Jung · Tokong Pavilion',
    subtitle: 'Hilltop Temple & Lantern Steps',
    x1: 52 + OX,
    y1: 3 + OY,
    x2: 76 + OX,
    y2: 17 + OY,
    color: '#dc2626',
  },
  {
    id: 'padang_mps',
    name: 'Padang MPS · Jalan Yam Tuan',
    subtitle: 'Municipal Field & Clocktower',
    x1: 29 + OX,
    y1: 20 + OY,
    x2: 50 + OX,
    y2: 30 + OY,
    color: '#16a34a',
  },
  {
    id: 'adat_zone',
    name: 'Wisma Adat · Kompleks Kraf',
    subtitle: 'Minangkabau Heritage Quarter',
    x1: 51 + OX,
    y1: 19 + OY,
    x2: 70 + OX,
    y2: 30 + OY,
    color: '#b45309',
  },
  {
    id: 'stesen_zone',
    name: 'Jalan Stesen · KTM Seremban',
    subtitle: '1904 Heritage Railway Station',
    x1: 9 + OX,
    y1: 29 + OY,
    x2: 27 + OX,
    y2: 43 + OY,
    color: '#0284c7',
  },
  {
    id: 'tasik_zone',
    name: 'Taman Tasik Seremban',
    subtitle: 'Seremban Lake Gardens',
    x1: 28 + OX,
    y1: 31 + OY,
    x2: 64 + OX,
    y2: 57 + OY,
    color: '#0d9488',
  },
  {
    id: 'lorong_tasik',
    name: 'Lorong Tasik · Rumah Anda',
    subtitle: 'Quiet Leafy Neighbourhood',
    x1: 64 + OX,
    y1: 32 + OY,
    x2: 84 + OX,
    y2: 54 + OY,
    color: '#65a30d',
  },
  {
    id: 'rasah_jaya_zone',
    name: 'Jalan RJ 1/24 · Mike & Man Motor',
    subtitle: 'Taman Rasah Jaya Motorcycle Hub',
    x1: 6 + OX,
    y1: 65 + OY,
    x2: 44 + OX,
    y2: 93 + OY,
    color: '#dc2626',
  },
  {
    id: 'taman_koop_zone',
    name: 'Taman Koop · Jalan Zamrud',
    subtitle: 'Peaceful Cooperative Terrace Estates',
    x1: 45 + OX,
    y1: 64 + OY,
    x2: 96 + OX,
    y2: 93 + OY,
    color: '#059669',
  },
  {
    id: 'stadium_zone',
    name: 'Paroi · Stadium Tuanku Abdul Rahman',
    subtitle: 'Kompleks Sukan Negeri Sembilan',
    x1: 222,
    y1: 36,
    x2: 292,
    y2: 145,
    color: '#eab308',
  },
  {
    id: 's2_north_zone',
    name: 'Seremban 2 North · Uptown & Centrio',
    subtitle: 'S2 Heights, Mydin & Masjid Hussain',
    x1: 8,
    y1: 10,
    x2: 54,
    y2: 83,
    color: '#0284c7',
  },
  {
    id: 's2_south_zone',
    name: 'Seremban 2 South · Garden Homes & Mambau',
    subtitle: 'Rasah Kemayan & SPDH Link',
    x1: 8,
    y1: 176,
    x2: 54,
    y2: 207,
    color: '#14b8a6',
  },
  {
    id: 'lobak_zone',
    name: 'Jalan Lobak & Kemayan Square',
    subtitle: 'KPJ Seremban & Heritage Food Row',
    x1: 76,
    y1: 10,
    x2: 119,
    y2: 44,
    color: '#ea580c',
  },
  {
    id: 'seremban3_zone',
    name: 'Seremban 3 · UiTM & Rasah Jaya',
    subtitle: 'University Boulevard & Market',
    x1: 76,
    y1: 113,
    x2: 119,
    y2: 205,
    color: '#9333ea',
  },
  {
    id: 'temiang_zone',
    name: 'Temiang & Heritage Civic Quarter',
    subtitle: 'Wisma Negeri, Galeri Diraja & KGV',
    x1: 130,
    y1: 10,
    x2: 224,
    y2: 44,
    color: '#b45309',
  },
  {
    id: 'senawang_zone',
    name: 'Senawang · Giant, Mydin & Dataran',
    subtitle: 'Persiaran Senawang 1 & KTM Senawang',
    x1: 120,
    y1: 155,
    x2: 225,
    y2: 205,
    color: '#2563eb',
  },
  {
    id: 'ampangan_zone',
    name: 'Ampangan · UTC Negeri Sembilan',
    subtitle: 'Jalan Sikamat & Pasar Ampangan',
    x1: 226,
    y1: 10,
    x2: 294,
    y2: 35,
    color: '#16a34a',
  },
  {
    id: 'sendayan_zone',
    name: 'Bandar Sri Sendayan · Seremban West',
    subtitle: 'Masjid Sri Sendayan, d’Tempat & Sendayan Merchant Square',
    x1: 8,
    y1: 208,
    x2: 55,
    y2: 256,
    color: '#0d9488',
  },
  {
    id: 'mambau_zone',
    name: 'Mambau & Seremban 3 South',
    subtitle: 'Mambau Town, Rasah Kemayan & UiTM Link',
    x1: 76,
    y1: 200,
    x2: 119,
    y2: 256,
    color: '#7c3aed',
  },
  {
    id: 'senawang_ind_zone',
    name: 'Senawang Industrial & Bandar Prima',
    subtitle: 'Taipan Senawang, Industrial Park & Sungai Gadut',
    x1: 120,
    y1: 206,
    x2: 225,
    y2: 256,
    color: '#0284c7',
  },
  {
    id: 'paroi_south_zone',
    name: 'Lavender Heights · Marida & Pinggiran Golf',
    subtitle: 'Paroi Selatan & Senawang Timur',
    x1: 226,
    y1: 146,
    x2: 294,
    y2: 256,
    color: '#ea580c',
  },
  {
    id: 'sikamat_zone',
    name: 'Sikamat · Coral Heights & Gedong Lalang',
    subtitle: 'Jalan Sikamat & Jalan Kuala Pilah East',
    x1: 295,
    y1: 10,
    x2: 356,
    y2: 103,
    color: '#16a34a',
  },
  {
    id: 'panchor_zone',
    name: 'Panchor · Taman Tasik Jaya & Cempaka',
    subtitle: 'LEKAS East Corridor & Taman Panchor Jaya',
    x1: 295,
    y1: 104,
    x2: 356,
    y2: 176,
    color: '#14b8a6',
  },
  {
    id: 'ttj_zone',
    name: 'Seremban Jaya & Taman Tuanku Ja’afar',
    subtitle: 'Senawang Perdana & Pedas Heritage Link',
    x1: 295,
    y1: 177,
    x2: 356,
    y2: 256,
    color: '#d97706',
  },
];

const LUKUT_NILAI_ZONES: LandmarkZone[] = [
  {
    id: 'lukut_waterfront_zone',
    name: 'Lukut Waterfront · Sungai Lukut',
    subtitle: 'Boardwalk, Jetties & Coastal Mangroves',
    x1: 4, y1: 180, x2: 18, y2: 386,
    color: '#0284c7',
  },
  {
    id: 'pekan_lukut_zone',
    name: 'Pekan Lukut · Dataran Segar',
    subtitle: 'Lotus’s Lukut, Giant & Chuah Link',
    x1: 19, y1: 130, x2: 100, y2: 215,
    color: '#0d9488',
  },
  {
    id: 'kota_lukut_zone',
    name: 'Kota Lukut · Bukit Raja Jumaat',
    subtitle: '1847 Stone Fort, Muzium & Lukut Selatan',
    x1: 19, y1: 216, x2: 100, y2: 310,
    color: '#b45309',
  },
  {
    id: 'jimah_tech_west_zone',
    name: 'Jimah · Chuah & Sendayan TechValley West',
    subtitle: 'Aerospace Hub & Rural Orchards',
    x1: 19, y1: 311, x2: 179, y2: 386,
    color: '#16a34a',
  },
  {
    id: 'springhill_zone',
    name: 'Bandar Springhill · UCSI Hub',
    subtitle: 'UCSI Hospital, School & Springhill Lake',
    x1: 101, y1: 130, x2: 179, y2: 310,
    color: '#2563eb',
  },
  {
    id: 'enstek_zone',
    name: 'Bandar Enstek · Mercato & Education',
    subtitle: 'Epsom College, TKC & Mercato@Enstek',
    x1: 4, y1: 4, x2: 140, y2: 129,
    color: '#059669',
  },
  {
    id: 'labu_ainsdale_zone',
    name: 'Pekan Labu & Bandar Ainsdale',
    subtitle: 'PLUS Exit 217, KTM Labu & Ainsdale Lake',
    x1: 141, y1: 4, x2: 245, y2: 129,
    color: '#0ea5e9',
  },
  {
    id: 'nilai_aeon_zone',
    name: 'Bandar Baru Nilai · AEON, USIM & MesaMall',
    subtitle: 'Nilai Medical Centre, INTI & KTM Nilai',
    x1: 246, y1: 4, x2: 375, y2: 129,
    color: '#9333ea',
  },
  {
    id: 'nilai3_pajam_zone',
    name: 'Nilai 3 Wholesale & Pajam',
    subtitle: 'Nilai 3 Street Mall, Karpet Prima & KTJ',
    x1: 376, y1: 4, x2: 455, y2: 129,
    color: '#dc2626',
  },
  {
    id: 'mantin_broga_zone',
    name: 'Pekan Mantin & Broga Highlands',
    subtitle: 'Hakka Heritage Town & Setul Hills',
    x1: 456, y1: 4, x2: 536, y2: 129,
    color: '#d97706',
  },
];

export const LANDMARK_ZONES: LandmarkZone[] = [
  ...CORE_LANDMARK_ZONES.map((z) => ({
    ...z,
    x1: z.x1 + CORE_BX,
    y1: z.y1 + CORE_BY,
    x2: z.x2 + CORE_BX,
    y2: z.y2 + CORE_BY,
  })),
  ...LUKUT_NILAI_ZONES,
];

const CORE_FORAGE_NODES: ForageNode[] = [
  { id: 'f_hibiscus_1', x: 32 + OX, y: 27 + OY, itemId: 'bunga_raya', label: 'Pick Bunga Raya', collectedDay: 0 },
  { id: 'f_hibiscus_2', x: 56 + OX, y: 31 + OY, itemId: 'bunga_raya', label: 'Pick Bunga Raya', collectedDay: 0 },
  { id: 'f_hibiscus_3', x: 67 + OX, y: 46 + OY, itemId: 'bunga_raya', label: 'Pick Bunga Raya', collectedDay: 0 },
  { id: 'f_hibiscus_4', x: 53 + OX, y: 80 + OY, itemId: 'bunga_raya', label: 'Pick Bunga Raya', collectedDay: 0 },
  { id: 'f_hibiscus_5', x: 96, y: 92, itemId: 'bunga_raya', label: 'Pick Oakland Bunga Raya', collectedDay: 0 },
  { id: 'f_rambutan_1', x: 73 + OX, y: 43 + OY, itemId: 'rambutan', label: 'Gather Sweet Rambutan', collectedDay: 0 },
  { id: 'f_rambutan_2', x: 20 + OX, y: 48 + OY, itemId: 'rambutan', label: 'Gather Sweet Rambutan', collectedDay: 0 },
  { id: 'f_rambutan_3', x: 61 + OX, y: 80 + OY, itemId: 'rambutan', label: 'Gather Taman Koop Rambutan', collectedDay: 0 },
  { id: 'f_rambutan_4', x: 84 + OX, y: 78 + OY, itemId: 'rambutan', label: 'Gather Jalan Zamrud Rambutan', collectedDay: 0 },
  { id: 'f_rambutan_5', x: 266, y: 124, itemId: 'rambutan', label: 'Gather Paroi Rambutan', collectedDay: 0 },
  { id: 'f_manggis_1', x: 52 + OX, y: 15 + OY, itemId: 'mangosteen', label: 'Pick Fresh Manggis', collectedDay: 0 },
  { id: 'f_manggis_2', x: 34 + OX, y: 81 + OY, itemId: 'mangosteen', label: 'Pick Fresh Manggis', collectedDay: 0 },
  { id: 'f_manggis_3', x: 40, y: 135, itemId: 'mangosteen', label: 'Pick S2 Park Manggis', collectedDay: 0 },
  { id: 'f_cili_1', x: 74 + OX, y: 37 + OY, itemId: 'cili_api', label: 'Pick Kampung Cili Api', collectedDay: 0 },
  { id: 'f_kunyit_1', x: 75 + OX, y: 39 + OY, itemId: 'kunyit', label: 'Dig Fresh Kunyit', collectedDay: 0 },
  { id: 'f_kunyit_2', x: 46, y: 144, itemId: 'kunyit', label: 'Dig S2 Fresh Kunyit', collectedDay: 0 },
];

export const FORAGE_NODES: ForageNode[] = [
  ...CORE_FORAGE_NODES.map((f) => ({
    ...f,
    x: f.x + CORE_BX,
    y: f.y + CORE_BY,
  })),
  { id: 'f_lukut_hibiscus', x: 14, y: 200, itemId: 'bunga_raya', label: 'Pick Lukut Coastal Bunga Raya', collectedDay: 0 },
  { id: 'f_kota_lukut_kunyit', x: 38, y: 224, itemId: 'kunyit', label: 'Dig Bukit Kota Lukut Kunyit', collectedDay: 0 },
  { id: 'f_chuah_rambutan', x: 20, y: 148, itemId: 'rambutan', label: 'Gather Chuah Sweet Rambutan', collectedDay: 0 },
  { id: 'f_springhill_manggis', x: 122, y: 226, itemId: 'mangosteen', label: 'Pick Springhill Manggis', collectedDay: 0 },
  { id: 'f_enstek_hibiscus', x: 60, y: 74, itemId: 'bunga_raya', label: 'Pick Enstek Bunga Raya', collectedDay: 0 },
  { id: 'f_ainsdale_rambutan', x: 188, y: 74, itemId: 'rambutan', label: 'Gather Ainsdale Rambutan', collectedDay: 0 },
  { id: 'f_usim_hibiscus', x: 342, y: 72, itemId: 'bunga_raya', label: 'Pick USIM Courtyard Bunga Raya', collectedDay: 0 },
  { id: 'f_nilai3_cili', x: 386, y: 72, itemId: 'cili_api', label: 'Pick Nilai Cili Api', collectedDay: 0 },
  { id: 'f_pajam_durian', x: 434, y: 74, itemId: 'durian', label: 'Gather Pajam Dusun Durian', collectedDay: 0 },
  { id: 'f_mantin_manggis', x: 492, y: 72, itemId: 'mangosteen', label: 'Pick Mantin Hill Manggis', collectedDay: 0 },
];

export function generateSerembanMap(): TileKind[][] {
  const m: TileKind[][] = Array.from({ length: MAP_HEIGHT }, () =>
    Array.from({ length: MAP_WIDTH }, () => 'grass' as TileKind)
  );

  const fill = (x1: number, y1: number, x2: number, y2: number, tile: TileKind) => {
    for (let y = Math.max(0, y1); y <= Math.min(MAP_HEIGHT - 1, y2); y++) {
      for (let x = Math.max(0, x1); x <= Math.min(MAP_WIDTH - 1, x2); x++) {
        m[y][x] = tile;
      }
    }
  };

  const fillSidewalk = (x1: number, y1: number, x2: number, y2: number) => {
    for (let y = Math.max(0, y1); y <= Math.min(MAP_HEIGHT - 1, y2); y++) {
      for (let x = Math.max(0, x1); x <= Math.min(MAP_WIDTH - 1, x2); x++) {
        const cur = m[y][x];
        if (cur !== 'road' && cur !== 'highway' && cur !== 'bridge' && cur !== 'road_crosswalk' && cur !== 'toll_gate') {
          m[y][x] = 'sidewalk';
        }
      }
    }
  };

  // Wildflowers across grass
  for (let y = 1; y < MAP_HEIGHT - 1; y++) {
    for (let x = 1; x < MAP_WIDTH - 1; x++) {
      if ((x * 37 + y * 19) % 27 === 0) {
        m[y][x] = 'grass_flower';
      }
    }
  }

  // --- HELPER TO DRAW BUILDINGS ---
  const drawBuilding = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    roof: TileKind,
    wall: TileKind,
    doorX: number
  ) => {
    const midY = Math.floor((y1 + y2) / 2);
    fill(x1, y1, x2, midY, roof);
    fill(x1, midY + 1, x2, y2, wall);
    for (let x = x1 + 1; x <= x2 - 1; x += 2) {
      if (x !== doorX) m[y2][x] = 'window_wall';
    }
    m[y2][doorX] = 'door';
    m[y2 - 1][doorX] = 'signboard';
  };

  // Core shift wrappers (place existing 360x260 Greater Seremban inside x=180..539, y=130..389)
  const cFill = (x1: number, y1: number, x2: number, y2: number, tile: TileKind) =>
    fill(x1 + CORE_BX, y1 + CORE_BY, x2 + CORE_BX, y2 + CORE_BY, tile);
  const cFillSidewalk = (x1: number, y1: number, x2: number, y2: number) =>
    fillSidewalk(x1 + CORE_BX, y1 + CORE_BY, x2 + CORE_BX, y2 + CORE_BY);
  const cDrawBuilding = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    roof: TileKind,
    wall: TileKind,
    doorX: number
  ) => drawBuilding(x1 + CORE_BX, y1 + CORE_BY, x2 + CORE_BX, y2 + CORE_BY, roof, wall, doorX + CORE_BX);
  const cSet = (x: number, y: number, tile: TileKind) => {
    if (m[y + CORE_BY]?.[x + CORE_BX] !== undefined) m[y + CORE_BY][x + CORE_BX] = tile;
  };

  // Bukit Jung Hilltop & Eastern Paroi Hills
  cFill(52 + OX, 2 + OY, 82 + OX, 16 + OY, 'hill_grass');
  cFill(255, 10, 296, 34, 'hill_grass');

  // =====================================================================
  // 1. PLUS NORTH-SOUTH EXPRESSWAY & SEREMBAN INTERCHANGE (WEST-CENTER)
  // =====================================================================
  fill(56 + CORE_BX, 0, 62 + CORE_BX, MAP_HEIGHT - 1, 'highway');
  // Highway median barrier
  fill(59 + CORE_BX, 0, 59 + CORE_BX, MAP_HEIGHT - 1, 'sidewalk');

  // Main East-West Highway Spine: Lukut/Springhill -> Jalan Sungai Ujong -> Bandar Tunggal -> Jalan Kuala Pilah
  cFill(12, 18 + OY, 354, 19 + OY, 'road'); // y = 63..64 + CORE_BY = 193..194
  cFillSidewalk(12, 17 + OY, 354, 17 + OY);
  cFillSidewalk(12, 20 + OY, 354, 20 + OY);

  // Highway Toll Gate Lanes across PLUS Interchange ramp
  for (const ty of [62, 63, 64, 65]) {
    cSet(61, ty, 'toll_gate');
    cSet(62, ty, 'road');
  }
  // Overpass bridge connecting Seremban 2 across PLUS Highway at y = 107..110 + CORE_BY
  cFill(12, 108, 122, 109, 'road');
  cFillSidewalk(12, 107, 122, 107);
  cFillSidewalk(12, 110, 122, 110);
  cFill(55, 107, 63, 110, 'bridge');
  cFill(55, 108, 63, 109, 'road');

  // =====================================================================
  // 2. SEREMBAN 2 (AEON S2, NSK, LOTUS'S S2, UPTOWN, CENTRIO & SENDAYAN)
  // =====================================================================
  // Persiaran S2 B1 (North-South main Seremban 2 boulevard)
  cFill(34, 12, 35, 254, 'road');
  cFillSidewalk(33, 12, 33, 254);
  cFillSidewalk(36, 12, 36, 254);

  // North & South S2 + Sendayan Avenues
  for (const ry of [24, 44, 58, 74, 87, 130, 152, 172, 192, 204, 220, 236, 252]) {
    cFill(10, ry, 54, ry + 1, 'road');
    cFillSidewalk(10, ry - 1, 54, ry - 1);
    cFillSidewalk(10, ry + 2, 54, ry + 2);
  }

  // AEON Mall Seremban 2
  cDrawBuilding(14, 92, 32, 106, 'roof_mall', 'wall_station', 23);
  cFillSidewalk(14, 107, 32, 107);
  cSet(16, 107, 'car_parked');
  cSet(18, 107, 'car_parked');
  cSet(28, 107, 'car_parked');
  cSet(30, 107, 'car_parked');

  // NSK Trade City Seremban 2
  cDrawBuilding(38, 94, 51, 106, 'roof_nsk', 'wall_brick', 44);
  cSet(40, 107, 'car_parked');
  cSet(48, 107, 'car_parked');

  // Lotus's Seremban 2
  cDrawBuilding(14, 117, 30, 128, 'roof_lotus', 'wall_pastel', 22);
  cSet(16, 129, 'car_parked');
  cSet(18, 129, 'car_parked');
  cSet(26, 129, 'car_parked');

  // S2 City Park Lake (East of Lotus's)
  cFill(38, 117, 51, 127, 'water');
  cFill(39, 118, 49, 126, 'water');
  cSet(44, 121, 'water_lily');
  cSet(47, 123, 'water_lily');
  cFill(43, 116, 43, 118, 'jetty');
  cSet(41, 115, 'bench');
  cSet(46, 115, 'bench');

  // S2 Garden Terrace Houses & Perpustakaan S2
  const s2Houses: [number, number, number, number, TileKind, TileKind][] = [
    [14, 138, 19, 143, 'roof_teal', 'wall_pastel'],
    [21, 138, 26, 143, 'roof_terracotta', 'wall_cream'],
    [28, 138, 32, 143, 'roof_blue', 'wall_pastel'],
    [47, 138, 52, 143, 'roof_teal', 'wall_pastel'],
    [14, 156, 20, 161, 'roof_blue', 'wall_cream'],
    [22, 156, 28, 161, 'roof_terracotta', 'wall_pastel'],
    [38, 156, 44, 161, 'roof_teal', 'wall_cream'],
  ];
  for (const [x1, y1, x2, y2, roof, wall] of s2Houses) {
    cDrawBuilding(x1, y1, x2, y2, roof, wall, Math.floor((x1 + x2) / 2));
    cSet(Math.floor((x1 + x2) / 2), y2, 'window_wall');
  }
  cDrawBuilding(38, 137, 45, 143, 'roof_blue', 'wall_pastel', 41);
  cFill(36, 144, 42, 144, 'sand_path');

  // =====================================================================
  // 3. PLAZA TOL, SEREMBAN GATEWAY, PALM MALL & TAMAN OAKLAND
  // =====================================================================
  for (const ry of [26, 44, 80, 100, 132, 148, 166, 190, 210, 228, 246]) {
    cFill(76, ry, 118, ry + 1, 'road');
    cFillSidewalk(76, ry - 1, 118, ry - 1);
    cFillSidewalk(76, ry + 2, 118, ry + 2);
  }

  cFill(84, 12, 85, 46, 'road');
  cFillSidewalk(83, 12, 83, 46);
  cFillSidewalk(86, 12, 86, 46);
  cFill(104, 12, 105, 46, 'road');
  cFillSidewalk(103, 12, 103, 46);
  cFillSidewalk(106, 12, 106, 46);

  cFill(95, 44, 96, 65, 'road');
  cFillSidewalk(94, 44, 94, 65);
  cFillSidewalk(97, 44, 97, 65);

  cFill(84, 64, 85, 254, 'road');
  cFillSidewalk(83, 64, 83, 254);
  cFillSidewalk(86, 64, 86, 254);
  cFill(104, 64, 105, 254, 'road');
  cFillSidewalk(103, 64, 103, 254);
  cFillSidewalk(106, 64, 106, 254);

  cDrawBuilding(64, 55, 71, 61, 'roof_blue', 'wall_station', 67);
  cSet(65, 62, 'car_parked');

  cDrawBuilding(78, 52, 92, 61, 'roof_green', 'wall_cream', 85);
  cSet(80, 62, 'car_parked');
  cSet(89, 62, 'car_parked');

  cDrawBuilding(100, 52, 113, 61, 'roof_mall', 'wall_station', 106);
  cSet(102, 62, 'car_parked');
  cSet(103, 62, 'car_parked');
  cSet(110, 62, 'car_parked');

  cDrawBuilding(88, 73, 96, 79, 'roof_terracotta', 'wall_cream', 92);
  cDrawBuilding(98, 73, 102, 79, 'roof_blue', 'wall_cream', 100);
  cSet(100, 79, 'window_wall');
  cDrawBuilding(108, 73, 114, 79, 'roof_lotus', 'wall_station', 111);
  cSet(109, 80, 'car_parked');
  cDrawBuilding(88, 86, 94, 91, 'roof_green', 'wall_pastel', 91);
  cSet(91, 91, 'window_wall');
  cDrawBuilding(96, 86, 102, 91, 'roof_terracotta', 'wall_cream', 99);
  cSet(99, 91, 'window_wall');
  cFill(89, 94, 101, 101, 'grass_flower');
  cFill(92, 96, 98, 99, 'sand_path');
  cSet(94, 96, 'bench');
  cSet(96, 96, 'bench');
  cSet(90, 95, 'tree_palm');
  cSet(100, 100, 'tree_angsana');

  // =====================================================================
  // 4. DOWNTOWN SEREMBAN & TAMAN KOOP & MIKE & MAN MOTOR (SHIFTED BY OX, OY)
  // =====================================================================
  cFill(2 + OX, 28 + OY, 275, 29 + OY, 'road');
  cFillSidewalk(2 + OX, 27 + OY, 275, 27 + OY);
  cFillSidewalk(2 + OX, 30 + OY, 275, 30 + OY);

  for (const ry of [22, 39]) {
    cFill(134, ry, 224, ry + 1, 'road');
    cFillSidewalk(134, ry - 1, 224, ry - 1);
    cFillSidewalk(134, ry + 2, 224, ry + 2);
  }
  for (const ry of [87, 99]) {
    cFill(199, ry, 224, ry + 1, 'road');
    cFillSidewalk(199, ry - 1, 224, ry - 1);
    cFillSidewalk(199, ry + 2, 224, ry + 2);
  }
  cFill(120, 93, 130, 94, 'road');
  cFillSidewalk(120, 92, 130, 92);
  cFillSidewalk(120, 95, 130, 95);

  for (const ry of [152, 176, 198, 216, 234, 252]) {
    cFill(120, ry, 224, ry + 1, 'road');
    cFillSidewalk(120, ry - 1, 224, ry - 1);
    cFillSidewalk(120, ry + 2, 224, ry + 2);
  }

  cFill(28 + OX, 12, 29 + OX, 44 + OY, 'road');
  cFillSidewalk(27 + OX, 12, 27 + OX, 44 + OY);
  cFillSidewalk(30 + OX, 12, 30 + OX, 32 + OY);

  cFill(48 + OX, 12, 49 + OX, 30 + OY, 'road');
  cFillSidewalk(47 + OX, 12, 47 + OX, 30 + OY);
  cFillSidewalk(50 + OX, 12, 50 + OX, 30 + OY);

  cFill(64 + OX, 12, 65 + OX, 55 + OY, 'road');
  cFillSidewalk(63 + OX, 12, 63 + OX, 55 + OY);
  cFillSidewalk(66 + OX, 12, 66 + OX, 55 + OY);

  cFill(199, 12, 200, 102, 'road');
  cFillSidewalk(198, 12, 198, 102);
  cFillSidewalk(201, 12, 201, 102);
  cFill(223, 12, 224, 254, 'road');
  cFillSidewalk(222, 12, 222, 254);
  cFillSidewalk(225, 12, 225, 254);

  cFill(14 + OX, 39 + OY, 29 + OX, 40 + OY, 'road');
  cFillSidewalk(14 + OX, 38 + OY, 29 + OX, 38 + OY);
  cFillSidewalk(14 + OX, 41 + OY, 29 + OX, 41 + OY);

  cFill(24 + OX, 41 + OY, 25 + OX, 254, 'road');
  cFillSidewalk(23 + OX, 41 + OY, 23 + OX, 254);
  cFillSidewalk(26 + OX, 41 + OY, 26 + OX, 254);

  cFill(58 + OX, 55 + OY, 59 + OX, 254, 'road');
  cFillSidewalk(57 + OX, 55 + OY, 57 + OX, 254);
  cFillSidewalk(60 + OX, 55 + OY, 60 + OX, 254);

  cFill(45 + OX, 66 + OY, 94 + OX, 67 + OY, 'road');
  cFillSidewalk(45 + OX, 65 + OY, 94 + OX, 65 + OY);
  cFillSidewalk(45 + OX, 68 + OY, 94 + OX, 68 + OY);

  cFill(13 + OX, 75 + OY, 94 + OX, 76 + OY, 'road');
  cFillSidewalk(13 + OX, 74 + OY, 94 + OX, 74 + OY);
  cFillSidewalk(13 + OX, 77 + OY, 94 + OX, 77 + OY);

  cFill(14 + OX, 86 + OY, 94 + OX, 87 + OY, 'road');
  cFillSidewalk(14 + OX, 85 + OY, 94 + OX, 85 + OY);
  cFillSidewalk(14 + OX, 88 + OY, 94 + OX, 88 + OY);

  cFill(78 + OX, 66 + OY, 79 + OX, 88 + OY, 'road');
  cFillSidewalk(77 + OX, 66 + OY, 77 + OX, 88 + OY);
  cFillSidewalk(80 + OX, 66 + OY, 80 + OX, 88 + OY);

  cFill(28 + OX, 34 + OY, 62 + OX, 35 + OY, 'sand_path');
  cFill(28 + OX, 34 + OY, 29 + OX, 55 + OY, 'sand_path');
  cFill(61 + OX, 34 + OY, 62 + OX, 55 + OY, 'sand_path');
  cFill(28 + OX, 54 + OY, 62 + OX, 55 + OY, 'sand_path');

  for (const cx of [28 + OX, 29 + OX, 48 + OX, 49 + OX, 64 + OX, 65 + OX]) {
    cSet(cx, 17 + OY, 'road_crosswalk');
    cSet(cx, 20 + OY, 'road_crosswalk');
    cSet(cx, 27 + OY, 'road_crosswalk');
    cSet(cx, 30 + OY, 'road_crosswalk');
  }

  // Sungai Linggi
  fill(64 + CORE_BX, 60 + OY + CORE_BY, MAP_WIDTH - 1, 61 + OY + CORE_BY, 'water');
  cSet(34 + OX, 60 + OY, 'water_lily');
  cSet(48 + OX, 61 + OY, 'water_lily');
  cFill(83, 59 + OY, 86, 62 + OY, 'bridge');
  cFill(103, 59 + OY, 106, 62 + OY, 'bridge');
  cFill(23 + OX, 59 + OY, 26 + OX, 62 + OY, 'bridge');
  cFill(57 + OX, 59 + OY, 60 + OX, 62 + OY, 'bridge');
  cFill(222, 59 + OY, 225, 62 + OY, 'bridge');
  cFill(229, 59 + OY, 232, 62 + OY, 'bridge');
  cFill(275, 59 + OY, 278, 62 + OY, 'bridge');
  cFill(303, 59 + OY, 306, 62 + OY, 'bridge');
  cFill(337, 59 + OY, 340, 62 + OY, 'bridge');

  // KTM Railway Line (continuous across full 540x390 Nilai -> Labu -> Seremban -> Senawang)
  fill(11 + OX + CORE_BX, 0, 12 + OX + CORE_BX, MAP_HEIGHT - 1, 'rail');
  cFill(10 + OX, 18 + OY, 13 + OX, 19 + OY, 'road_crosswalk');
  cFill(10 + OX, 28 + OY, 13 + OX, 29 + OY, 'road_crosswalk');
  cFill(10 + OX, 93, 13 + OX, 94, 'road_crosswalk');
  cFill(10 + OX, 108, 13 + OX, 109, 'road_crosswalk');
  cFill(10 + OX, 152, 13 + OX, 153, 'road_crosswalk');
  cFill(10 + OX, 176, 13 + OX, 177, 'road_crosswalk');
  cFill(10 + OX, 198, 13 + OX, 199, 'road_crosswalk');
  cFill(10 + OX, 216, 13 + OX, 217, 'road_crosswalk');
  cFill(10 + OX, 234, 13 + OX, 235, 'road_crosswalk');
  cFill(10 + OX, 252, 13 + OX, 253, 'road_crosswalk');
  cFill(13 + OX, 30 + OY, 14 + OX, 42 + OY, 'platform');

  // Taman Tasik Seremban
  cFill(31 + OX, 37 + OY, 59 + OX, 52 + OY, 'water');
  cFill(31 + OX, 37 + OY, 32 + OX, 38 + OY, 'grass');
  cFill(58 + OX, 37 + OY, 59 + OX, 38 + OY, 'grass');
  cFill(31 + OX, 51 + OY, 32 + OX, 52 + OY, 'grass');
  cFill(58 + OX, 51 + OY, 59 + OX, 52 + OY, 'grass');
  cFill(41 + OX, 41 + OY, 49 + OX, 47 + OY, 'grass');
  cFill(42 + OX, 42 + OY, 48 + OX, 46 + OY, 'grass_flower');
  cSet(45 + OX, 44 + OY, 'fountain');
  cSet(43 + OX, 43 + OY, 'tree_palm');
  cSet(47 + OX, 43 + OY, 'tree_palm');
  cSet(45 + OX, 45 + OY, 'bench');
  cFill(44 + OX, 36 + OY, 46 + OX, 41 + OY, 'bridge');
  cFill(44 + OX, 47 + OY, 46 + OX, 53 + OY, 'bridge');
  cFill(33 + OX, 36 + OY, 33 + OX, 39 + OY, 'jetty');
  cFill(56 + OX, 43 + OY, 60 + OX, 43 + OY, 'jetty');
  cFill(36 + OX, 51 + OY, 36 + OX, 53 + OY, 'jetty');
  for (const [lx, ly] of [
    [35, 42], [36, 43], [38, 48], [52, 40], [54, 47], [51, 49], [39, 39], [53, 39],
  ]) {
    cSet(lx + OX, ly + OY, 'water_lily');
  }

  // Padang MPS & Clocktower
  cFill(32 + OX, 21 + OY, 45 + OX, 26 + OY, 'grass');
  cFill(36 + OX, 23 + OY, 41 + OX, 24 + OY, 'sand_path');
  cSet(38 + OX, 23 + OY, 'clocktower');
  cSet(34 + OX, 22 + OY, 'bench');
  cSet(42 + OX, 22 + OY, 'bench');
  cSet(34 + OX, 25 + OY, 'grass_flower');
  cSet(42 + OX, 25 + OY, 'grass_flower');

  // Downtown Enterable Buildings
  cDrawBuilding(16 + OX, 8 + OY, 26 + OX, 16 + OY, 'roof_blue', 'wall_brick', 21 + OX);
  cDrawBuilding(32 + OX, 11 + OY, 38 + OX, 16 + OY, 'roof_terracotta', 'wall_cream', 35 + OX);
  cDrawBuilding(41 + OX, 11 + OY, 47 + OX, 16 + OY, 'roof_green', 'wall_cream', 44 + OX);
  cDrawBuilding(58 + OX, 5 + OY, 66 + OX, 11 + OY, 'roof_temple', 'wall_temple', 62 + OX);
  cFill(61 + OX, 12 + OY, 63 + OX, 17 + OY, 'stone_stairs');
  cDrawBuilding(53 + OX, 20 + OY, 62 + OX, 26 + OY, 'roof_minangkabau', 'wall_wood', 58 + OX);
  cDrawBuilding(15 + OX, 31 + OY, 25 + OX, 38 + OY, 'roof_station', 'wall_station', 20 + OX);
  cDrawBuilding(31 + OX, 29 + OY, 36 + OX, 33 + OY, 'roof_green', 'wall_wood', 33 + OX);
  cDrawBuilding(67 + OX, 35 + OY, 72 + OX, 41 + OY, 'roof_minangkabau', 'wall_wood', 69 + OX);
  cFill(66 + OX, 42 + OY, 72 + OX, 42 + OY, 'sand_path');

  cDrawBuilding(123, 66, 129, 71, 'roof_blue', 'wall_station', 126);
  cDrawBuilding(136, 66, 144, 71, 'roof_terracotta', 'wall_station', 140);
  cDrawBuilding(187, 65, 196, 71, 'roof_minangkabau', 'wall_station', 191);
  cDrawBuilding(134, 96, 141, 102, 'roof_lotus', 'wall_station', 137);
  cFill(137, 103, 143, 103, 'sand_path');

  cDrawBuilding(15 + OX, 68 + OY, 22 + OX, 73 + OY, 'roof_temple', 'wall_brick', 19 + OX);
  cSet(16 + OX, 74 + OY, 'moto_parked');
  cSet(17 + OX, 74 + OY, 'moto_parked');
  cSet(21 + OX, 74 + OY, 'moto_parked');
  cDrawBuilding(64 + OX, 69 + OY, 70 + OX, 73 + OY, 'roof_teal', 'wall_pastel', 67 + OX);

  const terraceHouses: [number, number, number, number, TileKind, TileKind][] = [
    [47, 69, 51, 73, 'roof_teal', 'wall_pastel'],
    [52, 69, 56, 73, 'roof_terracotta', 'wall_cream'],
    [72, 69, 76, 73, 'roof_blue', 'wall_pastel'],
    [82, 69, 86, 73, 'roof_green', 'wall_cream'],
    [87, 69, 91, 73, 'roof_teal', 'wall_pastel'],
    [62, 79, 66, 83, 'roof_terracotta', 'wall_pastel'],
    [67, 79, 71, 83, 'roof_teal', 'wall_cream'],
    [72, 79, 76, 83, 'roof_blue', 'wall_pastel'],
    [82, 79, 86, 83, 'roof_terracotta', 'wall_cream'],
    [87, 79, 91, 83, 'roof_green', 'wall_pastel'],
    [48, 89, 53, 93, 'roof_blue', 'wall_pastel'],
    [63, 89, 68, 93, 'roof_teal', 'wall_cream'],
    [70, 89, 75, 93, 'roof_terracotta', 'wall_pastel'],
    [82, 89, 87, 93, 'roof_green', 'wall_cream'],
  ];
  for (const [x1, y1, x2, y2, roof, wall] of terraceHouses) {
    cDrawBuilding(x1 + OX, y1 + OY, x2 + OX, y2 + OY, roof, wall, Math.floor((x1 + x2) / 2) + OX);
    cSet(Math.floor((x1 + x2) / 2) + OX, y2 + OY, 'window_wall');
  }
  cFill(47 + OX, 79 + OY, 56 + OX, 83 + OY, 'grass_flower');
  cFill(50 + OX, 80 + OY, 53 + OX, 82 + OY, 'sand_path');
  cSet(51 + OX, 80 + OY, 'bench');
  cSet(52 + OX, 80 + OY, 'bench');

  // =====================================================================
  // 5. PAROI, AMPANGAN, SIKAMAT, PANCHOR, TTJ & STADIUM TUANKU ABDUL RAHMAN AREA (EAST)
  // =====================================================================
  cFill(230, 14, 231, 254, 'road');
  cFillSidewalk(229, 14, 229, 254);
  cFillSidewalk(232, 14, 232, 254);

  cFill(276, 14, 277, 254, 'road');
  cFillSidewalk(275, 14, 275, 254);
  cFillSidewalk(278, 14, 278, 254);

  cFill(304, 14, 305, 254, 'road');
  cFillSidewalk(303, 14, 303, 254);
  cFillSidewalk(306, 14, 306, 254);

  cFill(338, 14, 339, 254, 'road');
  cFillSidewalk(337, 14, 337, 254);
  cFillSidewalk(340, 14, 340, 254);

  for (const ry of [28, 86, 100, 140, 156, 174, 192, 210, 228, 246]) {
    cFill(228, ry, 354, ry + 1, 'road');
    cFillSidewalk(228, ry - 1, 354, ry - 1);
    cFillSidewalk(228, ry + 2, 354, ry + 2);
  }
  cFill(278, 44, 354, 45, 'road');
  cFillSidewalk(278, 43, 354, 43);
  cFillSidewalk(278, 46, 354, 46);

  cFill(236, 44, 272, 60, 'bleacher');
  cFill(238, 46, 270, 59, 'stadium_track');
  cFill(241, 48, 267, 57, 'stadium_turf');
  cFill(254, 48, 254, 57, 'sidewalk');

  cDrawBuilding(248, 76, 260, 84, 'roof_temple', 'wall_station', 254);
  cSet(249, 85, 'car_parked');
  cSet(259, 85, 'car_parked');

  cFill(230, 120, 354, 121, 'road');
  cFillSidewalk(230, 119, 354, 119);
  cFillSidewalk(230, 122, 354, 122);
  cDrawBuilding(236, 111, 244, 117, 'roof_green', 'wall_cream', 240);
  cFillSidewalk(238, 118, 242, 118);
  cDrawBuilding(247, 112, 253, 117, 'roof_teal', 'wall_pastel', 250);
  cSet(250, 117, 'window_wall');
  cDrawBuilding(255, 112, 261, 117, 'roof_blue', 'wall_cream', 258);
  cSet(258, 117, 'window_wall');

  // =====================================================================
  // 5A. WEST & NORTH GREATER EXPANSION: LUKUT, SPRINGHILL, ENSTEK, LABU, AINSDALE, NILAI, NILAI 3 & MANTIN
  // =====================================================================
  // 1) Sungai Lukut, Boardwalk & Coastal Jetties (West Coast)
  fill(6, 180, 12, 386, 'water');
  fill(13, 180, 15, 384, 'sand_path');
  for (const jy of [216, 260, 322]) {
    fill(10, jy, 13, jy, 'jetty');
  }
  for (const ly of [205, 248, 295, 340]) {
    m[ly][9] = 'water_lily';
    m[ly + 2][11] = 'water_lily';
  }

  // 2) Bukit Kota Lukut Historic Plateau & Stone Stairs
  fill(28, 221, 60, 236, 'hill_grass');
  fill(33, 224, 34, 236, 'stone_stairs');
  fill(51, 224, 52, 236, 'stone_stairs');

  // 3) West Wing N-S Boulevards (Jalan Besar Lukut, Pintasan Lukut, Persiaran Springhill, TechValley West / Labu)
  for (const rx of [24, 64, 104, 146]) {
    fill(rx, 14, rx + 1, 384, 'road');
    fillSidewalk(rx - 1, 14, rx - 1, 384);
    fillSidewalk(rx + 2, 14, rx + 2, 384);
  }

  // 4) West Wing E-W Avenues (connecting Lukut Waterfront & Springhill cleanly into Seremban 2 / Sendayan / Jalan Sungai Ujong)
  for (const ry of [136, 154, 174, 193, 217, 238, 260, 282, 302, 322, 350, 366, 382]) {
    fill(14, ry, 192, ry + 1, 'road');
    fillSidewalk(14, ry - 1, 192, ry - 1);
    fillSidewalk(14, ry + 2, 192, ry + 2);
  }

  // 5) North Wing Hill Ridges (Setul / Mantin / Broga Hills & Ainsdale-Seremban North Valley)
  fill(460, 10, 532, 24, 'hill_grass');
  fill(460, 85, 532, 112, 'hill_grass');
  fill(250, 118, 530, 134, 'hill_grass');

  // 6) North Wing N-S Extensions (Linking Enstek, Ainsdale, Nilai, KTM Rail, USIM, Nilai 3, Pajam & Mantin into Core Seremban)
  const northCorridors: [number, number, number][] = [
    [214, 14, 144], // Persiaran Ainsdale / Seremban 2 Link
    [264, 14, 144], // MesaMall / Kemayan Link
    [284, 14, 144], // AEON Nilai / INTI / Lobak Link
    [328, 14, 144], // USIM / Temiang West
    [348, 14, 144], // Bandar Baru Nilai / Temiang
    [364, 114, 142], // Nilai South / Temiang Connector
    [379, 14, 144], // Nilai 3 West
    [410, 14, 144], // Nilai 3 / Ampangan Link
    [456, 14, 144], // Pajam / Paroi West
    [484, 14, 144], // Pekan Mantin / Sikamat
    [518, 14, 144], // Broga / LEKAS East
  ];
  for (const [rx, yStart, yEnd] of northCorridors) {
    fill(rx, yStart, rx + 1, yEnd, 'road');
    fillSidewalk(rx - 1, yStart, rx - 1, yEnd);
    fillSidewalk(rx + 2, yStart, rx + 2, yEnd);
  }

  // 7) North Wing E-W Boulevards (Enstek <-> Labu <-> Ainsdale <-> Nilai <-> Nilai 3 <-> Pajam <-> Mantin)
  for (const ry of [18, 34, 50, 66, 82, 98, 114]) {
    fill(14, ry, 534, ry + 1, 'road');
    fillSidewalk(14, ry - 1, 534, ry - 1);
    fillSidewalk(14, ry + 2, 534, ry + 2);
  }

  // 8) PLUS Expressway Northern Overpass Bridges, Nilai & Ainsdale Toll Plazas, & KTM Rail Crosswalks / Platforms
  for (const ry of [18, 34, 50, 82, 98]) {
    fill(235, ry - 1, 243, ry + 2, 'bridge');
    fill(235, ry, 243, ry + 1, 'road');
  }
  for (const ty of [65, 66, 67, 68, 113, 114, 115, 116]) {
    m[ty][241] = 'toll_gate';
    m[ty][242] = 'road';
  }
  for (const ry of [18, 34, 50, 66, 82, 98, 114]) {
    fill(310, ry, 313, ry + 1, 'road_crosswalk');
  }
  fill(313, 38, 314, 48, 'platform'); // KTM Nilai Platform
  fill(313, 86, 314, 96, 'platform'); // KTM Batang Benar / Labu Platform

  // =====================================================================
  // 5B. ALL ADDITIONAL GOOGLE MAPS SEREMBAN, LUKUT & NILAI BUILDINGS (480)
  // =====================================================================
  for (const spec of EXTRA_BUILDING_SPECS) {
    drawBuilding(spec.x1, spec.y1, spec.x2, spec.y2, spec.roof, spec.wall, spec.doorX);
    // Park motorcycles & cars along bustling commercial, kopitiam, mart, mall & workshop fronts
    if (m[spec.y2 + 1]?.[spec.x1] === 'sidewalk' && spec.x1 !== spec.doorX) {
      if (spec.template === 'workshop' || spec.template === 'kopitiam') {
        if ((spec.x1 + spec.y1) % 2 === 0) m[spec.y2 + 1][spec.x1] = 'moto_parked';
      } else if (spec.template === 'mall' || spec.template === 'mart' || spec.template === 'hotel') {
        if ((spec.x1 + spec.y2) % 2 === 0) m[spec.y2 + 1][spec.x1] = 'car_parked';
      }
    }
    if (
      (spec.template === 'workshop' || spec.template === 'mart' || spec.template === 'mall') &&
      spec.x2 !== spec.doorX &&
      m[spec.y2 + 1]?.[spec.x2] === 'sidewalk' &&
      (spec.x2 + spec.y1) % 3 === 0
    ) {
      m[spec.y2 + 1][spec.x2] = spec.template === 'workshop' ? 'moto_parked' : 'car_parked';
    }
  }
  // Connect Cendol Haji Shariff path (y=51) cleanly to Jalan Tun Dr Ismail (x=148)
  cFill(135, 51, 147, 51, 'sand_path');
  // Connect Mawar Medical & Asia Siew Pau sidewalk (y=103) to Jalan Rasah (x=144) without paving over asphalt
  cFillSidewalk(143, 103, 168, 103);

  // =====================================================================
  // 6. SCATTERED TROPICAL PALMS, ANGSANA TREES, BANANAS & LAMPS
  // =====================================================================
  const palms: [number, number][] = [
    [30 + OX, 35 + OY], [39 + OX, 35 + OY], [51 + OX, 35 + OY], [59 + OX, 35 + OY],
    [29 + OX, 50 + OY], [38 + OX, 55 + OY], [52 + OX, 55 + OY], [62 + OX, 48 + OY],
    [68 + OX, 33 + OY], [74 + OX, 35 + OY], [75 + OX, 45 + OY],
    [72, 57], [96, 57], [116, 57], [16, 102], [49, 124], [240, 68], [268, 68],
  ];
  for (const [tx, ty] of palms) cSet(tx, ty, 'tree_palm');

  const angsana: [number, number][] = [
    [14 + OX, 7 + OY], [27 + OX, 7 + OY], [51 + OX, 10 + OY], [54 + OX, 14 + OY],
    [31 + OX, 21 + OY], [45 + OX, 21 + OY], [31 + OX, 26 + OY], [45 + OX, 26 + OY],
    [76, 86], [110, 92], [30, 148], [48, 146], [234, 94], [270, 94], [265, 115],
  ];
  for (const [tx, ty] of angsana) cSet(tx, ty, 'tree_angsana');

  const bananas: [number, number][] = [
    [74 + OX, 38 + OY], [75 + OX, 41 + OY], [73 + OX, 47 + OY],
    [61 + OX, 82 + OY], [85 + OX, 76 + OY], [268, 124], [11, 140], [53, 141],
  ];
  for (const [tx, ty] of bananas) cSet(tx, ty, 'tree_banana');

  const benches: [number, number][] = [
    [37 + OX, 34 + OY], [52 + OX, 34 + OY], [58 + OX, 54 + OY], [33 + OX, 54 + OY],
    [82, 62], [108, 62], [244, 85], [264, 85], [20, 107], [28, 129],
  ];
  for (const [bx, by] of benches) cSet(bx, by, 'bench');

  const lamps: [number, number][] = [
    [26 + OX, 17 + OY], [31 + OX, 17 + OY], [40 + OX, 17 + OY], [47 + OX, 17 + OY],
    [31 + OX, 27 + OY], [46 + OX, 27 + OY], [74, 62], [95, 62], [115, 62],
    [25, 107], [46, 107], [24, 129], [242, 85], [266, 85],
  ];
  for (const [lx, ly] of lamps) cSet(lx, ly, 'lamp');

  // Ensure every single enterable building door + front tile is clear walkable
  const doorFronts: [number, number, TileKind][] = [
    [189, 87, 'sand_path'],
    [141, 62, 'sidewalk'],
    [155, 62, 'sidewalk'],
    [164, 62, 'sidewalk'],
    [182, 57, 'stone_stairs'],
    [178, 72, 'sidewalk'],
    [140, 84, 'road'],
    [153, 79, 'sand_path'],
    [139, 119, 'sidewalk'],
    [187, 119, 'sidewalk'],
    [106, 62, 'sidewalk'],
    [85, 62, 'sidewalk'],
    [67, 62, 'sidewalk'],
    [92, 80, 'sidewalk'],
    [23, 107, 'sidewalk'],
    [44, 107, 'sidewalk'],
    [22, 129, 'sidewalk'],
    [254, 85, 'sidewalk'],
    [126, 72, 'sidewalk'],
    [140, 72, 'sidewalk'],
    [191, 72, 'sidewalk'],
    [111, 80, 'sidewalk'],
    [137, 103, 'sand_path'],
    [41, 144, 'sand_path'],
    [240, 118, 'sidewalk'],
  ];
  for (const [fx, fy, t] of doorFronts) {
    cSet(fx, fy, t);
  }
  for (const spec of EXTRA_BUILDING_SPECS) {
    m[spec.y2 + 1][spec.doorX] = 'sidewalk';
  }

  // =====================================================================
  // 7. SURROUNDING GREENERY (BOULEVARD, PARK, HILL & WOODLAND TREES) + RUBBISH BINS
  // =====================================================================
  const protectedTiles = new Set<string>();
  const protectRadius = (cx: number, cy: number, r = 1) => {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        protectedTiles.add(`${cx + dx},${cy + dy}`);
      }
    }
  };

  // Protect player start, forage nodes, outdoor NPCs, cats, and all building entrances
  protectRadius(189 + CORE_BX, 88 + CORE_BY, 2);
  for (const node of FORAGE_NODES) protectRadius(node.x, node.y, 1);
  for (const npc of NPCS) {
    if (npc.sceneId === 'outdoor') protectRadius(npc.x, npc.y, 1);
  }
  for (const cat of CATS) protectRadius(cat.currX, cat.currY, 1);
  for (const [fx, fy] of doorFronts) {
    protectRadius(fx + CORE_BX, fy + CORE_BY, 1);
    protectedTiles.add(`${fx + CORE_BX},${fy + CORE_BY - 1}`);
  }
  for (const spec of EXTRA_BUILDING_SPECS) {
    protectRadius(spec.doorX, spec.y2 + 1, 1);
    protectedTiles.add(`${spec.doorX},${spec.y2}`);
  }
  for (const bs of BUS_STOPS) {
    protectRadius(bs.x, bs.y, 1);
    protectRadius(bs.spawnX, bs.spawnY, 1);
  }

  const isGrassTile = (t: TileKind | undefined): boolean =>
    t === 'grass' || t === 'grass_flower' || t === 'hill_grass';

  const canPlaceTreeAt = (x: number, y: number): boolean => {
    if (x < 1 || y < 1 || x >= MAP_WIDTH - 1 || y >= MAP_HEIGHT - 1) return false;
    if (protectedTiles.has(`${x},${y}`)) return false;
    if (!isGrassTile(m[y][x])) return false;
    // Keep narrow 1-tile grass gaps adjacent to doors/sand paths breathable
    if (
      m[y - 1]?.[x] === 'door' ||
      m[y + 1]?.[x] === 'door' ||
      m[y]?.[x - 1] === 'door' ||
      m[y]?.[x + 1] === 'door'
    ) {
      return false;
    }
    return true;
  };

  const tryPlaceTree = (x: number, y: number, kind: 'tree_palm' | 'tree_angsana' | 'tree_banana' | 'bush') => {
    if (canPlaceTreeAt(x, y)) {
      m[y][x] = kind;
    }
  };

  // A. Sungai Linggi & Sungai Lukut lush riverbanks (palms, angsanas, banana clusters, bushes)
  for (let x = 66 + CORE_BX; x < MAP_WIDTH - 3; x++) {
    const h = (x * 73 + 19) % 11;
    if (h === 0) tryPlaceTree(x, 59 + OY + CORE_BY, 'tree_palm');
    else if (h === 3) tryPlaceTree(x, 59 + OY + CORE_BY, 'tree_angsana');
    else if (h === 6) tryPlaceTree(x, 59 + OY + CORE_BY, 'bush');
    else if (h === 9) tryPlaceTree(x, 59 + OY + CORE_BY, 'tree_banana');

    const h2 = (x * 53 + 7) % 10;
    if (h2 === 1) tryPlaceTree(x, 62 + OY + CORE_BY, 'tree_angsana');
    else if (h2 === 4) tryPlaceTree(x, 62 + OY + CORE_BY, 'tree_palm');
    else if (h2 === 7) tryPlaceTree(x, 62 + OY + CORE_BY, 'bush');
  }
  for (let y = 180; y < 386; y++) {
    const h = (y * 61 + 11) % 9;
    if (h === 0) tryPlaceTree(5, y, 'tree_palm');
    else if (h === 3) tryPlaceTree(5, y, 'tree_angsana');
    else if (h === 6) tryPlaceTree(4, y, 'bush');
  }

  // B. Roadside boulevard shade trees (plant 1 tile off sidewalks where grass is open)
  for (let y = 3; y < MAP_HEIGHT - 3; y++) {
    for (let x = 3; x < MAP_WIDTH - 3; x++) {
      if (!canPlaceTreeAt(x, y)) continue;
      const nearSidewalk =
        m[y - 1][x] === 'sidewalk' ||
        m[y + 1][x] === 'sidewalk' ||
        m[y][x - 1] === 'sidewalk' ||
        m[y][x + 1] === 'sidewalk';
      const nearParkPath =
        m[y - 1][x] === 'sand_path' ||
        m[y + 1][x] === 'sand_path' ||
        m[y][x - 1] === 'sand_path' ||
        m[y][x + 1] === 'sand_path';

      if (nearSidewalk && (x + y * 3) % 7 === 0 && x % 2 === 0) {
        const pick = (x + y) % 5 === 0 ? 'tree_palm' : (x + y) % 5 === 3 ? 'bush' : 'tree_angsana';
        m[y][x] = pick;
      } else if (nearParkPath && (x * 5 + y * 3) % 6 === 0) {
        m[y][x] = (x + y) % 2 === 0 ? 'tree_palm' : 'tree_angsana';
      }
    }
  }

  // C. Hillsides, Outer Green Belt, Stadium Surroundings & Open Woodland Groves
  for (let y = 2; y < MAP_HEIGHT - 2; y++) {
    for (let x = 2; x < MAP_WIDTH - 2; x++) {
      if (!canPlaceTreeAt(x, y)) continue;
      const hash = ((x * 73856093) ^ (y * 19349663)) >>> 0;
      const isOuterBelt = x < 9 || x > MAP_WIDTH - 10 || y < 9 || y > MAP_HEIGHT - 9;
      const isHill = m[y][x] === 'hill_grass';
      const spaced = (x % 2 === 0 || y % 2 === 0) && hash % 3 !== 0;

      if (isOuterBelt && hash % 5 === 0) {
        m[y][x] = hash % 3 === 0 ? 'tree_palm' : hash % 4 === 0 ? 'bush' : 'tree_angsana';
      } else if (isHill && hash % 4 === 0 && spaced) {
        m[y][x] = hash % 6 === 0 ? 'tree_palm' : hash % 5 === 0 ? 'bush' : 'tree_angsana';
      } else if (spaced && hash % 17 === 0) {
        const mod = hash % 10;
        m[y][x] =
          mod < 4 ? 'tree_angsana' : mod < 7 ? 'tree_palm' : mod < 9 ? 'bush' : 'tree_banana';
      }
    }
  }

  // D. Rubbish Bins across sidewalks, parks, landmarks, markets & neighbourhoods
  const tryPlaceBin = (x: number, y: number) => {
    if (x < 1 || y < 1 || x >= MAP_WIDTH - 1 || y >= MAP_HEIGHT - 1) return;
    if (protectedTiles.has(`${x},${y}`)) return;
    const t = m[y][x];
    if (t !== 'sidewalk' && t !== 'sand_path' && t !== 'grass' && t !== 'grass_flower') return;
    // Never place directly in front of a door or crosswalk
    if (
      m[y - 1]?.[x] === 'door' ||
      m[y + 1]?.[x] === 'door' ||
      m[y]?.[x - 1] === 'road_crosswalk' ||
      m[y]?.[x + 1] === 'road_crosswalk'
    ) {
      return;
    }
    m[y][x] = 'rubbish_bin';
    protectedTiles.add(`${x},${y}`);
  };

  // Curated rubbish bins beside major landmarks, parks, stations & malls
  const curatedBins: [number, number][] = [
    // Lorong Tasik & Rumah Anda
    [186, 87], [193, 87],
    // Taman Tasik Seremban walkways & lakeside benches
    [36 + OX, 34 + OY], [53 + OX, 34 + OY], [32 + OX, 54 + OY], [59 + OX, 54 + OY],
    [30 + OX, 44 + OY], [61 + OX, 46 + OY],
    // Padang MPS & Downtown Kopitiams / Pasar Besar / KTM Station
    [33 + OX, 22 + OY], [43 + OX, 22 + OY],
    [17 + OX, 17 + OY], [25 + OX, 17 + OY],
    [33 + OX, 17 + OY], [46 + OX, 17 + OY],
    [16 + OX, 39 + OY], [24 + OX, 39 + OY],
    [55 + OX, 27 + OY], [62 + OX, 27 + OY],
    // Terminal One, Royal Sungei Ujong Club, Masjid Negeri, Hospital
    [124, 72], [129, 72], [137, 72], [143, 72], [188, 72], [195, 72], [135, 103],
    // Seremban 2 (AEON, NSK, Lotus's, S2 Park, Library)
    [15, 107], [31, 107], [39, 107], [50, 107], [15, 129], [29, 129],
    [40, 115], [47, 115], [37, 144],
    // Gateway, Palm Mall, Plaza Tol, Oakland
    [79, 62], [91, 62], [101, 62], [112, 62], [65, 62],
    [89, 80], [95, 80], [93, 96], [97, 96],
    // Taman Koop, Rasah Jaya & Paroi Stadium
    [16 + OX, 74 + OY], [22 + OX, 74 + OY], [65 + OX, 74 + OY],
    [49 + OX, 80 + OY], [54 + OX, 80 + OY],
    [243, 85], [265, 85], [237, 118], [243, 118],
  ];
  for (const [bx, by] of curatedBins) tryPlaceBin(bx + CORE_BX, by + CORE_BY);

  // Additional rubbish bins outside Google Maps landmarks & spaced along town sidewalks
  for (const spec of EXTRA_BUILDING_SPECS) {
    if ((spec.x1 + spec.y1) % 2 === 0) {
      const binX = spec.doorX - 2 >= spec.x1 ? spec.doorX - 2 : spec.doorX + 2;
      tryPlaceBin(binX, spec.y2 + 1);
    }
  }

  for (let y = 14; y < MAP_HEIGHT - 12; y += 22) {
    for (let x = 16; x < MAP_WIDTH - 14; x += 24) {
      if (m[y][x] === 'sidewalk') {
        tryPlaceBin(x, y);
      }
    }
  }

  // E. Public Bus Stops (myBAS Seremban Shelters along major roads)
  for (const bs of BUS_STOPS) {
    m[bs.y][bs.x] = 'bus_stop';
  }

  // F. Clear & Pave Designated Pasar Malam Pop-Up Pads (no trees/bins obstructing scheduled night markets)
  for (const pm of PASAR_MALAM_EVENTS) {
    for (let py = pm.padBounds.y1; py <= pm.padBounds.y2; py++) {
      for (let px = pm.padBounds.x1; px <= pm.padBounds.x2; px++) {
        if (m[py]?.[px] && m[py][px] !== 'clocktower' && m[py][px] !== 'bus_stop' && m[py][px] !== 'road') {
          m[py][px] = 'sand_path';
        }
      }
    }
  }

  return m;
}

export function getSerembanBuildingFootprints(): BuildingFootprint3D[] {
  const coreList: BuildingFootprint3D[] = [
    // Core 25 Enterable Landmarks
    { id: 'aeon_s2', x1: 14, y1: 92, x2: 32, y2: 106, doorX: 23, roof: 'roof_mall', wall: 'wall_station', template: 'mall' },
    { id: 'nsk_s2', x1: 38, y1: 94, x2: 51, y2: 106, doorX: 44, roof: 'roof_nsk', wall: 'wall_brick', template: 'mart' },
    { id: 'lotus_s2', x1: 14, y1: 117, x2: 30, y2: 128, doorX: 22, roof: 'roof_lotus', wall: 'wall_pastel', template: 'mart' },
    { id: 's2_library', x1: 38, y1: 137, x2: 45, y2: 143, doorX: 41, roof: 'roof_blue', wall: 'wall_pastel', template: 'school' },
    { id: 'plaza_tol', x1: 64, y1: 55, x2: 71, y2: 61, doorX: 67, roof: 'roof_blue', wall: 'wall_station', template: 'heritage' },
    { id: 'gateway', x1: 78, y1: 52, x2: 92, y2: 61, doorX: 85, roof: 'roof_green', wall: 'wall_cream', template: 'mall' },
    { id: 'palm_mall', x1: 100, y1: 52, x2: 113, y2: 61, doorX: 106, roof: 'roof_mall', wall: 'wall_station', template: 'mall' },
    { id: 'oakland', x1: 88, y1: 73, x2: 96, y2: 79, doorX: 92, roof: 'roof_terracotta', wall: 'wall_cream', template: 'kopitiam' },
    { id: 'columbia_asia', x1: 108, y1: 73, x2: 114, y2: 79, doorX: 111, roof: 'roof_lotus', wall: 'wall_station', template: 'clinic' },
    { id: 'pasar', x1: 16 + OX, y1: 8 + OY, x2: 26 + OX, y2: 16 + OY, doorX: 21 + OX, roof: 'roof_blue', wall: 'wall_brick', template: 'mart' },
    { id: 'kopitiam', x1: 32 + OX, y1: 11 + OY, x2: 38 + OX, y2: 16 + OY, doorX: 35 + OX, roof: 'roof_terracotta', wall: 'wall_cream', template: 'kopitiam' },
    { id: 'siew_pau', x1: 41 + OX, y1: 11 + OY, x2: 47 + OX, y2: 16 + OY, doorX: 44 + OX, roof: 'roof_green', wall: 'wall_cream', template: 'kopitiam' },
    { id: 'temple', x1: 58 + OX, y1: 5 + OY, x2: 66 + OX, y2: 11 + OY, doorX: 62 + OX, roof: 'roof_temple', wall: 'wall_temple', template: 'worship' },
    { id: 'craft_hall', x1: 53 + OX, y1: 20 + OY, x2: 62 + OX, y2: 26 + OY, doorX: 58 + OX, roof: 'roof_minangkabau', wall: 'wall_wood', template: 'heritage' },
    { id: 'ktm', x1: 15 + OX, y1: 31 + OY, x2: 25 + OX, y2: 38 + OY, doorX: 20 + OX, roof: 'roof_station', wall: 'wall_station', template: 'heritage' },
    { id: 'kiosk', x1: 31 + OX, y1: 29 + OY, x2: 36 + OX, y2: 33 + OY, doorX: 33 + OX, roof: 'roof_green', wall: 'wall_wood', template: 'kopitiam' },
    { id: 'home', x1: 67 + OX, y1: 35 + OY, x2: 72 + OX, y2: 41 + OY, doorX: 69 + OX, roof: 'roof_minangkabau', wall: 'wall_wood', template: 'hotel' },
    { id: 'terminal_one', x1: 123, y1: 66, x2: 129, y2: 71, doorX: 126, roof: 'roof_blue', wall: 'wall_station', template: 'mall' },
    { id: 'sungei_ujong_club', x1: 136, y1: 66, x2: 144, y2: 71, doorX: 140, roof: 'roof_terracotta', wall: 'wall_station', template: 'heritage' },
    { id: 'masjid_negeri', x1: 187, y1: 65, x2: 196, y2: 71, doorX: 191, roof: 'roof_minangkabau', wall: 'wall_station', template: 'worship' },
    { id: 'htj_hospital', x1: 134, y1: 96, x2: 141, y2: 102, doorX: 137, roof: 'roof_lotus', wall: 'wall_station', template: 'clinic' },
    { id: 'mike_man_motor', x1: 15 + OX, y1: 68 + OY, x2: 22 + OX, y2: 73 + OY, doorX: 19 + OX, roof: 'roof_temple', wall: 'wall_brick', template: 'workshop' },
    { id: 'warung_koop', x1: 64 + OX, y1: 69 + OY, x2: 70 + OX, y2: 73 + OY, doorX: 67 + OX, roof: 'roof_teal', wall: 'wall_pastel', template: 'kopitiam' },
    { id: 'stadium_paroi', x1: 248, y1: 76, x2: 260, y2: 84, doorX: 254, roof: 'roof_temple', wall: 'wall_station', template: 'sports' },
    { id: 'paroi_hall', x1: 236, y1: 111, x2: 244, y2: 117, doorX: 240, roof: 'roof_green', wall: 'wall_cream', template: 'sports' },

    // Decorative S2, Oakland, Paroi & Taman Koop terrace houses
    { id: 'dec_s2_1', x1: 14, y1: 138, x2: 19, y2: 143, doorX: 16, roof: 'roof_teal', wall: 'wall_pastel', template: 'hotel' },
    { id: 'dec_s2_2', x1: 21, y1: 138, x2: 26, y2: 143, doorX: 23, roof: 'roof_terracotta', wall: 'wall_cream', template: 'hotel' },
    { id: 'dec_s2_3', x1: 28, y1: 138, x2: 32, y2: 143, doorX: 30, roof: 'roof_blue', wall: 'wall_pastel', template: 'hotel' },
    { id: 'dec_s2_4', x1: 47, y1: 138, x2: 52, y2: 143, doorX: 49, roof: 'roof_teal', wall: 'wall_pastel', template: 'hotel' },
    { id: 'dec_s2_5', x1: 14, y1: 156, x2: 20, y2: 161, doorX: 17, roof: 'roof_blue', wall: 'wall_cream', template: 'hotel' },
    { id: 'dec_s2_6', x1: 22, y1: 156, x2: 28, y2: 161, doorX: 25, roof: 'roof_terracotta', wall: 'wall_pastel', template: 'hotel' },
    { id: 'dec_s2_7', x1: 38, y1: 156, x2: 44, y2: 161, doorX: 41, roof: 'roof_teal', wall: 'wall_cream', template: 'hotel' },
    { id: 'dec_oak_1', x1: 98, y1: 73, x2: 102, y2: 79, doorX: 100, roof: 'roof_blue', wall: 'wall_cream', template: 'mart' },
    { id: 'dec_oak_2', x1: 88, y1: 86, x2: 94, y2: 91, doorX: 91, roof: 'roof_green', wall: 'wall_pastel', template: 'mart' },
    { id: 'dec_oak_3', x1: 96, y1: 86, x2: 102, y2: 91, doorX: 99, roof: 'roof_terracotta', wall: 'wall_cream', template: 'mart' },
    { id: 'dec_par_1', x1: 247, y1: 112, x2: 253, y2: 117, doorX: 250, roof: 'roof_teal', wall: 'wall_pastel', template: 'hotel' },
    { id: 'dec_par_2', x1: 255, y1: 112, x2: 261, y2: 117, doorX: 258, roof: 'roof_blue', wall: 'wall_cream', template: 'hotel' },
  ];

  const koopTerraces: [number, number, number, number, TileKind, TileKind][] = [
    [47, 69, 51, 73, 'roof_teal', 'wall_pastel'],
    [52, 69, 56, 73, 'roof_terracotta', 'wall_cream'],
    [72, 69, 76, 73, 'roof_blue', 'wall_pastel'],
    [82, 69, 86, 73, 'roof_green', 'wall_cream'],
    [87, 69, 91, 73, 'roof_teal', 'wall_pastel'],
    [62, 79, 66, 83, 'roof_terracotta', 'wall_pastel'],
    [67, 79, 71, 83, 'roof_teal', 'wall_cream'],
    [72, 79, 76, 83, 'roof_blue', 'wall_pastel'],
    [82, 79, 86, 83, 'roof_terracotta', 'wall_cream'],
    [87, 79, 91, 83, 'roof_green', 'wall_pastel'],
    [48, 89, 53, 93, 'roof_blue', 'wall_pastel'],
    [63, 89, 68, 93, 'roof_teal', 'wall_cream'],
    [70, 89, 75, 93, 'roof_terracotta', 'wall_pastel'],
    [82, 89, 87, 93, 'roof_green', 'wall_cream'],
  ];
  koopTerraces.forEach(([x1, y1, x2, y2, roof, wall], idx) => {
    coreList.push({
      id: `dec_koop_${idx}`,
      x1: x1 + OX,
      y1: y1 + OY,
      x2: x2 + OX,
      y2: y2 + OY,
      doorX: Math.floor((x1 + x2) / 2) + OX,
      roof,
      wall,
      template: 'hotel',
    });
  });

  const list: BuildingFootprint3D[] = coreList.map((b) => ({
    ...b,
    x1: b.x1 + CORE_BX,
    y1: b.y1 + CORE_BY,
    x2: b.x2 + CORE_BX,
    y2: b.y2 + CORE_BY,
    doorX: b.doorX + CORE_BX,
  }));

  for (const spec of EXTRA_BUILDING_SPECS) {
    list.push({
      id: spec.id,
      x1: spec.x1,
      y1: spec.y1,
      x2: spec.x2,
      y2: spec.y2,
      doorX: spec.doorX,
      roof: spec.roof,
      wall: spec.wall,
      template: spec.template,
    });
  }

  return list;
}
