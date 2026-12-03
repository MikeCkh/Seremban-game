import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Navigation, Search, Store, X } from 'lucide-react';
import { BUILDINGS } from '../data/buildings';
import { BUS_STOPS } from '../data/busStops';
import { CORE_BX, CORE_BY } from '../data/mapConstants';
import { getActivePasarMalam, getPasarMalamForDay } from '../data/pasarMalam';
import { MAP_HEIGHT, MAP_WIDTH } from '../data/serembanMap';
import { PasarMalamEventDef, TileKind } from '../types/game';

interface MapModalProps {
  mapTiles: TileKind[][];
  playerX: number;
  playerY: number;
  day: number;
  minutes: number;
  sceneId: string;
  discoveredBuildings: string[];
  onFastTravel: (buildingId: string) => void;
  onTravelPasarMalam: (event: PasarMalamEventDef) => void;
  onOpenPasarMalamSchedule: () => void;
  onClose: () => void;
}

const MINI_COLORS: Partial<Record<TileKind, string>> = {
  grass: '#55a642',
  grass_flower: '#68b853',
  hill_grass: '#458f3d',
  road: '#475569',
  road_crosswalk: '#94a3b8',
  sidewalk: '#d9cfbc',
  sand_path: '#e7c99b',
  stone_stairs: '#cbd5e1',
  water: '#189ab4',
  water_lily: '#22c55e',
  bridge: '#b45309',
  jetty: '#b45309',
  rail: '#334155',
  platform: '#e2e8f0',
  roof_terracotta: '#ea580c',
  roof_blue: '#0284c7',
  roof_green: '#10b981',
  roof_minangkabau: '#b91c1c',
  roof_temple: '#dc2626',
  roof_station: '#991b1b',
  wall_brick: '#b45309',
  wall_cream: '#fef3c7',
  wall_wood: '#78350f',
  wall_temple: '#fca5a5',
  wall_station: '#f8fafc',
  door: '#facc15',
  tree_palm: '#15803d',
  tree_angsana: '#166534',
  tree_banana: '#65a30d',
  clocktower: '#fbbf24',
  fountain: '#38bdf8',
  roof_teal: '#14b8a6',
  wall_pastel: '#fde68a',
  moto_parked: '#ef4444',
  highway: '#334155',
  toll_gate: '#2563eb',
  roof_mall: '#fbbf24',
  roof_lotus: '#14b8a6',
  roof_nsk: '#dc2626',
  stadium_turf: '#16a34a',
  stadium_track: '#b91c1c',
  bleacher: '#eab308',
  car_parked: '#94a3b8',
  rubbish_bin: '#15803d',
  bus_stop: '#06b6d4',
};

