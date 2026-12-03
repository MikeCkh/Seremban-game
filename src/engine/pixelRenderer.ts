import { BUILDINGS } from '../data/buildings';
import { ITEMS } from '../data/items';
import {
  Appearance,
  CatEntity,
  Direction,
  FishingState,
  FloatingToast,
  ForageNode,
  NPCRuntime,
  TileKind,
  WeatherType,
} from '../types/game';

export const TILE_SIZE = 32;

// Helper to draw crisp pixel blocks (2x2 base grid inside 32x32)
function px(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  gx: number,
  gy: number,
  gw: number,
  gh: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(ox + gx * 2, oy + gy * 2, gw * 2, gh * 2);
}

export function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: TileKind,
  gx: number,
  gy: number,
  ox: number,
  oy: number,
  timeSec: number,
  isNight: boolean,
  sceneId: string
) {
  const hash = ((gx * 73856093) ^ (gy * 19349663)) >>> 0;

  // Base ground under transparent objects
  const isOutdoor = sceneId === 'outdoor';
  const baseFloor = isOutdoor ? '#58a846' : '#d6b384';

  switch (tile) {
    case 'grass': {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? '#5bb047' : '#55a642';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      if (hash % 5 === 0) {
        px(ctx, ox, oy, 3, 5, 2, 1, '#71c65b');
        px(ctx, ox, oy, 11, 11, 2, 1, '#479437');
      }
      break;
    }
    case 'grass_flower': {
      ctx.fillStyle = '#58ab45';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      const petal = hash % 3 === 0 ? '#fb7185' : hash % 3 === 1 ? '#facc15' : '#fef08a';
      px(ctx, ox, oy, 4, 4, 2, 2, petal);
      px(ctx, ox, oy, 5, 5, 1, 1, '#ffffff');
      px(ctx, ox, oy, 11, 10, 2, 2, petal);
      px(ctx, ox, oy, 12, 11, 1, 1, '#fef08a');
      break;
    }
    case 'hill_grass': {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? '#4d9b44' : '#458f3d';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 2, 13, 12, 2, '#3d7f36');
      if (hash % 4 === 0) {
        px(ctx, ox, oy, 6, 6, 2, 2, '#fca5a5');
      }
      break;
    }
    case 'road': {
      ctx.fillStyle = '#475569';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      if (gx % 2 === 0 && gy % 2 === 0) {
        px(ctx, ox, oy, 6, 7, 4, 1, '#cbd5e1');
      }
      if (hash % 7 === 0) {
        px(ctx, ox, oy, 2, 12, 2, 1, '#334155');
      }
      break;
    }
    case 'road_crosswalk': {
      ctx.fillStyle = '#475569';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 1, 2, 14, 2, '#f8fafc');
      px(ctx, ox, oy, 1, 7, 14, 2, '#f8fafc');
      px(ctx, ox, oy, 1, 12, 14, 2, '#f8fafc');
      break;
    }
    case 'sidewalk': {
      ctx.fillStyle = '#e5dccb';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      ctx.fillStyle = '#d4c8b2';
      ctx.fillRect(ox, oy + TILE_SIZE - 2, TILE_SIZE, 2);
      ctx.fillRect(ox + TILE_SIZE - 2, oy, 2, TILE_SIZE);
      break;
    }
    case 'sand_path': {
      ctx.fillStyle = '#e7c99b';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      if (hash % 4 === 0) {
        px(ctx, ox, oy, 4, 5, 2, 1, '#d3af7b');
        px(ctx, ox, oy, 10, 11, 2, 1, '#f3dcb6');
      }
      break;
    }
    case 'stone_stairs': {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      for (let s = 0; s < 4; s++) {
        px(ctx, ox, oy, 0, s * 4, 16, 2, '#e2e8f0');
        px(ctx, ox, oy, 0, s * 4 + 2, 16, 2, '#94a3b8');
      }
      break;
    }
    case 'water': {
      ctx.fillStyle = '#189ab4';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      const wave = Math.floor(timeSec * 2.2 + gx * 0.7 + gy * 0.5) % 4;
      px(ctx, ox, oy, 2 + wave, 5, 5, 1, '#75e6da');
      px(ctx, ox, oy, 8 - wave, 11, 4, 1, '#38bdf8');
      break;
    }
    case 'water_lily': {
      drawTile(ctx, 'water', gx, gy, ox, oy, timeSec, isNight, sceneId);
      const bob = Math.sin(timeSec * 2 + gx) > 0 ? 1 : 0;
      px(ctx, ox, oy, 4, 5 + bob, 8, 6, '#15803d');
      px(ctx, ox, oy, 5, 4 + bob, 6, 1, '#22c55e');
      // Pink lotus flower
      px(ctx, ox, oy, 6, 6 + bob, 4, 3, '#f472b6');
      px(ctx, ox, oy, 7, 5 + bob, 2, 2, '#fbcfe8');
      break;
    }
    case 'bridge':
    case 'jetty': {
      drawTile(ctx, 'water', gx, gy, ox, oy, timeSec, isNight, sceneId);
      px(ctx, ox, oy, 1, 0, 14, 16, '#92400e');
      for (let i = 0; i < 4; i++) {
        px(ctx, ox, oy, 2, i * 4 + 1, 12, 3, '#b45309');
      }
      px(ctx, ox, oy, 1, 0, 1, 16, '#78350f');
      px(ctx, ox, oy, 14, 0, 1, 16, '#78350f');
      break;
    }
    case 'rail': {
      ctx.fillStyle = '#78716c';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      // Wooden sleepers
      for (let y = 1; y < 16; y += 4) {
        px(ctx, ox, oy, 1, y, 14, 2, '#573b26');
      }
      // Steel rails
      px(ctx, ox, oy, 3, 0, 2, 16, '#cbd5e1');
      px(ctx, ox, oy, 11, 0, 2, 16, '#cbd5e1');
      break;
    }
    case 'platform': {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 0, 2, 16, '#facc15');
      px(ctx, ox, oy, 14, 0, 2, 16, '#cbd5e1');
      break;
    }
    case 'tree_palm': {
      ctx.fillStyle = baseFloor;
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      const sway = Math.round(Math.sin(timeSec * 1.8 + gx) * 1);
      // Trunk
      px(ctx, ox, oy, 7, 7, 2, 9, '#92400e');
      px(ctx, ox, oy, 7, 10, 2, 1, '#78350f');
      // Coconuts
      px(ctx, ox, oy, 6 + sway, 6, 2, 2, '#713f12');
      px(ctx, ox, oy, 8 + sway, 6, 2, 2, '#713f12');
      // Fronds
      px(ctx, ox, oy, 2 + sway, 3, 12, 3, '#16a34a');
      px(ctx, ox, oy, 4 + sway, 1, 8, 3, '#22c55e');
      px(ctx, ox, oy, 1 + sway, 5, 4, 2, '#15803d');
      px(ctx, ox, oy, 11 + sway, 5, 4, 2, '#15803d');
      break;
    }
    case 'tree_angsana': {
      ctx.fillStyle = baseFloor;
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 6, 10, 4, 6, '#78350f');
      px(ctx, ox, oy, 2, 3, 12, 8, '#15803d');
      px(ctx, ox, oy, 3, 1, 10, 8, '#22c55e');
      px(ctx, ox, oy, 5, 2, 6, 4, '#4ade80');
      // Yellow angsana blossoms
      px(ctx, ox, oy, 4, 4, 2, 1, '#fde047');
      px(ctx, ox, oy, 10, 5, 2, 1, '#fde047');
      break;
    }
    case 'tree_banana': {
      ctx.fillStyle = baseFloor;
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 7, 8, 2, 7, '#65a30d');
      px(ctx, ox, oy, 2, 4, 5, 3, '#22c55e');
      px(ctx, ox, oy, 9, 4, 5, 3, '#22c55e');
      px(ctx, ox, oy, 5, 2, 6, 3, '#4ade80');
      px(ctx, ox, oy, 7, 8, 2, 2, '#facc15');
      break;
    }
    case 'bush': {
      ctx.fillStyle = baseFloor;
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 3, 5, 10, 9, '#15803d');
      px(ctx, ox, oy, 4, 4, 8, 7, '#22c55e');
      px(ctx, ox, oy, 6, 6, 2, 2, '#fb7185');
      break;
    }
    case 'bench': {
      ctx.fillStyle = isOutdoor ? '#e7c99b' : '#d6b384';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 2, 4, 12, 4, '#b45309');
      px(ctx, ox, oy, 2, 9, 12, 3, '#d97706');
      px(ctx, ox, oy, 3, 12, 2, 3, '#475569');
      px(ctx, ox, oy, 11, 12, 2, 3, '#475569');
      break;
    }
    case 'lamp': {
      ctx.fillStyle = '#e5dccb';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 7, 5, 2, 10, '#1e293b');
      px(ctx, ox, oy, 5, 2, 6, 4, isNight ? '#fef08a' : '#cbd5e1');
      px(ctx, ox, oy, 6, 1, 4, 1, '#334155');
      break;
    }
    case 'rubbish_bin': {
      ctx.fillStyle = '#e5dccb';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 5, 6, 6, 8, '#15803d');
      px(ctx, ox, oy, 4, 4, 8, 3, '#1e293b');
      px(ctx, ox, oy, 6, 8, 4, 2, '#bbf7d0');
      break;
    }
    case 'clocktower': {
      ctx.fillStyle = '#e7c99b';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 4, 2, 8, 13, '#fef3c7');
      px(ctx, ox, oy, 5, 0, 6, 3, '#dc2626');
      px(ctx, ox, oy, 6, 4, 4, 4, '#ffffff');
      px(ctx, ox, oy, 7, 5, 2, 2, '#1e293b');
      px(ctx, ox, oy, 6, 11, 4, 4, '#78350f');
      break;
    }
    case 'fountain': {
      ctx.fillStyle = '#58ab45';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 2, 4, 12, 10, '#cbd5e1');
      px(ctx, ox, oy, 3, 5, 10, 8, '#38bdf8');
      const splash = Math.floor(timeSec * 4) % 2;
      px(ctx, ox, oy, 7, 2 + splash, 2, 5, '#e0f2fe');
      break;
    }
    // --- BUILDING EXTERIORS ---
    case 'roof_terracotta': {
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      for (let x = 0; x < 16; x += 4) {
        px(ctx, ox, oy, x, 2, 3, 12, '#ea580c');
      }
      px(ctx, ox, oy, 0, 14, 16, 2, '#9a3412');
      break;
    }
    case 'roof_blue': {
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      for (let x = 0; x < 16; x += 4) {
        px(ctx, ox, oy, x, 2, 3, 12, '#0284c7');
      }
      px(ctx, ox, oy, 0, 14, 16, 2, '#075985');
      break;
    }
    case 'roof_green': {
      ctx.fillStyle = '#047857';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      for (let x = 0; x < 16; x += 4) {
        px(ctx, ox, oy, x, 2, 3, 12, '#10b981');
      }
      px(ctx, ox, oy, 0, 14, 16, 2, '#065f46');
      break;
    }
    case 'roof_minangkabau': {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 0, 16, 4, '#f59e0b');
      px(ctx, ox, oy, 2, 4, 12, 10, '#991b1b');
      px(ctx, ox, oy, 0, 14, 16, 2, '#eab308');
      break;
    }
    case 'roof_temple': {
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 1, 16, 2, '#facc15');
      px(ctx, ox, oy, 2, 4, 12, 10, '#dc2626');
      px(ctx, ox, oy, 0, 14, 16, 2, '#f59e0b');
      break;
    }
    case 'roof_station': {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 1, 2, 14, 11, '#dc2626');
      px(ctx, ox, oy, 0, 14, 16, 2, '#f8fafc');
      break;
    }
    case 'wall_brick': {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 1, 2, 6, 3, '#b45309');
      px(ctx, ox, oy, 9, 6, 6, 3, '#b45309');
      px(ctx, ox, oy, 2, 10, 6, 3, '#b45309');
      break;
    }
    case 'wall_cream': {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 13, 16, 3, '#d97706');
      break;
    }
    case 'wall_wood': {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 4, 16, 1, '#78350f');
      px(ctx, ox, oy, 0, 10, 16, 1, '#78350f');
      break;
    }
    case 'wall_temple': {
      ctx.fillStyle = '#fee2e2';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 0, 3, 16, '#dc2626');
      px(ctx, ox, oy, 13, 0, 3, 16, '#dc2626');
      break;
    }
    case 'wall_station': {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 12, 16, 4, '#cbd5e1');
      px(ctx, ox, oy, 6, 2, 4, 10, '#e2e8f0');
      break;
    }
    case 'window_wall': {
      ctx.fillStyle = isOutdoor ? '#fef3c7' : '#d6b384';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 3, 3, 10, 10, '#0f766e');
      px(ctx, ox, oy, 4, 4, 8, 8, isNight ? '#fde047' : '#7dd3fc');
      px(ctx, ox, oy, 7, 4, 2, 8, '#0f766e');
      break;
    }
    case 'signboard': {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 1, 4, 14, 8, '#78350f');
      px(ctx, ox, oy, 2, 5, 12, 6, '#fbbf24');
      px(ctx, ox, oy, 4, 7, 8, 2, '#78350f');
      break;
    }
    case 'door': {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 3, 1, 10, 15, '#451a03');
      px(ctx, ox, oy, 4, 2, 8, 13, '#92400e');
      px(ctx, ox, oy, 10, 8, 2, 2, '#facc15');
      break;
    }
    // --- INTERIOR TILES ---
    case 'floor_wood': {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? '#d4a373' : '#ca9665';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 8, 16, 1, '#b58354');
      break;
    }
    case 'floor_mosaic': {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? '#f8fafc' : '#0f766e';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      break;
    }
    case 'floor_stone': {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? '#e2e8f0' : '#cbd5e1';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      break;
    }
    case 'floor_carpet': {
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 3, 3, 10, 10, '#dc2626');
      px(ctx, ox, oy, 6, 6, 4, 4, '#fbbf24');
      break;
    }
    case 'exit_mat': {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 2, 3, 12, 10, '#f59e0b');
      px(ctx, ox, oy, 4, 5, 8, 6, '#fef3c7');
      break;
    }
    case 'counter': {
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 3, 16, 11, '#78350f');
      px(ctx, ox, oy, 0, 2, 16, 4, '#f8fafc');
      break;
    }
    case 'table': {
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 2, 3, 12, 9, '#f1f5f9');
      px(ctx, ox, oy, 3, 4, 10, 7, '#e2e8f0');
      px(ctx, ox, oy, 7, 12, 2, 3, '#78350f');
      // Kopi cup
      px(ctx, ox, oy, 6, 5, 3, 3, '#ffffff');
      px(ctx, ox, oy, 7, 6, 1, 1, '#451a03');
      break;
    }
    case 'chair': {
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 4, 5, 8, 7, '#92400e');
      px(ctx, ox, oy, 5, 6, 6, 5, '#b45309');
      break;
    }
    case 'bed': {
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 2, 1, 12, 14, '#78350f');
      px(ctx, ox, oy, 3, 2, 10, 4, '#f8fafc');
      px(ctx, ox, oy, 3, 6, 10, 8, '#0d9488');
      break;
    }
    case 'stove': {
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 1, 2, 14, 12, '#475569');
      px(ctx, ox, oy, 3, 4, 4, 4, '#1e293b');
      px(ctx, ox, oy, 9, 4, 4, 4, '#fb923c');
      break;
    }
    case 'bookshelf': {
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 1, 1, 14, 14, '#78350f');
      px(ctx, ox, oy, 2, 3, 3, 4, '#ef4444');
      px(ctx, ox, oy, 6, 3, 3, 4, '#3b82f6');
      px(ctx, ox, oy, 10, 3, 4, 4, '#eab308');
      px(ctx, ox, oy, 2, 9, 4, 4, '#22c55e');
      px(ctx, ox, oy, 7, 9, 6, 4, '#f97316');
      break;
    }
    case 'radio': {
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 3, 4, 10, 9, '#92400e');
      px(ctx, ox, oy, 5, 6, 6, 4, '#fef08a');
      px(ctx, ox, oy, 11, 1, 1, 3, '#cbd5e1');
      break;
    }
    case 'mirror': {
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 4, 1, 8, 13, '#b45309');
      px(ctx, ox, oy, 5, 2, 6, 11, '#bae6fd');
      break;
    }
    case 'display_case': {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 1, 2, 14, 12, '#78350f');
      px(ctx, ox, oy, 2, 3, 12, 8, '#bae6fd');
      px(ctx, ox, oy, 4, 5, 3, 3, '#f59e0b');
      px(ctx, ox, oy, 9, 5, 3, 3, '#f59e0b');
      break;
    }
    case 'fruit_crate': {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 2, 3, 12, 11, '#b45309');
      px(ctx, ox, oy, 4, 5, 3, 3, '#dc2626');
      px(ctx, ox, oy, 8, 5, 4, 3, '#7e22ce');
      px(ctx, ox, oy, 5, 9, 5, 3, '#facc15');
      break;
    }
    case 'spice_crate': {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 2, 3, 12, 11, '#92400e');
      px(ctx, ox, oy, 4, 5, 3, 3, '#ef4444');
      px(ctx, ox, oy, 9, 5, 3, 3, '#eab308');
      px(ctx, ox, oy, 6, 9, 4, 3, '#22c55e');
      break;
    }
    case 'incense': {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 4, 6, 8, 7, '#b45309');
      px(ctx, ox, oy, 5, 7, 6, 3, '#facc15');
      const drift = Math.floor(timeSec * 3) % 2;
      px(ctx, ox, oy, 7 + drift, 2, 2, 4, '#e2e8f0');
      break;
    }
    case 'gong': {
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 2, 2, 12, 12, '#78350f');
      px(ctx, ox, oy, 4, 4, 8, 8, '#eab308');
      px(ctx, ox, oy, 6, 6, 4, 4, '#fef08a');
      break;
    }
    case 'koi_pond': {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 0, 16, 2, '#94a3b8');
      const kx = 4 + Math.floor(Math.sin(timeSec * 2 + gy) * 3);
      px(ctx, ox, oy, kx, 7, 4, 2, '#f97316');
      px(ctx, ox, oy, kx + 2, 7, 2, 2, '#ffffff');
      break;
    }
    case 'train_board': {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 1, 2, 14, 11, '#0f172a');
      px(ctx, ox, oy, 3, 4, 10, 2, '#facc15');
      px(ctx, ox, oy, 3, 8, 8, 2, '#4ade80');
      break;
    }
    case 'roof_teal': {
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      for (let x = 0; x < 16; x += 4) {
        px(ctx, ox, oy, x, 2, 3, 12, '#14b8a6');
      }
      px(ctx, ox, oy, 0, 14, 16, 2, '#115e59');
      break;
    }
    case 'wall_pastel': {
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 13, 16, 3, '#d97706');
      break;
    }
    case 'moto_parked': {
      ctx.fillStyle = '#e5dccb';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      // Wheels
      px(ctx, ox, oy, 2, 10, 4, 4, '#1e293b');
      px(ctx, ox, oy, 10, 10, 4, 4, '#1e293b');
      px(ctx, ox, oy, 3, 11, 2, 2, '#94a3b8');
      px(ctx, ox, oy, 11, 11, 2, 2, '#94a3b8');
      // Kapcai body
      const bikeColor = (gx + gy) % 2 === 0 ? '#dc2626' : '#0284c7';
      px(ctx, ox, oy, 3, 6, 9, 4, bikeColor);
      px(ctx, ox, oy, 5, 5, 5, 2, '#0f172a'); // seat
      px(ctx, ox, oy, 10, 4, 2, 4, '#cbd5e1'); // handlebar
      px(ctx, ox, oy, 12, 5, 2, 2, '#fef08a'); // headlight
      break;
    }
    case 'moto_lift': {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 1, 11, 14, 4, '#475569'); // lift platform
      px(ctx, ox, oy, 3, 9, 3, 3, '#1e293b');
      px(ctx, ox, oy, 10, 9, 3, 3, '#1e293b');
      px(ctx, ox, oy, 3, 5, 9, 4, '#dc2626'); // bike being tuned
      px(ctx, ox, oy, 5, 4, 5, 2, '#0f172a');
      px(ctx, ox, oy, 10, 3, 2, 3, '#e2e8f0');
      break;
    }
    case 'toolbox': {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 2, 3, 12, 11, '#b91c1c');
      px(ctx, ox, oy, 3, 5, 10, 2, '#f8fafc');
      px(ctx, ox, oy, 3, 9, 10, 2, '#f8fafc');
      px(ctx, ox, oy, 6, 2, 4, 1, '#334155');
      break;
    }
    case 'highway': {
      ctx.fillStyle = '#334155';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      if (gy % 2 === 0) {
        px(ctx, ox, oy, 7, 2, 2, 8, '#f8fafc');
      }
      if (gx === 56 || gx === 62) {
        px(ctx, ox, oy, gx === 56 ? 0 : 15, 0, 1, 16, '#facc15');
      }
      break;
    }
    case 'toll_gate': {
      ctx.fillStyle = '#334155';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      // Toll booth island & red/white barrier arm
      px(ctx, ox, oy, 1, 2, 5, 12, '#2563eb');
      px(ctx, ox, oy, 2, 3, 3, 4, '#bae6fd');
      px(ctx, ox, oy, 6, 7, 9, 2, '#ef4444');
      px(ctx, ox, oy, 9, 7, 3, 2, '#ffffff');
      break;
    }
    case 'roof_mall': {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 1, 2, 14, 11, '#fbbf24');
      px(ctx, ox, oy, 3, 4, 10, 7, '#7dd3fc');
      px(ctx, ox, oy, 0, 14, 16, 2, '#92400e');
      break;
    }
    case 'roof_lotus': {
      ctx.fillStyle = '#0d9488';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 1, 2, 14, 11, '#14b8a6');
      px(ctx, ox, oy, 4, 5, 8, 5, '#fef08a');
      px(ctx, ox, oy, 0, 14, 16, 2, '#115e59');
      break;
    }
    case 'roof_nsk': {
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 2, 16, 5, '#1d4ed8');
      px(ctx, ox, oy, 0, 8, 16, 5, '#dc2626');
      px(ctx, ox, oy, 0, 14, 16, 2, '#f8fafc');
      break;
    }
    case 'stadium_turf': {
      ctx.fillStyle = gx % 2 === 0 ? '#16a34a' : '#15803d';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      break;
    }
    case 'stadium_track': {
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 5, 16, 1, '#fecaca');
      px(ctx, ox, oy, 0, 11, 16, 1, '#fecaca');
      break;
    }
    case 'bleacher': {
      ctx.fillStyle = '#475569';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 0, 2, 16, 3, '#eab308');
      px(ctx, ox, oy, 0, 7, 16, 3, '#dc2626');
      px(ctx, ox, oy, 0, 12, 16, 3, '#1e293b');
      break;
    }
    case 'car_parked': {
      ctx.fillStyle = '#e5dccb';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      const carClr = hash % 3 === 0 ? '#ef4444' : hash % 3 === 1 ? '#2563eb' : '#f8fafc';
      px(ctx, ox, oy, 2, 4, 12, 9, carClr);
      px(ctx, ox, oy, 4, 5, 8, 4, '#bae6fd');
      px(ctx, ox, oy, 3, 12, 3, 2, '#0f172a');
      px(ctx, ox, oy, 10, 12, 3, 2, '#0f172a');
      break;
    }
    case 'arcade_machine': {
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 3, 1, 10, 14, '#312e81');
      px(ctx, ox, oy, 4, 3, 8, 5, Math.floor(timeSec * 3) % 2 === 0 ? '#38bdf8' : '#f472b6');
      px(ctx, ox, oy, 4, 9, 8, 2, '#facc15');
      break;
    }
    case 'shelf_mart': {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(ox, oy, TILE_SIZE, TILE_SIZE);
      px(ctx, ox, oy, 1, 2, 14, 12, '#475569');
      px(ctx, ox, oy, 2, 3, 4, 3, '#ef4444');
      px(ctx, ox, oy, 7, 3, 4, 3, '#22c55e');
      px(ctx, ox, oy, 12, 3, 2, 3, '#facc15');
      px(ctx, ox, oy, 2, 8, 5, 3, '#38bdf8');
      px(ctx, ox, oy, 8, 8, 6, 3, '#f97316');
      break;
    }
  }
}

