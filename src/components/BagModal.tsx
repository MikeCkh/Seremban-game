import React from 'react';
import { Backpack, Sparkles, X } from 'lucide-react';
import { ITEMS } from '../data/items';
import { OUTFIT_COLORS } from '../engine/worldHelpers';
import { InventorySlot } from '../types/game';

interface BagModalProps {
  inventory: InventorySlot[];
  rm: number;
  energy: number;
  maxEnergy: number;
  serenity: number;
  outfitIndex: number;
  onUseItem: (itemId: string) => void;
  onClose: () => void;
}

export const BagModal: React.FC<BagModalProps> = ({
  inventory,
  rm,
  energy,
  maxEnergy,
  serenity,
  outfitIndex,
  onUseItem,
  onClose,
}) => {
  const slots = inventory.filter((s) => s.qty > 0 && ITEMS[s.itemId]);
  const outfit = OUTFIT_COLORS[outfitIndex % OUTFIT_COLORS.length];

  return (
    <div className="fixed inset-0 z-30 bg-black/55 flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-xl bg-[#1c2820] border-2 border-amber-300/40 rounded-xl shadow-2xl overflow-hidden text-amber-50 flex flex-col max-h-[92dvh]">
        <div className="flex items-center justify-between gap-2 px-3.5 py-3 sm:px-5 sm:py-4 border-b border-amber-200/15">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base sm:text-lg text-amber-200 flex items-center gap-2 truncate">
              <Backpack className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-300 shrink-0" />
              <span className="truncate">Sling Bag &amp; Provisions</span>
            </h2>
            <div className="text-[11px] sm:text-xs text-amber-100/75 mt-0.5 font-mono tabular-nums truncate">
              RM {rm} · Energy {energy}/{maxEnergy} · Serenity {serenity} · {outfit.name}
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Bag"
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg bg-[#27382d] hover:bg-[#324739] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 sm:p-5 overflow-y-auto">
          {slots.length === 0 ? (
            <div className="py-10 text-center text-sm text-amber-100/70">
              Your bag is light and empty. Pick Bunga Raya or rambutan outdoors, fish by Taman Tasik,
              or visit Uncle Ah Chong’s Kopitiam!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {slots.map((slot) => {
                const item = ITEMS[slot.itemId];
                const edible = item.energyRestore > 0;
                return (
                  <div
                    key={slot.itemId}
                    className="flex flex-col justify-between gap-3 p-3.5 rounded-lg bg-[#243329] border border-amber-200/12"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-3.5 h-3.5 rounded-sm shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="font-semibold text-sm text-amber-50 truncate">
                            {item.name}
                          </span>
                        </div>
                        <span className="font-mono tabular-nums text-xs font-bold text-amber-300 shrink-0">
                          x{slot.qty}
                        </span>
                      </div>
                      <p className="text-xs text-amber-100/70 mt-1.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-amber-200/10">
                      <span className="text-[11px] font-mono tabular-nums text-amber-200/75">
                        Value: RM {item.sellPrice}
                      </span>
                      {edible ? (
                        <button
                          onClick={() => onUseItem(item.id)}
                          className="px-3 py-1.5 rounded bg-emerald-400 hover:bg-emerald-300 text-[#18221b] text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Sparkles className="w-3 h-3" />
                          Enjoy (+{item.energyRestore} Energy)
                        </button>
                      ) : (
                        <span className="text-[11px] text-amber-100/60">
                          {item.category === 'fish'
                            ? 'Sell at Pasar or Gift'
                            : 'Gift or Keepsake'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
