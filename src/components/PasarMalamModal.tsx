import React from 'react';
import { Calendar, Clock, MapPin, ShoppingBag, Store, X } from 'lucide-react';
import { ITEMS } from '../data/items';
import {
  formatTimeRemainingToClose,
  getActivePasarMalam,
  getCycleDay,
  getNextPasarMalam,
  getPasarMalamForDay,
  PASAR_MALAM_WEEK_DAYS,
} from '../data/pasarMalam';
import { formatGameTime } from '../engine/worldHelpers';
import { PasarMalamEventDef } from '../types/game';

interface PasarMalamModalProps {
  day: number;
  minutes: number;
  onTravelToMarket: (event: PasarMalamEventDef) => void;
  onOpenMarketShop: (event: PasarMalamEventDef) => void;
  onWaitUntilEvening: () => void;
  onClose: () => void;
}

export const PasarMalamModal: React.FC<PasarMalamModalProps> = ({
  day,
  minutes,
  onTravelToMarket,
  onOpenMarketShop,
  onWaitUntilEvening,
  onClose,
}) => {
  const cycleDay = getCycleDay(day);
  const activeEvent = getActivePasarMalam(day, minutes);
  const todayEvent = getPasarMalamForDay(day);
  const nextInfo = getNextPasarMalam(day, minutes);
  const spotlightEvent = activeEvent || todayEvent || nextInfo.event;

  return (
    <div className="fixed inset-0 z-30 bg-black/60 flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-3xl bg-[#1c2820] border-2 border-amber-300/40 rounded-xl shadow-2xl overflow-hidden text-amber-50 flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-3.5 py-3 sm:px-5 sm:py-4 border-b border-amber-200/15">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base sm:text-lg text-amber-200 flex items-center gap-2 truncate">
              <Store className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 shrink-0" />
              <span className="truncate">Pasar Malam Rotating Schedule</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-amber-100/75 font-mono tabular-nums mt-0.5 truncate">
              Day {day} · {formatGameTime(minutes)} · Pop-up Hours: 5:00 PM – 12:00 AM
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Pasar Malam Schedule"
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg bg-[#27382d] hover:bg-[#324739] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 sm:p-5 overflow-y-auto space-y-5">
          {/* Active or Upcoming Featured Spotlight */}
          <div
            className={`rounded-xl border p-4 space-y-3 ${
              activeEvent
                ? 'bg-[#2a2117] border-amber-400/50'
                : 'bg-[#223026] border-amber-200/20'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
                  <span
                    className={`font-bold ${
                      activeEvent
                        ? 'text-amber-300'
                        : todayEvent
                        ? 'text-sky-300'
                        : 'text-amber-100/70'
                    }`}
                  >
                    {activeEvent
                      ? `OPEN NOW · ${formatTimeRemainingToClose(minutes)}`
                      : todayEvent
                      ? 'SCHEDULED TONIGHT · 5:00 PM'
                      : `REST DAY · NEXT MARKET IN ${nextInfo.daysUntil}D`}
                  </span>
                  <span className="text-amber-200/40" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-amber-100/75">{spotlightEvent.district}</span>
                </div>
                <h3 className="font-display font-bold text-base sm:text-lg text-amber-100 mt-1">
                  {spotlightEvent.name}
                </h3>
                <p className="text-xs text-amber-100/75 mt-1 leading-relaxed">
                  {spotlightEvent.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {activeEvent ? (
                  <>
                    <button
                      onClick={() => onTravelToMarket(activeEvent)}
                      className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#2b3d31] hover:bg-[#384f40] border border-amber-200/25 text-amber-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <MapPin className="w-3.5 h-3.5 text-amber-300" />
                      <span>Go to Market</span>
                    </button>
                    <button
                      onClick={() => onOpenMarketShop(activeEvent)}
                      className="min-h-[40px] px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#18221b] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Browse Stalls</span>
                    </button>
                  </>
                ) : todayEvent ? (
                  <>
                    <button
                      onClick={() => onTravelToMarket(todayEvent)}
                      className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#2b3d31] hover:bg-[#384f40] border border-amber-200/25 text-amber-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <MapPin className="w-3.5 h-3.5 text-amber-300" />
                      <span>Visit Site</span>
                    </button>
                    <button
                      onClick={onWaitUntilEvening}
                      className="min-h-[40px] px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#18221b] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Wait Until 5:30 PM</span>
                    </button>
                  </>
                ) : (
                  <div className="text-xs text-amber-200/80 bg-[#18231b] border border-amber-200/15 px-3 py-2 rounded-lg">
                    Sleep at Rumah Anda to advance to the next market day.
                  </div>
                )}
              </div>
            </div>

            {/* Limited-Time Specialties Preview */}
            <div className="pt-2 border-t border-amber-200/10">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300/85 mb-2">
                Featured Limited-Time Bazaar Items
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {spotlightEvent.specialtyItemIds.map((itemId) => {
                  const item = ITEMS[itemId];
                  if (!item) return null;
                  return (
                    <div
                      key={itemId}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#19231c] border border-amber-200/10"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3 h-3 rounded-sm shrink-0 border border-black/20"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-xs font-semibold text-amber-50 truncate">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-amber-300 shrink-0">
                        RM {item.price}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Weekly 7-Day Rotating Calendar */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300/90 flex items-center gap-1.5 mb-2.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>7-Day Greater Seremban Market Rotation</span>
            </h3>
            <div className="space-y-2">
              {PASAR_MALAM_WEEK_DAYS.map((slot) => {
                const isToday = slot.cycleDay === cycleDay;
                const isLive = Boolean(isToday && activeEvent);
                return (
                  <div
                    key={slot.cycleDay}
                    className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border ${
                      isLive
                        ? 'bg-[#2a2117] border-amber-400/50'
                        : isToday
                        ? 'bg-[#24362a] border-emerald-400/40'
                        : 'bg-[#19241d] border-amber-200/10'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono tabular-nums font-bold text-amber-300 whitespace-nowrap">
                          Day {slot.cycleDay} · {slot.label}
                        </span>
                        {isToday && (
                          <span className="text-emerald-300 font-semibold whitespace-nowrap">
                            {isLive ? '· Live Now' : '· Today'}
                          </span>
                        )}
                      </div>
                      {slot.event ? (
                        <div className="mt-0.5">
                          <span className="font-semibold text-sm text-amber-50">
                            {slot.event.name}
                          </span>
                          <span className="text-xs text-amber-100/65 ml-2">
                            {slot.event.district} ({slot.event.roadName})
                          </span>
                        </div>
                      ) : (
                        <div className="text-xs text-amber-100/55 mt-0.5">
                          No Pasar Malam scheduled · Permanent shops &amp; Taman Tasik open as usual
                        </div>
                      )}
                    </div>

                    {slot.event && (
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-mono tabular-nums text-amber-100/70 whitespace-nowrap">
                          5 PM – 12 AM
                        </span>
                        <button
                          onClick={() => onTravelToMarket(slot.event!)}
                          className="min-h-[34px] px-2.5 py-1 rounded bg-[#27382d] hover:bg-[#324739] text-amber-100 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Visit Site
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