export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  appearance: Appearance,
  dir: Direction,
  animFrame: number,
  label?: string,
  heartIndicator?: boolean
) {
  const ox = Math.round(screenX);
  const oy = Math.round(screenY);
  const bob = animFrame % 2 === 1 ? -2 : 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(ox + 6, oy + 26, 20, 5);

  // Legs
  const stepOffset = animFrame === 1 ? 2 : animFrame === 3 ? -2 : 0;
  ctx.fillStyle = appearance.pants;
  ctx.fillRect(ox + 9, oy + 21 + (stepOffset > 0 ? -1 : 0), 6, 7);
  ctx.fillRect(ox + 17, oy + 21 + (stepOffset < 0 ? -1 : 0), 6, 7);

  // Torso / Shirt
  ctx.fillStyle = appearance.shirt;
  ctx.fillRect(ox + 8, oy + 12 + bob, 16, 10);

  // Optional apron
  if (appearance.apron) {
    ctx.fillStyle = appearance.apron;
    ctx.fillRect(ox + 10, oy + 14 + bob, 12, 8);
  }

  // Arms
  ctx.fillStyle = appearance.skin;
  ctx.fillRect(ox + 5, oy + 13 + bob, 3, 7);
  ctx.fillRect(ox + 24, oy + 13 + bob, 3, 7);

  // Head
  ctx.fillStyle = appearance.skin;
  ctx.fillRect(ox + 9, oy + 3 + bob, 14, 10);

  // Hair / Hat
  if (appearance.hat === 'tudung') {
    ctx.fillStyle = appearance.shirt;
    ctx.fillRect(ox + 8, oy + 1 + bob, 16, 7);
    ctx.fillRect(ox + 8, oy + 6 + bob, 2, 7);
    ctx.fillRect(ox + 22, oy + 6 + bob, 2, 7);
    ctx.fillStyle = appearance.skin;
    ctx.fillRect(ox + 10, oy + 5 + bob, 12, 7);
  } else if (appearance.hat === 'songkok') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(ox + 9, oy + bob, 14, 5);
  } else if (appearance.hat === 'cap') {
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(ox + 9, oy + 1 + bob, 14, 4);
    ctx.fillRect(ox + 11, oy + 3 + bob, 12, 2);
  } else if (appearance.hat === 'straw') {
    ctx.fillStyle = '#eab308';
    ctx.fillRect(ox + 5, oy + 2 + bob, 22, 3);
    ctx.fillRect(ox + 9, oy + bob, 14, 3);
  } else {
    ctx.fillStyle = appearance.hair;
    ctx.fillRect(ox + 9, oy + 1 + bob, 14, 4);
    if (dir === 'up') {
      ctx.fillRect(ox + 9, oy + 3 + bob, 14, 9);
    }
  }

  // Eyes (when not facing up)
  if (dir !== 'up') {
    ctx.fillStyle = '#0f172a';
    const ex = dir === 'left' ? -2 : dir === 'right' ? 2 : 0;
    ctx.fillRect(ox + 12 + ex, oy + 7 + bob, 2, 3);
    ctx.fillRect(ox + 18 + ex, oy + 7 + bob, 2, 3);
  }

  // Optional floating name tag
  if (label) {
    ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
    const w = ctx.measureText(label).width + 10;
    ctx.fillStyle = 'rgba(20, 28, 22, 0.78)';
    ctx.fillRect(ox + 16 - w / 2, oy - 16, w, 14);
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.fillText(label, ox + 16, oy - 6);
  }

  if (heartIndicator) {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(ox + 14, oy - 24, 4, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(ox + 15, oy - 23, 2, 2);
  }
}

