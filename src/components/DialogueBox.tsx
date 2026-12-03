import React, { useState } from 'react';
import { Gift, Heart, MessageCircle, ShoppingBag, Sparkles, X } from 'lucide-react';
import { ITEMS, QUESTS } from '../data/items';
import { TIME_OF_DAY_META } from '../data/npcSchedules';
import { InventorySlot, NPCRuntime } from '../types/game';

interface DialogueBoxProps {
  npc: NPCRuntime;
  text: string;
  hearts: number;
  inventory: InventorySlot[];
  activeQuests: string[];
  completedQuests: string[];
  onChatMore: () => void;
  onGiveGift: (itemId: string) => void;
  onOpenShop: (shopId: string) => void;
  onAcceptOrCompleteQuest: (questId: string) => void;
  onClose: () => void;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({
  npc,
  text,
  hearts,
  inventory,
  activeQuests,
  completedQuests,
  onChatMore,
  onGiveGift,
  onOpenShop,
  onAcceptOrCompleteQuest,
  onClose,
}) => {
  const [pickingGift, setPickingGift] = useState(false);

  const npcQuest = npc.questId ? QUESTS.find((q) => q.id === npc.questId) : undefined;
  const questCompleted = npcQuest ? completedQuests.includes(npcQuest.id) : false;
  const questActive = npcQuest ? activeQuests.includes(npcQuest.id) : false;
  const hasRequired =
    npcQuest &&
    (inventory.find((s) => s.itemId === npcQuest.requiredItemId)?.qty || 0) >=
      npcQuest.requiredQty;

  const giftableSlots = inventory.filter((s) => s.qty > 0 && ITEMS[s.itemId]);
  const slotLabel = TIME_OF_DAY_META[npc.currentTimeSlot]?.shortLabel || 'Day';

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-2.5 sm:p-4 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-2xl bg-[#1c2820] border-2 border-amber-300/40 rounded-xl shadow-2xl p-3.5 sm:p-5 text-amber-50 max-h-[85dvh] overflow-y-auto">
        {/* Header Row */}
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-amber-200/15">
          <div className="flex items-center gap-3 min-w-0">
            {/* Pixel-style Avatar Badge */}
            <div
              className="w-11 h-11 rounded-lg border border-amber-200/30 flex items-center justify-center shrink-0"
              style={{ backgroundColor: npc.appearance.shirt }}
            >
              <div
                className="w-6 h-6 rounded-sm border border-black/20"
                style={{ backgroundColor: npc.appearance.skin }}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-base sm:text-lg text-amber-200 truncate">
                  {npc.name}
                </h3>
                <span className="text-xs text-amber-100/70 whitespace-nowrap">
                  · {npc.role}
                </span>
              </div>
              <div className="flex items-center flex-wrap gap-1 mt-0.5 text-xs text-rose-300">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Heart
                    key={n}
                    className={`w-3.5 h-3.5 ${
                      n <= Math.min(5, hearts) ? 'fill-rose-400 text-rose-400' : 'text-amber-100/25'
                    }`}
                  />
                ))}
                <span className="ml-1.5 text-amber-100/75 text-[11px] truncate">
                  {slotLabel} · {npc.locationLabel}
                </span>
              </div>
              {npc.currentActivity && (
                <div className="text-[11px] text-amber-200/60 mt-0.5 truncate">
                  {npc.currentActivity}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close Dialogue"
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg bg-[#27382d] hover:bg-[#324739] flex items-center justify-center text-amber-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Speech Body */}
        {!pickingGift ? (
          <p className="mt-3.5 text-sm sm:text-base leading-relaxed text-amber-50 min-h-[3.2rem]">
            “{text}”
          </p>
        ) : (
          <div className="mt-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-amber-300">
                Select an item from your bag to gift {npc.name}:
              </span>
              <button
                onClick={() => setPickingGift(false)}
                className="text-xs text-amber-200/80 hover:text-amber-100 underline cursor-pointer"
              >
                Back
              </button>
            </div>
            {giftableSlots.length === 0 ? (
              <p className="text-xs text-amber-100/70 py-2">
                Your bag is empty! Pick Bunga Raya outside or buy Siew Pau / Kopi O.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto pr-1">
                {giftableSlots.map((slot) => {
                  const item = ITEMS[slot.itemId];
                  const isFav = npc.favoriteItems.includes(slot.itemId);
                  return (
                    <button
                      key={slot.itemId}
                      onClick={() => {
                        onGiveGift(slot.itemId);
                        setPickingGift(false);
                      }}
                      className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[#25352b] hover:bg-[#304437] border border-amber-200/15 text-left text-xs cursor-pointer transition-colors"
                    >
                      <span className="truncate font-medium">
                        {item.name} {isFav ? '★' : ''}
                      </span>
                      <span className="font-mono tabular-nums text-amber-300 shrink-0">
                        x{slot.qty}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Action Bar */}
        <div className="mt-4 pt-3 border-t border-amber-200/15 flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setPickingGift(false);
              onChatMore();
            }}
            className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#27382d] hover:bg-[#33483b] text-amber-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 text-amber-300" />
            Chat
          </button>

          <button
            onClick={() => setPickingGift((v) => !v)}
            className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#27382d] hover:bg-[#33483b] text-amber-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Gift className="w-3.5 h-3.5 text-rose-300" />
            Give Gift
          </button>

          {npc.shopId && (
            <button
              onClick={() => onOpenShop(npc.shopId!)}
              className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#18221b] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Browse Stall
            </button>
          )}

          {npcQuest && !questCompleted && (
            <button
              onClick={() => onAcceptOrCompleteQuest(npcQuest.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                questActive && hasRequired
                  ? 'bg-emerald-400 hover:bg-emerald-300 text-[#18221b]'
                  : 'bg-sky-400/20 hover:bg-sky-400/30 text-sky-200 border border-sky-300/30'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {questActive
                ? hasRequired
                  ? `Deliver ${ITEMS[npcQuest.requiredItemId]?.name}`
                  : `Errand: ${npcQuest.requiredQty}x ${ITEMS[npcQuest.requiredItemId]?.name}`
                : 'Ask About Errand'}
            </button>
          )}

          <button
            onClick={onClose}
            className="ml-auto px-3.5 py-2 rounded-lg text-amber-200/80 hover:text-amber-50 text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            Goodbye [Esc]
          </button>
        </div>
      </div>
    </div>
  );
};
