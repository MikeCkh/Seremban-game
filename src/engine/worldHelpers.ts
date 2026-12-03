import { BUILDINGS } from '../data/buildings';
import { LANDMARK_ZONES } from '../data/serembanMap';
import { TileKind } from '../types/game';

export const SOLID_TILES = new Set<TileKind>([
  'water',
  'water_lily',
  'tree_palm',
  'tree_angsana',
  'tree_banana',
  'bush',
  'bench',
  'lamp',
  'wall_brick',
  'wall_cream',
  'wall_wood',
  'wall_temple',
  'wall_station',
  'roof_terracotta',
  'roof_minangkabau',
  'roof_blue',
  'roof_green',
  'roof_temple',
  'roof_station',
  'window_wall',
  'signboard',
  'counter',
  'table',
  'chair',
  'bed',
  'stove',
  'bookshelf',
  'radio',
  'mirror',
  'display_case',
  'fruit_crate',
  'spice_crate',
  'incense',
  'gong',
  'koi_pond',
  'train_board',
  'clocktower',
  'fountain',
  'moto_parked',
  'moto_lift',
  'toolbox',
  'roof_teal',
  'wall_pastel',
  'roof_mall',
  'roof_lotus',
  'roof_nsk',
  'bleacher',
  'car_parked',
  'arcade_machine',
  'shelf_mart',
  'rubbish_bin',
  'bus_stop',
]);

export function isTileSolid(tile: TileKind | undefined): boolean {
  if (!tile) return true;
  return SOLID_TILES.has(tile);
}

export function getZoneForPos(x: number, y: number): { name: string; subtitle: string } {
  for (const z of LANDMARK_ZONES) {
    if (x >= z.x1 && x <= z.x2 && y >= z.y1 && y <= z.y2) {
      return { name: z.name, subtitle: z.subtitle };
    }
  }
  return { name: 'Bandar Seremban', subtitle: 'Negeri Sembilan, Malaysia' };
}

export function getBuildingByDoor(x: number, y: number) {
  for (const b of Object.values(BUILDINGS)) {
    if (b.outdoorDoorX === x && b.outdoorDoorY === y) {
      return b;
    }
  }
  return null;
}

export function formatGameTime(minutes: number): string {
  const m = Math.floor(minutes) % 1440;
  const h24 = Math.floor(m / 60);
  const mins = m % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins.toString().padStart(2, '0')} ${period}`;
}

export function getDayPeriod(minutes: number): 'morning' | 'afternoon' | 'evening' {
  const h = (minutes % 1440) / 60;
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'evening';
}

export const OUTFIT_COLORS = [
  { name: 'Songket Teal', shirt: '#0d9488', pants: '#1e293b', hair: '#1e293b', skin: '#d9a074' },
  { name: 'Bunga Raya Red', shirt: '#e11d48', pants: '#334155', hair: '#1e293b', skin: '#e8b892' },
  { name: 'Kuning Diraja', shirt: '#eab308', pants: '#1e293b', hair: '#1e293b', skin: '#c98e5b' },
  { name: 'Indigo Batik', shirt: '#2563eb', pants: '#0f172a', hair: '#1f2937', skin: '#f2c9a0' },
];