export function drawPixelCar(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  dir: Direction,
  color: string,
  kind: 'myvi' | 'saga' | 'taxi' | 'bus',
  isNight: boolean,
  isPlayer = false
) {
  const ox = Math.round(screenX);
  const oy = Math.round(screenY);
  const isHorizontal = dir === 'left' || dir === 'right';

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  if (isHorizontal) {
    ctx.fillRect(ox + 1, oy + 23, 30, 6);
  } else {
    ctx.fillRect(ox + 4, oy + 24, 24, 6);
  }

  if (isHorizontal) {
    const bodyLen = kind === 'bus' ? 30 : 28;
    const bodyX = ox + (32 - bodyLen) / 2;
    // Tires
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bodyX + 3, oy + 22, 6, 4);
    ctx.fillRect(bodyX + bodyLen - 9, oy + 22, 6, 4);
    // Main chassis
    ctx.fillStyle = color;
    ctx.fillRect(bodyX, oy + 12, bodyLen, 11);
    // Cabin / Roof
    const cabinW = kind === 'bus' ? bodyLen - 4 : kind === 'myvi' ? 16 : 14;
    const cabinX =
      dir === 'right'
        ? bodyX + (kind === 'saga' ? 5 : 4)
        : bodyX + bodyLen - cabinW - (kind === 'saga' ? 5 : 4);
    ctx.fillStyle = kind === 'taxi' ? '#f8fafc' : color;
    ctx.fillRect(cabinX, oy + 6, cabinW, 7);
    // Windows
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(cabinX + 2, oy + 8, cabinW - 4, 4);
    // Taxi top sign
    if (kind === 'taxi') {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cabinX + Math.floor(cabinW / 2) - 3, oy + 4, 6, 2);
    }
    // Headlights & Tail-lights
    if (dir === 'right') {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(bodyX + bodyLen - 2, oy + 14, 2, 4);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bodyX, oy + 14, 2, 4);
      if (isNight) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
        ctx.fillRect(bodyX + bodyLen, oy + 11, 22, 10);
      }
    } else {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(bodyX, oy + 14, 2, 4);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bodyX + bodyLen - 2, oy + 14, 2, 4);
      if (isNight) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
        ctx.fillRect(bodyX - 22, oy + 11, 22, 10);
      }
    }
  } else {
    // Vertical orientation (up / down)
    const bodyW = kind === 'bus' ? 22 : 20;
    const bodyX = ox + (32 - bodyW) / 2;
    const bodyH = kind === 'bus' ? 26 : 23;
    const bodyY = oy + 3;
    // Wheels
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bodyX - 2, bodyY + 3, 2, 5);
    ctx.fillRect(bodyX + bodyW, bodyY + 3, 2, 5);
    ctx.fillRect(bodyX - 2, bodyY + bodyH - 8, 2, 5);
    ctx.fillRect(bodyX + bodyW, bodyY + bodyH - 8, 2, 5);
    // Body
    ctx.fillStyle = color;
    ctx.fillRect(bodyX, bodyY, bodyW, bodyH);
    // Roof / Windshield
    ctx.fillStyle = kind === 'taxi' ? '#f8fafc' : '#e2e8f0';
    ctx.fillRect(bodyX + 3, bodyY + 5, bodyW - 6, bodyH - 10);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(bodyX + 3, dir === 'down' ? bodyY + bodyH - 9 : bodyY + 3, bodyW - 6, 4);
    if (dir === 'down') {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(bodyX + 2, bodyY + bodyH - 2, 4, 2);
      ctx.fillRect(bodyX + bodyW - 6, bodyY + bodyH - 2, 4, 2);
      if (isNight) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
        ctx.fillRect(bodyX, bodyY + bodyH, bodyW, 20);
      }
    } else {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bodyX + 2, bodyY + bodyH - 2, 4, 2);
      ctx.fillRect(bodyX + bodyW - 6, bodyY + bodyH - 2, 4, 2);
      if (isNight) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
        ctx.fillRect(bodyX, bodyY - 20, bodyW, 20);
      }
    }
  }

  if (isPlayer) {
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    const label = 'MYVI';
    const w = ctx.measureText(label).width + 8;
    ctx.fillStyle = 'rgba(20, 28, 22, 0.78)';
    ctx.fillRect(ox + 16 - w / 2, oy - 13, w, 12);
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'center';
    ctx.fillText(label, ox + 16, oy - 4);
  }
}

