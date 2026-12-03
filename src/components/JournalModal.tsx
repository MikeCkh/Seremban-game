import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Heart, Search, Stamp, X } from 'lucide-react';
import { BUILDINGS } from '../data/buildings';
import { ITEMS, QUESTS } from '../data/items';
import { getTimeOfDaySlot, TIME_OF_DAY_META } from '../data/npcSchedules';
import { NPCRuntime } from '../types/game';

interface JournalModalProps {
  npcs: NPCRuntime[];
  minutes: number;
  currentSceneId: string;
  stamps: string[];
  activeQuests: string[];
  completedQuests: string[];
  hearts: Record<string, number>;
  serenity: number;
  onClose: () => void;
}

export const JournalModal: React.FC<JournalModalProps> = ({
  npcs,
  minutes,
  currentSceneId,
  stamps,
  activeQuests,
  completedQuests,
  hearts,
  serenity,
  onClose,
}) => {
  const [tab, setTab] = useState<'stamps' | 'errands' | 'neighbours'>('stamps');
  const [search, setSearch] = useState('');
  const [onlyHere, setOnlyHere] = useState(false);

  const currentSlot = getTimeOfDaySlot(minutes);
  const slotMeta = TIME_OF_DAY_META[currentSlot];

  const filteredBuildings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = Object.values(BUILDINGS);
    if (!q) return list;
    return list.filter(
      (b) => b.name.toLowerCase().includes(q) || b.district.toLowerCase().includes(q)
    );
  }, [search]);

  const filteredNpcs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return npcs.filter((n) => {
      if (onlyHere && n.sceneId !== currentSceneId) return false;
      if (!q) return true;
      return (
        n.name.toLowerCase().includes(q) ||
        n.locationLabel.toLowerCase().includes(q) ||
        n.role.toLowerCase().includes(q) ||
        (n.currentActivity || '').toLowerCase().includes(q)
      );
    });
  }, [currentSceneId, npcs, onlyHere, search]);

  return (
    <div className="fixed inset-0 z-30 bg-black/55 flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-2xl bg-[#1c2820] border-2 border-amber-300/40 rounded-xl shadow-2xl overflow-hidden text-amber-50 flex flex-col max-h-[92dvh]">
        <div className="flex items-center justify-between gap-2 px-3.5 py-3 sm:px-5 sm:py-4 border-b border-amber-200/15">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base sm:text-lg text-amber-200 flex items-center gap-2 truncate">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-sky-300 shrink-0" />
              <span className="truncate">Seremban Travelogue &amp; Passport</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-amber-100/75 font-mono tabular-nums mt-0.5">
              Serenity Score: {serenity} · Stamps: {stamps.length}/{Object.keys(BUILDINGS).length}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Journal"
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg bg-[#27382d] hover:bg-[#324739] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Filter Tabs & Search */}
        <div className="px-3.5 sm:px-5 pt-2.5 sm:pt-3 flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/10 pb-2.5 sm:pb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {(['stamps', 'errands', 'neighbours'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`min-h-[36px] px-3 sm:px-3.5 py-1.5 rounded-md text-xs font-semibold capitalize cursor-pointer transition-colors whitespace-nowrap ${
                  tab === t
                    ? 'bg-amber-400 text-[#18221b]'
                    : 'bg-[#243329] text-amber-100/80 hover:text-amber-50'
                }`}
              >
                {t === 'stamps'
                  ? 'Landmark Stamps'
                  : t === 'errands'
                  ? 'Friendly Errands'
                  : 'Townsfolk'}
              </button>
            ))}
          </div>
          {tab !== 'errands' && (
            <div className="relative w-full sm:w-48">
              <Search className="w-3.5 h-3.5 text-amber-200/50 absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tab === 'stamps' ? 'Filter stamps...' : 'Filter townsfolk...'}
                className="w-full pl-8 pr-2.5 py-1.5 rounded-md bg-[#141d17] border border-amber-200/15 text-xs text-amber-50 placeholder:text-amber-100/40 focus:outline-none focus:border-amber-300/50"
              />
            </div>
          )}
        </div>

        <div className="p-3.5 sm:p-5 overflow-y-auto">
          {tab === 'stamps' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredBuildings.map((b) => {
                const collected = stamps.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`p-3.5 rounded-lg border ${
                      collected
                        ? 'bg-[#26382c] border-amber-300/40'
                        : 'bg-[#19231c] border-amber-200/10 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm text-amber-100">
                        {b.name}
                      </span>
                      <Stamp
                        className={`w-4 h-4 shrink-0 ${
                          collected ? 'text-amber-400' : 'text-amber-100/25'
                        }`}
                      />
                    </div>
                    <div className="text-[11px] text-amber-300/80 mt-0.5">{b.district}</div>
                    <p className="text-xs text-amber-100/75 mt-1.5 leading-relaxed">
                      {collected
                        ? b.stampDescription
                        : 'Step inside this landmark and interact with its stamp station.'}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'errands' && (
            <div className="space-y-3">
              {QUESTS.map((q) => {
                const done = completedQuests.includes(q.id);
                const active = activeQuests.includes(q.id);
                const giver = npcs.find((n) => n.id === q.giverId);
                return (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-lg bg-[#243329] border border-amber-200/12 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-amber-100">{q.title}</span>
                        {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </div>
                      <p className="text-xs text-amber-100/75 mt-1 leading-relaxed">
                        {done
                          ? `Completed for ${giver?.name}`
                          : active
                          ? q.description
                          : `Speak to ${giver?.name} at ${giver?.locationLabel} (${slotMeta.shortLabel}) to start.`}
                      </p>
                      <div className="text-[11px] font-mono tabular-nums text-amber-300 mt-1.5">
                        Reward: RM {q.rewardRM} · +{q.rewardSerenity} Serenity
                        {q.rewardItemId ? ` · ${ITEMS[q.rewardItemId]?.name}` : ''}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-300 whitespace-nowrap">
                      {done ? 'Done' : active ? 'In Progress' : 'Available'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'neighbours' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-100/75 pb-2 border-b border-amber-200/10">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>
                    {slotMeta.label} Routine ({slotMeta.range}) · Showing {filteredNpcs.length} townsfolk
                  </span>
                </div>
                <button
                  onClick={() => setOnlyHere((v) => !v)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                    onlyHere
                      ? 'bg-emerald-400 text-[#18221b]'
                      : 'bg-[#243329] text-amber-100/80 hover:text-amber-50'
                  }`}
                >
                  {onlyHere ? 'In Current Zone: ON' : 'Filter Current Zone'}
                </button>
              </div>
              {filteredNpcs.length === 0 ? (
                <p className="text-xs text-amber-100/65 py-4 text-center">
                  No townsfolk are in this spot right now — try toggling the zone filter or visiting at a different time of day.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredNpcs.map((n) => {
                    const h = hearts[n.id] || 0;
                    const nightLoc = n.timeOfDayLocations?.night?.locationLabel;
                    return (
                      <div
                        key={n.id}
                        className="p-3 rounded-lg bg-[#243329] border border-amber-200/12 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-amber-100 truncate">
                            {n.name}
                          </div>
                          <div className="text-xs text-amber-200/80 truncate">
                            {n.role} · {n.locationLabel}
                          </div>
                          <div className="text-[11px] text-amber-100/55 truncate mt-0.5">
                            {n.currentActivity ||
                              (nightLoc && n.currentTimeSlot !== 'night'
                                ? `Night: ${nightLoc}`
                                : 'Wandering locally')}
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Heart
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i <= Math.min(5, h)
                                  ? 'fill-rose-400 text-rose-400'
                                  : 'text-amber-100/20'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
