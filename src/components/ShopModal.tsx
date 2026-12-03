import React from 'react';
import { ShoppingBag, X } from 'lucide-react';
import { ITEMS, SHOPS } from '../data/items';
import { InventorySlot } from '../types/game';

interface ShopModalProps {
  shopId: string;
  rm: number;
  minutes?: number;
  inventory: InventorySlot[];
  onBuy: (itemId: string) => void;
  onSell: (itemId: string) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  shopId,
  rm,
  minutes,
  inventory,
  onBuy,
  onSell,
  onClose,
}) => {
  const shop = SHOPS[shopId];
  if (!shop) return null;

  const isPasarMalam = shopId.startsWith('pasar_malam_');
  const sellable = inventory.filter((s) => s.qty > 0 && ITEMS[s.itemId]);

  const remMins =
    isPasarMalam && typeof minutes === 'number'
      ? Math.max(0, Math.round(1440 - (((minutes % 1440) + 1440) % 1440)))
      : null;
  const remLabel =
    remMins !== null
      ? remMins >= 60
        ? `${Math.floor(remMins / 60)}h ${remMins % 60}m until closing`
        : `${remMins}m until closing`
      : null;

  return (
    <div className="fixed inset-0 z-30 bg-black/55 flex items-center justify-center p-2.5 sm:p-4">
      <div
        className={`w-full max-w-2xl bg-[#1c2820] border-2 rounded-xl shadow-2xl overflow-hidden text-amber-50 flex flex-col max-h-[92dvh] ${
          isPasarMalam ? 'border-amber-400/65' : 'border-amber-300/40'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-3.5 py-3 sm:px-5 sm:py-4 border-b border-amber-200/15">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base sm:text-lg text-amber-200 flex items-center gap-2 truncate">
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 shrink-0" />
              <span className="truncate">{shop.title}</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-amber-100/75 mt-0.5 truncate">
              {shop.subtitle}
              {remLabel ? ` · ${remLabel}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <span className="font-mono tabular-nums font-bold text-amber-300 text-xs sm:text-sm whitespace-nowrap">
              RM {rm}
            </span>
            <button
              onClick={onClose}
              aria-label="Close Shop"
              className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg bg-[#27382d] hover:bg-[#324739] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-3.5 sm:p-5 overflow-y-auto space-y-5 sm:space-y-6">
          {/* Buy Section */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300/90">
                {isPasarMalam ? 'Limited-Time Night Market Specials' : 'Fresh Goods Available'}
              </h3>
              {isPasarMalam && (
                <span className="text-[11px] text-amber-200/80 font-medium">
                  Pasar Malam Exclusive · Tonight Only
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {shop.itemIds.map((id) => {
                const item = ITEMS[id];
                const canAfford = rm >= item.price;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#243329] border border-amber-200/10"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-sm shrink-0 border border-black/20"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-semibold text-sm text-amber-50 truncate">
                          {item.name}
                        </span>
                      </div>
                      <p className="text-xs text-amber-100/70 mt-1 line-clamp-2">
                        {item.description}
                      </p>
                      {item.energyRestore > 0 && (
                        <div className="text-[11px] text-emerald-300 mt-1 font-mono tabular-nums">
                          +{item.energyRestore} Energy · +{item.serenityBonus} Serenity
                        </div>
                      )}
                    </div>
                    <button
                      disabled={!canAfford}
                      onClick={() => onBuy(id)}
                      className={`px-3 py-2 rounded-lg text-xs font-bold font-mono tabular-nums shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                        canAfford
                          ? 'bg-amber-400 hover:bg-amber-300 text-[#18221b]'
                          : 'bg-[#18221b] text-amber-100/35 cursor-not-allowed'
                      }`}
                    >
                      RM {item.price}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sell Section */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300/90 mb-3">
              Sell Fish or Foraged Goods from Your Bag
            </h3>
            {sellable.length === 0 ? (
              <p className="text-xs text-amber-100/60">
                Your bag is empty. Catch fish at Taman Tasik or gather tropical fruit around town!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {sellable.map((slot) => {
                  const item = ITEMS[slot.itemId];
                  return (
                    <div
                      key={slot.itemId}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-[#202d25] border border-amber-200/10"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-amber-50 truncate">
                          {item.name}{' '}
                          <span className="font-mono tabular-nums text-amber-300">
                            (x{slot.qty})
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => onSell(slot.itemId)}
                        className="px-2.5 py-1.5 rounded bg-emerald-400/20 hover:bg-emerald-400/35 text-emerald-200 border border-emerald-300/25 text-xs font-mono tabular-nums font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Sell +RM {item.sellPrice}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