export function drawCat(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  cat: CatEntity,
  timeSec: number
) {
  const ox = Math.round(screenX);
  const oy = Math.round(screenY);
  const body = cat.coat === 'orange' ? '#f97316' : '#fef3c7';
  const patch = cat.coat === 'orange' ? '#ea580c' : '#334155';

  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(ox + 8, oy + 24, 16, 4);

  // Tail wag
  const wag = Math.sin(timeSec * 5) > 0 ? -2 : 0;
  ctx.fillStyle = patch;
  ctx.fillRect(ox + 21, oy + 14 + wag, 4, 4);

  // Body
  ctx.fillStyle = body;
  ctx.fillRect(ox + 9, oy + 16, 14, 8);
  ctx.fillStyle = patch;
  ctx.fillRect(ox + 14, oy + 16, 5, 4);

  // Head & Ears
  ctx.fillStyle = body;
  ctx.fillRect(ox + 7, oy + 11, 10, 8);
  ctx.fillRect(ox + 7, oy + 9, 3, 2);
  ctx.fillRect(ox + 14, oy + 9, 3, 2);
  // Eyes
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(ox + 9, oy + 14, 2, 2);
  ctx.fillRect(ox + 13, oy + 14, 2, 2);
}

export function drawForageItem(
  ctx: CanvasRenderingContext2D,
  node: ForageNode,
  screenX: number,
  screenY: number,
  timeSec: number
) {
  const item = ITEMS[node.itemId];
  const bob = Math.round(Math.sin(timeSec * 3 + node.x) * 2);
  const ox = Math.round(screenX);
  const oy = Math.round(screenY) + bob;

  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(ox + 10, oy + 22 - bob, 12, 3);

  ctx.fillStyle = item?.color || '#ef4444';
  ctx.fillRect(ox + 10, oy + 10, 12, 10);
  ctx.fillStyle = item?.accent || '#fef08a';
  ctx.fillRect(ox + 13, oy + 12, 5, 5);
}

