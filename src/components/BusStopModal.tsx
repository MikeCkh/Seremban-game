import React, { useMemo, useState } from 'react';
import { Bus, MapPin, Navigation, Search, X } from 'lucide-react';
import { BUS_STOPS } from '../data/busStops';
import { BusRouteGroup, BusStopDef } from '../types/game';

interface BusStopModalProps {
  currentStopId: string;
  rm: number;
  onTravelToStop: (stop: BusStopDef) => void;
  onClose: () => void;
}

const ROUTE_FILTERS: ('All' | BusRouteGroup)[] = [
  'All',
  'Downtown Loop',
  'Seremban 2 & Sendayan',
  'Rasah & Senawang',
  'Paroi & Sikamat',
  'Lukut & Springhill',
  'Nilai & Mantin',
];

const ROUTE_BADGE_COLORS: Record<BusRouteGroup, string> = {
  'Downtown Loop': 'bg-rose-500/20 text-rose-200 border-rose-400/35',
  'Seremban 2 & Sendayan': 'bg-sky-500/20 text-sky-200 border-sky-400/35',
  'Rasah & Senawang': 'bg-amber-500/20 text-amber-200 border-amber-400/35',
  'Paroi & Sikamat': 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
  'Lukut & Springhill': 'bg-cyan-500/20 text-cyan-200 border-cyan-400/35',
  'Nilai & Mantin': 'bg-violet-500/20 text-violet-200 border-violet-400/35',
};

export const BusStopModal: React.FC<BusStopModalProps> = ({
  currentStopId,
  rm,
  onTravelToStop,
  onClose,
}) => {
  const [routeFilter, setRouteFilter] = useState<'All' | BusRouteGroup>('All');
  const [query, setQuery] = useState('');

  const currentStop = useMemo(
    () => BUS_STOPS.find((s) => s.id === currentStopId) || BUS_STOPS[0],
    [currentStopId]
  );

  const fare = rm >= 1 ? 1 : 0;

  const filteredStops = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BUS_STOPS.filter((s) => {
      if (routeFilter !== 'All' && s.routeGroup !== routeFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.district.toLowerCase().includes(q) ||
        s.roadName.toLowerCase().includes(q) ||
        s.landmarks.toLowerCase().includes(q) ||
        s.routeCode.toLowerCase().includes(q)
      );
    });
  }, [query, routeFilter]);

  return (
    <div className="fixed inset-0 z-30 bg-black/60 flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-2xl bg-[#1c2820] border-2 border-amber-300/40 rounded-xl shadow-2xl overflow-hidden text-amber-50 flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-3 sm:px-5 sm:py-3.5 border-b border-amber-200/15 bg-[#162019]">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-rose-600/25 border border-rose-400/40 flex items-center justify-center shrink-0">
              <Bus className="w-4 h-4 sm:w-5 sm:h-5 text-rose-300" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base sm:text-lg text-amber-200 leading-tight truncate">
                myBAS Seremban · Public Bus
              </h2>
              <p className="text-[11px] sm:text-xs text-amber-100/75 mt-0.5 truncate">
                Fast-travel across Greater Seremban, Lukut &amp; Nilai
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Bus Stop Menu"
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg bg-[#27382d] hover:bg-[#324739] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current Stop Banner */}
        <div className="px-5 py-3 bg-[#151e18] border-b border-amber-200/10 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-amber-300/80 font-semibold">
              Boarding At
            </div>
            <div className="text-sm font-bold text-amber-100 flex items-center gap-2 mt-0.5">
              <span>{currentStop.name}</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200 border border-rose-400/30">
                {currentStop.routeCode}
              </span>
            </div>
            <div className="text-xs text-amber-100/65">{currentStop.roadName}</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-amber-100/70">Single Trip Fare</div>
            <div className="font-mono font-bold text-sm text-emerald-300">
              {fare > 0 ? `RM ${fare} · +10 min` : 'Free Pass · +10 min'}
            </div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="px-5 pt-3 pb-2 space-y-2.5 border-b border-amber-200/10">
          <div className="relative">
            <Search className="w-4 h-4 text-amber-200/50 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search district, road, mall, or stop..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#141d17] border border-amber-200/15 text-xs text-amber-50 placeholder:text-amber-100/40 focus:outline-none focus:border-amber-300/50"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ROUTE_FILTERS.map((group) => (
              <button
                key={group}
                onClick={() => setRouteFilter(group)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  routeFilter === group
                    ? 'bg-amber-400 text-[#18221b]'
                    : 'bg-[#243329] hover:bg-[#2f4236] text-amber-100/80'
                }`}
              >
                {group}
              </button>
            ))}
          </div>
        </div>

        {/* Destinations List */}
        <div className="p-4 space-y-2 overflow-y-auto flex-1">
          {filteredStops.length === 0 ? (
            <div className="text-center py-8 text-xs text-amber-100/60">
              No bus stops match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filteredStops.map((stop) => {
              const isHere = stop.id === currentStop.id;
              const distMeters = Math.round(
                Math.hypot(stop.x - currentStop.x, stop.y - currentStop.y) * 10
              );
              return (
                <div
                  key={stop.id}
                  className={`rounded-lg border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                    isHere
                      ? 'bg-[#26382d]/80 border-amber-300/45'
                      : 'bg-[#212f26] hover:bg-[#2a3c30] border-amber-200/12'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                          ROUTE_BADGE_COLORS[stop.routeGroup]
                        }`}
                      >
                        {stop.routeCode}
                      </span>
                      <span className="font-semibold text-sm text-amber-100 truncate">
                        {stop.name}
                      </span>
                      {isHere && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-300/35">
                          Current Stop
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-amber-200/75 mt-0.5 flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 shrink-0 text-amber-300/70" />
                      <span className="truncate">
                        {stop.roadName} · {stop.district}
                      </span>
                    </div>
                    <div className="text-[11px] text-amber-100/55 truncate mt-0.5">
                      Near: {stop.landmarks}
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-1">
                    {!isHere && (
                      <span className="text-[11px] font-mono tabular-nums text-amber-100/55">
                        {distMeters}m away
                      </span>
                    )}
                    <button
                      disabled={isHere}
                      onClick={() => onTravelToStop(stop)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        isHere
                          ? 'bg-[#19241d] text-amber-100/35 cursor-not-allowed'
                          : 'bg-amber-400 hover:bg-amber-300 text-[#18221b] cursor-pointer'
                      }`}
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>{isHere ? 'Here' : 'Board'}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
