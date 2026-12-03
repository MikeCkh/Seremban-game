import React, { useEffect, useState } from 'react';
import {
  Backpack,
  BookOpen,
  Car,
  ChevronDown,
  ChevronUp,
  CloudDrizzle,
  CloudLightning,
  Compass,
  Eye,
  Map as MapIcon,
  MoreHorizontal,
  Pause,
  Radio,
  RotateCcw,
  RotateCw,
  Store,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getActivePasarMalam, getNextPasarMalam, getPasarMalamForDay } from '../data/pasarMalam';
import type { CameraPreset } from '../engine/threeWorldEngine';
import { formatGameTime } from '../engine/worldHelpers';
import { HUDState } from '../types/game';

interface GameHUDProps {
  hud: HUDState;
  cameraPreset: CameraPreset;
  onChangeCameraPreset: (preset: CameraPreset) => void;
  onRotateCamera: (deltaRad: number) => void;
  onResetCamera: () => void;
  onToggleMute: () => void;
  onToggleRadio: () => void;
  onToggleCar: () => void;
  onOpenMap: () => void;
  onOpenBag: () => void;
  onOpenJournal: () => void;
  onOpenPasarMalam: () => void;
  onPause: () => void;
  onToggleCruise: () => void;
  onCycleWeather: () => void;
  onInteract: () => void;
  onTouchDir: (dir: 'up' | 'down' | 'left' | 'right' | null) => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  cameraPreset,
  onChangeCameraPreset,
  onRotateCamera,
  onResetCamera,
  onToggleMute,
  onToggleRadio,
  onToggleCar,
  onOpenMap,
  onOpenBag,
  onOpenJournal,
  onOpenPasarMalam,
  onPause,
  onToggleCruise,
  onCycleWeather,
  onInteract,
  onTouchDir,
}) => {
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);

  // Auto-adjust 3D camera dock density when resizing between desktop website and phone
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 640) {
        setDockCollapsed(true);
      } else {
        setMobileToolsOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const energyPct = Math.max(0, Math.min(100, Math.round((hud.energy / hud.maxEnergy) * 100)));
  const activePm = getActivePasarMalam(hud.day, hud.minutes);
  const todayPm = getPasarMalamForDay(hud.day);
  const nextPm = getNextPasarMalam(hud.day, hud.minutes);
  const pmShortLabel = activePm
    ? `Pasar Malam Open · ${activePm.name.replace('Pasar Malam ', '')}`
    : todayPm
    ? `Pasar Malam 5 PM · ${todayPm.name.replace('Pasar Malam ', '')}`
    : `Next Bazaar · Day ${hud.day + nextPm.daysUntil}`;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-2 sm:p-4">
      {/* Top Perimeter Clusters */}
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        {/* Top-Left: Location & Clock */}
        <div className="pointer-events-auto bg-[#1b271f]/94 border border-amber-200/20 rounded-lg px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 shadow-md max-w-[48vw] sm:max-w-xs">
          <div className="flex items-center gap-1.5 sm:gap-2 text-amber-300 font-display font-bold text-xs sm:text-sm leading-tight truncate">
            <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">{hud.locationName}</span>
          </div>
          <div className="hidden sm:block text-[11px] text-amber-100/75 truncate mt-0.5">
            {hud.locationSubtitle}
          </div>
          <div className="mt-1 sm:mt-1.5 flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-mono tabular-nums text-amber-50">
            <span>D{hud.day}</span>
            <span className="text-amber-300/60" aria-hidden="true">·</span>
            <span>{formatGameTime(hud.minutes)}</span>
            <span className="text-amber-300/60" aria-hidden="true">·</span>
            <button
              onClick={onCycleWeather}
              title="Dynamic Weather (changes automatically) · Click to cycle Sunny / Drizzle / Stormy"
              className={`font-sans inline-flex items-center gap-1 px-1 py-0.5 rounded cursor-pointer transition-colors hover:bg-white/10 ${
                hud.weather === 'Sunny'
                  ? 'text-amber-300'
                  : hud.weather === 'Drizzle'
                  ? 'text-sky-300'
                  : 'text-indigo-300'
              }`}
            >
              {hud.weather === 'Sunny' && <Sun className="w-3.5 h-3.5 shrink-0" />}
              {hud.weather === 'Drizzle' && <CloudDrizzle className="w-3.5 h-3.5 shrink-0" />}
              {hud.weather === 'Stormy' && <CloudLightning className="w-3.5 h-3.5 shrink-0" />}
              <span className="hidden xs:inline sm:inline">{hud.weather}</span>
            </button>
          </div>
          <button
            onClick={onOpenPasarMalam}
            title="View Scheduled Pasar Malam Rotating Market"
            className={`mt-1 w-full text-left flex items-center gap-1.5 text-[11px] font-medium truncate cursor-pointer transition-colors hover:underline ${
              activePm
                ? 'text-amber-300 font-semibold'
                : todayPm
                ? 'text-sky-200/90'
                : 'text-amber-100/65'
            }`}
          >
            <Store className="w-3 h-3 shrink-0" />
            <span className="truncate">{pmShortLabel}</span>
          </button>
        </div>

        {/* Top-Right: Money, Energy, Stamps & Responsive Tools */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5 sm:gap-2 relative">
          <div className="bg-[#1b271f]/94 border border-amber-200/20 rounded-lg px-2.5 py-1.5 sm:px-3.5 sm:py-2 shadow-md flex items-center gap-2.5 sm:gap-4 text-[11px] sm:text-xs">
            <div className="font-mono tabular-nums font-bold text-amber-300 whitespace-nowrap">
              RM {hud.rm}
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
              <span className="hidden sm:inline text-amber-100/80">Energy</span>
              <div className="w-10 sm:w-16 h-2 bg-[#0f1712] rounded-sm overflow-hidden border border-amber-200/15">
                <div
                  className="h-full bg-emerald-400 transition-transform duration-150 origin-left"
                  style={{ transform: `scaleX(${energyPct / 100})` }}
                />
              </div>
              <span className="font-mono tabular-nums text-amber-50">{hud.energy}</span>
            </div>
            <div className="hidden md:flex items-center gap-1.5 font-mono tabular-nums text-amber-100 whitespace-nowrap">
              <span>Stamps</span>
              <span className="text-amber-300 font-bold">
                {hud.stampsCount}/{hud.totalStamps}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Desktop Music */}
            <button
              onClick={onToggleRadio}
              title={hud.radioOn && !hud.muted ? 'Pause Soft Music' : 'Play Soft Music'}
              className={`hidden sm:flex h-9 px-2.5 rounded-lg border text-xs font-semibold items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                hud.radioOn && !hud.muted
                  ? 'bg-amber-400/20 border-amber-300/50 text-amber-200 hover:bg-amber-400/30'
                  : 'bg-[#1b271f]/92 hover:bg-[#27382d] text-amber-100/80 border-amber-200/20'
              }`}
            >
              <Radio className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">
                {hud.radioOn && !hud.muted ? 'Music: On' : 'Music'}
              </span>
            </button>

            <button
              onClick={onToggleCar}
              title="Drive Seremban Myvi Car (C) · Press H for Horn"
              className={`h-10 sm:h-9 px-2.5 sm:px-3 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                hud.vehicleMode === 'car'
                  ? 'bg-sky-400 text-[#0f172a] border-sky-300'
                  : 'bg-[#1b271f]/92 hover:bg-[#27382d] text-amber-100 border-amber-200/20'
              }`}
            >
              <Car className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="hidden sm:inline">{hud.vehicleMode === 'car' ? 'Car: On' : 'Car'}</span>
            </button>

            {/* Desktop Kapcai/Walk */}
            <button
              onClick={onToggleCruise}
              title={
                hud.scooterUnlocked
                  ? 'Toggle Kapcai Cruise (Shift)'
                  : 'Toggle Brisk Walk (Shift) — Visit Mike & Man Motor for Kapcai!'
              }
              className={`hidden sm:inline-flex items-center h-9 px-3 rounded-lg border text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                hud.vehicleMode !== 'car' && hud.cruising
                  ? 'bg-amber-400 text-[#18221b] border-amber-300'
                  : 'bg-[#1b271f]/92 hover:bg-[#27382d] text-amber-100 border-amber-200/20'
              }`}
            >
              {hud.scooterUnlocked
                ? hud.vehicleMode !== 'car' && hud.cruising
                  ? 'Kapcai: On'
                  : 'Kapcai'
                : hud.vehicleMode !== 'car' && hud.cruising
                ? 'Jog: On'
                : 'Walk'}
            </button>

            <button
              onClick={onOpenMap}
              title="Seremban Map (M)"
              aria-label="Open Map"
              className="h-10 w-10 sm:w-auto sm:h-9 sm:px-3 rounded-lg bg-[#1b271f]/92 hover:bg-[#27382d] border border-amber-200/20 text-amber-50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <MapIcon className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Map</span>
            </button>

            <button
              onClick={onOpenBag}
              title="Bag (B)"
              aria-label="Open Bag"
              className="h-10 w-10 sm:w-auto sm:h-9 sm:px-3 rounded-lg bg-[#1b271f]/92 hover:bg-[#27382d] border border-amber-200/20 text-amber-50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <Backpack className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-300" />
              <span className="hidden sm:inline">Bag</span>
            </button>

            <button
              onClick={onOpenJournal}
              title="Passport & Errands (J)"
              aria-label="Open Journal"
              className="h-10 w-10 sm:w-auto sm:h-9 sm:px-3 rounded-lg bg-[#1b271f]/92 hover:bg-[#27382d] border border-amber-200/20 text-amber-50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-sky-300" />
              <span className="hidden sm:inline">Journal</span>
            </button>

            {/* Desktop Mute */}
            <button
              onClick={onToggleMute}
              title={hud.muted ? 'Unmute Audio' : 'Mute Audio'}
              aria-label={hud.muted ? 'Unmute Audio' : 'Mute Audio'}
              className="hidden sm:flex h-9 w-9 rounded-lg bg-[#1b271f]/92 hover:bg-[#27382d] border border-amber-200/20 text-amber-100 items-center justify-center cursor-pointer transition-colors"
            >
              {hud.muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Mobile Overflow Quick Menu */}
            <button
              onClick={() => setMobileToolsOpen((v) => !v)}
              title="More Options"
              aria-label="More Options"
              className="sm:hidden h-10 w-10 rounded-lg bg-[#1b271f]/92 hover:bg-[#27382d] border border-amber-200/20 text-amber-100 flex items-center justify-center cursor-pointer transition-colors"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            <button
              onClick={onPause}
              title="Pause (Esc)"
              aria-label="Pause Game"
              className="h-10 w-10 sm:h-9 sm:w-9 rounded-lg bg-[#1b271f]/92 hover:bg-[#27382d] border border-amber-200/20 text-amber-100 flex items-center justify-center cursor-pointer transition-colors"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Overflow Drawer */}
          {mobileToolsOpen && (
            <div className="sm:hidden absolute top-full right-0 mt-1.5 w-48 bg-[#1b271f]/98 border border-amber-200/25 rounded-xl shadow-2xl p-2 space-y-1.5 z-20">
              <button
                onClick={() => {
                  onToggleCruise();
                  setMobileToolsOpen(false);
                }}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#243329] text-left text-xs font-semibold text-amber-100 flex items-center justify-between cursor-pointer"
              >
                <span>{hud.scooterUnlocked ? 'Kapcai Cruise' : 'Brisk Jog'}</span>
                <span className="text-amber-300">
                  {hud.vehicleMode !== 'car' && hud.cruising ? 'ON' : 'OFF'}
                </span>
              </button>
              <button
                onClick={() => {
                  onToggleRadio();
                  setMobileToolsOpen(false);
                }}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#243329] text-left text-xs font-semibold text-amber-100 flex items-center justify-between cursor-pointer"
              >
                <span>Lo-Fi Music</span>
                <span className="text-amber-300">{hud.radioOn && !hud.muted ? 'ON' : 'OFF'}</span>
              </button>
              <button
                onClick={() => {
                  onToggleMute();
                  setMobileToolsOpen(false);
                }}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#243329] text-left text-xs font-semibold text-amber-100 flex items-center justify-between cursor-pointer"
              >
                <span>Sound FX</span>
                <span className={hud.muted ? 'text-rose-300' : 'text-emerald-300'}>
                  {hud.muted ? 'MUTED' : 'ON'}
                </span>
              </button>
              <div className="px-2 pt-1 text-[11px] font-mono tabular-nums text-amber-200/80 flex justify-between">
                <span>Stamps</span>
                <span>
                  {hud.stampsCount}/{hud.totalStamps}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Transient Subtle Notice Banner */}
      {hud.noticeText && (
        <div className="self-center bg-[#1b271f]/95 border border-amber-300/40 text-amber-100 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium shadow-md max-w-[90vw] sm:max-w-md text-center">
          {hud.noticeText}
        </div>
      )}

      {/* Bottom Row: Interaction Prompt + Collapsible 3D Camera Dock + Responsive Touch D-Pad */}
      <div className="flex items-end justify-between gap-2 sm:gap-3">
        <div className="hidden md:flex flex-col items-start gap-1">
          <div className="text-[11px] text-amber-100/80 bg-[#1b271f]/88 px-2.5 py-1 rounded border border-amber-200/15 whitespace-nowrap">
            {hud.sceneId === 'outdoor'
              ? 'WASD Move · Drag Orbit · Scroll Zoom · C Car · E Interact'
              : 'Walk onto the amber Exit Mat to step outside'}
          </div>
        </div>

        <div className="flex-1 flex flex-col items-start sm:items-center gap-2 min-w-0">
          {hud.interactPrompt && (
            <button
              onClick={onInteract}
              className="pointer-events-auto min-h-[44px] px-3.5 sm:px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#18221b] font-display font-bold text-xs sm:text-sm shadow-lg transition-transform active:scale-95 cursor-pointer max-w-[58vw] sm:max-w-xs truncate"
            >
              [E] {hud.interactPrompt}
            </button>
          )}

          {/* Collapsible 3D Camera Dock */}
          <div className="pointer-events-auto flex flex-col items-start sm:items-center">
            <button
              onClick={() => setDockCollapsed((v) => !v)}
              className="px-2.5 py-1 sm:py-0.5 rounded-t-md bg-[#1b271f]/92 border border-b-0 border-amber-200/20 text-[10px] font-semibold text-amber-200/85 hover:text-amber-100 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3 h-3 text-amber-300" />
              <span>3D Camera</span>
              {dockCollapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {!dockCollapsed && (
              <div className="bg-[#1b271f]/95 border border-amber-200/20 rounded-lg px-2 py-1.5 shadow-lg flex flex-wrap items-center gap-1.5 max-w-[56vw] sm:max-w-none">
                <div className="flex items-center gap-1 bg-[#111914] p-0.5 rounded-md">
                  {(
                    [
                      { id: 'iso', label: 'Iso 3D' },
                      { id: 'chase', label: 'Follow' },
                      { id: 'aerial', label: 'Aerial' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => onChangeCameraPreset(mode.id)}
                      className={`px-2 sm:px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                        cameraPreset === mode.id
                          ? 'bg-amber-400 text-[#18221b]'
                          : 'text-amber-100/75 hover:text-amber-50'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <div className="hidden sm:block w-px h-5 bg-amber-200/15" aria-hidden="true" />

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onRotateCamera(-Math.PI / 4)}
                    title="Orbit Left (Q)"
                    aria-label="Orbit Camera Left"
                    className="h-8 w-8 sm:h-7 sm:w-7 rounded bg-[#243329] hover:bg-[#2f4236] text-amber-100 flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onRotateCamera(Math.PI / 4)}
                    title="Orbit Right (R)"
                    aria-label="Orbit Camera Right"
                    className="h-8 w-8 sm:h-7 sm:w-7 rounded bg-[#243329] hover:bg-[#2f4236] text-amber-100 flex items-center justify-center cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={onResetCamera}
                    title="Reset Camera Angle"
                    className="h-8 sm:h-7 px-2 rounded bg-[#243329] hover:bg-[#2f4236] text-[11px] font-medium text-amber-200 cursor-pointer whitespace-nowrap"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Ergonomic Touch / Mouse D-Pad (44px+ touch targets on phones) */}
        <div className="pointer-events-auto grid grid-cols-3 gap-1 sm:opacity-85 hover:opacity-100 transition-opacity touch-none select-none shrink-0">
          <div />
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              onTouchDir('up');
            }}
            onPointerUp={() => onTouchDir(null)}
            onPointerCancel={() => onTouchDir(null)}
            onPointerLeave={() => onTouchDir(null)}
            aria-label="Move Up"
            className="w-11 h-11 sm:w-10 sm:h-10 rounded-lg bg-[#1b271f]/92 active:bg-amber-400 active:text-[#18221b] border border-amber-200/25 text-amber-100 font-bold text-sm flex items-center justify-center cursor-pointer touch-none"
          >
            ▲
          </button>
          <div />
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              onTouchDir('left');
            }}
            onPointerUp={() => onTouchDir(null)}
            onPointerCancel={() => onTouchDir(null)}
            onPointerLeave={() => onTouchDir(null)}
            aria-label="Move Left"
            className="w-11 h-11 sm:w-10 sm:h-10 rounded-lg bg-[#1b271f]/92 active:bg-amber-400 active:text-[#18221b] border border-amber-200/25 text-amber-100 font-bold text-sm flex items-center justify-center cursor-pointer touch-none"
          >
            ◀
          </button>
          <button
            onClick={onInteract}
            aria-label="Interact"
            className="w-11 h-11 sm:w-10 sm:h-10 rounded-lg bg-amber-400 active:bg-amber-300 text-[#18221b] font-display font-bold text-xs flex items-center justify-center cursor-pointer"
          >
            E
          </button>
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              onTouchDir('right');
            }}
            onPointerUp={() => onTouchDir(null)}
            onPointerCancel={() => onTouchDir(null)}
            onPointerLeave={() => onTouchDir(null)}
            aria-label="Move Right"
            className="w-11 h-11 sm:w-10 sm:h-10 rounded-lg bg-[#1b271f]/92 active:bg-amber-400 active:text-[#18221b] border border-amber-200/25 text-amber-100 font-bold text-sm flex items-center justify-center cursor-pointer touch-none"
          >
            ▶
          </button>
          <div />
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              onTouchDir('down');
            }}
            onPointerUp={() => onTouchDir(null)}
            onPointerCancel={() => onTouchDir(null)}
            onPointerLeave={() => onTouchDir(null)}
            aria-label="Move Down"
            className="w-11 h-11 sm:w-10 sm:h-10 rounded-lg bg-[#1b271f]/92 active:bg-amber-400 active:text-[#18221b] border border-amber-200/25 text-amber-100 font-bold text-sm flex items-center justify-center cursor-pointer touch-none"
          >
            ▼
          </button>
          <div />
        </div>
      </div>
    </div>
  );
};