export function drawKTMTrain(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  trainY: number
) {
  // Runs vertically along x = 131..132 (11 + OX)
  const sx = Math.round(131 * TILE_SIZE - camX);
  for (let car = 0; car < 4; car++) {
    const sy = Math.round((trainY - car * 3.4) * TILE_SIZE - camY);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(sx + 6, sy, TILE_SIZE * 2 - 12, TILE_SIZE * 3);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(sx + 10, sy + 6, TILE_SIZE * 2 - 20, TILE_SIZE * 3 - 12);
    // Red KTM stripe
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(sx + 6, sy + 16, TILE_SIZE * 2 - 12, 6);
    // Windows
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(sx + 12, sy + 28, 14, 16);
    ctx.fillRect(sx + 38, sy + 28, 14, 16);
    ctx.fillRect(sx + 12, sy + 54, 14, 16);
    ctx.fillRect(sx + 38, sy + 54, 14, 16);
  }
}

export function drawBuildingLabels(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number
) {
  ctx.font = '700 11px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  for (const b of Object.values(BUILDINGS)) {
    const sx = b.outdoorDoorX * TILE_SIZE + 16 - camX;
    const sy = (b.outdoorDoorY - 2) * TILE_SIZE - camY;
    if (sx < -120 || sx > viewW + 120 || sy < -40 || sy > viewH + 40) continue;

    const w = ctx.measureText(b.name).width + 14;
    ctx.fillStyle = 'rgba(24, 34, 27, 0.84)';
    ctx.fillRect(sx - w / 2, sy - 12, w, 18);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx - w / 2, sy - 12, w, 18);
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(b.name, sx, sy + 1);
  }
}