export const MapModal: React.FC<MapModalProps> = ({
  mapTiles,
  playerX,
  playerY,
  day,
  minutes,
  sceneId,
  discoveredBuildings,
  onFastTravel,
  onTravelPasarMalam,
  onOpenPasarMalamSchedule,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [query, setQuery] = useState('');
  const activePasarMalam = getActivePasarMalam(day, minutes);
  const todayPasarMalam = getPasarMalamForDay(day);

  const filteredBuildings = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = Object.values(BUILDINGS);
    if (!q) return list;
    return list.filter(
      (b) => b.name.toLowerCase().includes(q) || b.district.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 2;
    canvas.width = MAP_WIDTH * scale;
    canvas.height = MAP_HEIGHT * scale;

    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        const t = mapTiles[y][x];
        ctx.fillStyle = MINI_COLORS[t] || '#55a642';
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }

    // Draw street & landmark Google-Maps style labels
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    const coreLabels: { text: string; x: number; y: number }[] = [
      { text: 'S2 Heights', x: 26, y: 14 },
      { text: 'Centrio / Mydin S2', x: 24, y: 34 },
      { text: 'Masjid Hussain S2', x: 47, y: 34 },
      { text: 'Uptown S2', x: 22, y: 65 },
      { text: 'AEON Mall S2', x: 23, y: 98 },
      { text: 'NSK Trade City', x: 45, y: 98 },
      { text: 'Lotus’s S2', x: 22, y: 123 },
      { text: 'Perpustakaan S2', x: 41, y: 147 },
      { text: 'Tol Mambau', x: 22, y: 194 },
      { text: 'PLUS Highway / Tol', x: 60, y: 50 },
      { text: 'Jalan Lobak', x: 92, y: 16 },
      { text: 'KPJ / Kemayan', x: 102, y: 34 },
      { text: 'Gateway', x: 85, y: 56 },
      { text: 'Palm Mall', x: 106, y: 56 },
      { text: 'Taman Oakland', x: 96, y: 84 },
      { text: 'Columbia Asia', x: 112, y: 71 },
      { text: 'Seremban 3 (UiTM)', x: 98, y: 176 },
      { text: 'Temiang Heritage', x: 152, y: 29 },
      { text: 'Wisma Negeri', x: 212, y: 29 },
      { text: 'Terminal One', x: 126, y: 63 },
      { text: 'Bandar Seremban', x: 162, y: 69 },
      { text: 'Masjid Negeri', x: 192, y: 62 },
      { text: 'Taman Tasik', x: 165, y: 89 },
      { text: 'HTJ Jalan Rasah', x: 138, y: 94 },
      { text: 'Mike & Man Motor', x: 141, y: 115 },
      { text: 'Taman Koop', x: 190, y: 121 },
      { text: 'Giant / Mydin Senawang', x: 154, y: 163 },
      { text: 'UTC Ampangan', x: 250, y: 17 },
      { text: 'Stadium Paroi', x: 254, y: 54 },
      { text: 'Dewan Paroi', x: 240, y: 110 },
      { text: 'KipMall Paroi', x: 250, y: 130 },
      { text: 'Masjid Sri Sendayan', x: 24, y: 215 },
      { text: 'Garden Homes / TechValley', x: 32, y: 244 },
      { text: 'Pekan Mambau', x: 96, y: 222 },
      { text: 'Senawang Taipan / KTM Gadut', x: 168, y: 212 },
      { text: 'Senawang Industrial', x: 170, y: 242 },
      { text: 'Lavender Heights', x: 256, y: 152 },
      { text: 'Taman Marida / Pinggiran Golf', x: 256, y: 198 },
      { text: 'Gunung Angsi Link', x: 256, y: 234 },
      { text: 'Sikamat / Coral Heights', x: 328, y: 34 },
      { text: 'Panchor / Tasik Jaya', x: 328, y: 128 },
      { text: 'Seremban Jaya / TTJ', x: 328, y: 222 },
    ];
    const expansionLabels: { text: string; x: number; y: number }[] = [
      { text: 'Chuah / Lukut North', x: 52, y: 144 },
      { text: 'Pekan Lukut & Lotus’s', x: 46, y: 188 },
      { text: 'Dataran Segar / Giant', x: 78, y: 188 },
      { text: 'Lukut Waterfront', x: 22, y: 248 },
      { text: 'Kota Lukut Fort & Muzium', x: 48, y: 228 },
      { text: 'Bandar Springhill & UCSI', x: 126, y: 230 },
      { text: 'Sendayan TechValley West', x: 148, y: 336 },
      { text: 'Jimah / Sungai Raya', x: 56, y: 344 },
      { text: 'Bandar Enstek & Epsom', x: 72, y: 46 },
      { text: 'Mercato@Enstek', x: 76, y: 74 },
      { text: 'Pekan Labu & KTM Labu', x: 126, y: 78 },
      { text: 'Bandar Ainsdale (Exit 217)', x: 186, y: 94 },
      { text: 'Nilai Springs / INTI Uni', x: 282, y: 30 },
      { text: 'AEON Nilai & MesaMall', x: 288, y: 62 },
      { text: 'USIM & KTM Nilai', x: 334, y: 62 },
      { text: 'Velodrom Nasional', x: 258, y: 90 },
      { text: 'Nilai 3 Wholesale Centre', x: 396, y: 62 },
      { text: 'Pajam & KTJ', x: 434, y: 46 },
      { text: 'Pekan Mantin & Broga', x: 492, y: 62 },
    ];
    const labels = [
      ...coreLabels.map((l) => ({
        text: l.text,
        x: (l.x + CORE_BX) * scale,
        y: (l.y + CORE_BY) * scale,
      })),
      ...expansionLabels.map((l) => ({
        text: l.text,
        x: l.x * scale,
        y: l.y * scale,
      })),
    ];
    for (const l of labels) {
      const w = ctx.measureText(l.text).width + 6;
      ctx.fillStyle = 'rgba(20, 28, 22, 0.84)';
      ctx.fillRect(l.x - w / 2, l.y - 9, w, 13);
      ctx.fillStyle = '#fef3c7';
      ctx.fillText(l.text, l.x, l.y + 1);
    }

    // Building pins
    for (const b of Object.values(BUILDINGS)) {
      const bx = b.outdoorDoorX * scale + scale / 2;
      const by = b.outdoorDoorY * scale;
      ctx.fillStyle = discoveredBuildings.includes(b.id) ? '#fbbf24' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#18221b';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Bus Stop Markers
    for (const bs of BUS_STOPS) {
      const bx = bs.x * scale + scale / 2;
      const by = bs.y * scale + scale / 2;
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(bx - 3.5, by - 3.5, 7, 7);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx - 3.5, by - 3.5, 7, 7);
    }

    // Scheduled Pasar Malam Pin (Gold/Crimson diamond marker when active or scheduled today)
    if (todayPasarMalam) {
      const mx = todayPasarMalam.centerX * scale + scale / 2;
      const my = todayPasarMalam.centerY * scale + scale / 2;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = activePasarMalam ? '#f59e0b' : '#fb923c';
      ctx.fillRect(-6, -6, 12, 12);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-6, -6, 12, 12);
      ctx.restore();
    }

    // Player Pin
    let px = playerX;
    let py = playerY;
    if (sceneId !== 'outdoor' && BUILDINGS[sceneId]) {
      px = BUILDINGS[sceneId].outdoorDoorX;
      py = BUILDINGS[sceneId].outdoorDoorY + 1;
    }
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(px * scale + 2, py * scale + 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [mapTiles, playerX, playerY, sceneId, discoveredBuildings, todayPasarMalam, activePasarMalam]);

  return (
    <div className="fixed inset-0 z-30 bg-black/60 flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-4xl bg-[#1c2820] border-2 border-amber-300/40 rounded-xl shadow-2xl overflow-hidden text-amber-50 flex flex-col max-h-[92dvh]">
        <div className="flex items-center justify-between gap-2 px-3.5 py-3 sm:px-5 sm:py-3.5 border-b border-amber-200/15">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base sm:text-lg text-amber-200 flex items-center gap-2 truncate">
              <Navigation className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 shrink-0" />
              <span className="truncate">Greater Seremban · Lukut · Nilai Map</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-amber-100/70 line-clamp-2 sm:line-clamp-none">
              From Lukut Waterfront &amp; Kota Lukut to Enstek, Bandar Baru Nilai, USIM, Nilai 3 &amp; Mantin · Tap any landmark to travel
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Map"
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg bg-[#27382d] hover:bg-[#324739] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-3 sm:gap-4 overflow-y-auto">
          <div className="bg-[#131b16] rounded-lg border border-amber-200/15 p-1.5 sm:p-2 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              className="w-full h-auto max-h-[42dvh] sm:max-h-[62dvh] object-contain pixel-canvas rounded"
            />
          </div>

          <div className="flex flex-col gap-2">
            {/* Scheduled Pasar Malam Quick Link */}
            <div className="rounded-lg bg-[#2a2117] border border-amber-400/40 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-amber-300 font-bold">
                <span className="flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 shrink-0" />
                  <span>{activePasarMalam ? 'PASAR MALAM OPEN' : todayPasarMalam ? 'TONIGHT 5 PM' : 'PASAR MALAM'}</span>
                </span>
                <button
                  onClick={onOpenPasarMalamSchedule}
                  className="text-amber-200 underline hover:text-amber-100 cursor-pointer whitespace-nowrap"
                >
                  Schedule
                </button>
              </div>
              {todayPasarMalam ? (
                <button
                  onClick={() => onTravelPasarMalam(todayPasarMalam)}
                  className="w-full text-left text-xs font-semibold text-amber-50 hover:text-amber-200 cursor-pointer truncate"
                >
                  Go to {todayPasarMalam.name} →
                </button>
              ) : (
                <div className="text-[11px] text-amber-100/70">
                  Rest day · Check schedule for tomorrow’s bazaar
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300/90">
                Landmarks ({filteredBuildings.length})
              </h3>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-amber-200/50 absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${Object.keys(BUILDINGS).length} places...`}
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#141d17] border border-amber-200/15 text-xs text-amber-50 placeholder:text-amber-100/40 focus:outline-none focus:border-amber-300/50"
              />
            </div>
            <div className="space-y-1.5 overflow-y-auto max-h-[50vh] pr-1">
              {filteredBuildings.map((b) => {
                const visited = discoveredBuildings.includes(b.id);
                return (
                  <button
                    key={b.id}
                    onClick={() => onFastTravel(b.id)}
                    className="w-full text-left px-3 py-2 rounded-lg bg-[#243329] hover:bg-[#2f4236] border border-amber-200/10 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-amber-100 truncate">
                        {b.name}
                      </span>
                      <MapPin
                        className={`w-3.5 h-3.5 shrink-0 ${
                          visited ? 'text-amber-400' : 'text-amber-100/35'
                        }`}
                      />
                    </div>
                    <div className="text-[11px] text-amber-100/65 truncate">{b.district}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