export function drawFishingBobber(
  ctx: CanvasRenderingContext2D,
  fishing: FishingState,
  playerScreenX: number,
  playerScreenY: number,
  camX: number,
  camY: number,
  timeSec: number
) {
  const bx = fishing.bobberX * TILE_SIZE + 16 - camX;
  const by = fishing.bobberY * TILE_SIZE + 16 - camY + Math.sin(timeSec * 5) * (fishing.phase === 'bite' ? 4 : 1.5);

  // Fishing line
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(playerScreenX + 20, playerScreenY + 14);
  ctx.lineTo(bx, by);
  ctx.stroke();

  // Water ripples
  const r = 6 + ((timeSec * 16) % 10);
  ctx.strokeStyle = fishing.phase === 'bite' ? '#fef08a' : 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.arc(bx, by + 2, r, 0, Math.PI * 2);
  ctx.stroke();

  // Bobber
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(bx - 3, by - 4, 6, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bx - 3, by + 1, 6, 3);

  if (fishing.phase === 'bite') {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(bx - 3, by - 26, 6, 14);
    ctx.fillStyle = '#18221b';
    ctx.font = '800 12px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('! PRESS E !', bx, by - 32);
  }
}

export function drawAtmosphericOverlay(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  minutes: number,
  weather: WeatherType,
  timeSec: number,
  sceneId: string
) {
  const hour = (minutes % 1440) / 60;

  if (sceneId === 'outdoor') {
    // Time-of-day color grading
    let overlay = 'rgba(0,0,0,0)';
    if (hour < 7) {
      overlay = 'rgba(253, 230, 138, 0.12)'; // misty morning
    } else if (hour >= 17.5 && hour < 19.5) {
      overlay = 'rgba(249, 115, 22, 0.18)'; // warm golden senja sunset
    } else if (hour >= 19.5 || hour < 5.5) {
      overlay = 'rgba(15, 23, 42, 0.42)'; // cozy tropical night
    }
    if (overlay !== 'rgba(0,0,0,0)') {
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, viewW, viewH);
    }

    // Gentle tropical drizzle / storm particles
    if (weather === 'Drizzle' || weather === 'Stormy') {
      const count = weather === 'Stormy' ? 110 : 65;
      ctx.strokeStyle =
        weather === 'Stormy' ? 'rgba(203, 213, 225, 0.65)' : 'rgba(186, 230, 253, 0.48)';
      ctx.lineWidth = weather === 'Stormy' ? 2 : 1.5;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const rx = ((i * 97 + timeSec * (weather === 'Stormy' ? 240 : 140)) % (viewW + 40)) - 20;
        const ry = ((i * 61 + timeSec * (weather === 'Stormy' ? 560 : 390)) % (viewH + 40)) - 20;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - (weather === 'Stormy' ? 8 : 5), ry + (weather === 'Stormy' ? 16 : 12));
      }
      ctx.stroke();
    }

    // Fireflies at night
    if (hour >= 19 || hour < 5.5) {
      for (let i = 0; i < 18; i++) {
        const fx = ((i * 193 + Math.sin(timeSec + i) * 35) % viewW + viewW) % viewW;
        const fy = ((i * 137 + Math.cos(timeSec * 0.8 + i) * 28) % viewH + viewH) % viewH;
        const alpha = 0.35 + 0.55 * Math.abs(Math.sin(timeSec * 2 + i));
        ctx.fillStyle = `rgba(250, 204, 21, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(fx), Math.round(fy), 3, 3);
      }
    }
  }
}

export function drawFloatingToasts(
  ctx: CanvasRenderingContext2D,
  toasts: FloatingToast[],
  camX: number,
  camY: number
) {
  ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  for (const t of toasts) {
    const sx = t.x * TILE_SIZE + 16 - camX;
    const sy = t.y * TILE_SIZE - camY - (1.8 - t.ttl) * 22;
    ctx.globalAlpha = Math.min(1, t.ttl * 1.4);
    ctx.fillStyle = 'rgba(20, 28, 22, 0.85)';
    const w = ctx.measureText(t.text).width + 14;
    ctx.fillRect(sx - w / 2, sy - 14, w, 18);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, sx, sy - 1);
  }
  ctx.globalAlpha = 1;
}
