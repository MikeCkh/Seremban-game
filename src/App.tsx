import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { BagModal } from './components/BagModal';
import { BusStopModal } from './components/BusStopModal';
import { DialogueBox } from './components/DialogueBox';
import { GameHUD } from './components/GameHUD';
import { IndoorActivityModal, IndoorActivityOutcome } from './components/IndoorActivityModal';
import { JournalModal } from './components/JournalModal';
import { MapModal } from './components/MapModal';
import { PasarMalamModal } from './components/PasarMalamModal';
import { PauseModal } from './components/PauseModal';
import { ShopModal } from './components/ShopModal';
import { TitleScreen } from './components/TitleScreen';
import { BUILDINGS, TOTAL_STAMPS } from './data/buildings';
import { BUS_STOPS, getBusStopAt, getNearestBusStop } from './data/busStops';
import { ITEMS, QUESTS } from './data/items';
import { CORE_BX, CORE_BY, OX, OY } from './data/mapConstants';
import { CATS } from './data/npcs';
import {
  createNPCRuntimes,
  getTimeOfDaySlot,
  TIME_OF_DAY_META,
  updateNPCRuntimeSchedules,
} from './data/npcSchedules';
import {
  getActivePasarMalam,
  getPasarMalamForDay,
  isPasarMalamSolidAt,
  PASAR_MALAM_EVENTS,
  PASAR_MALAM_OPEN_MINUTES,
} from './data/pasarMalam';
import { FORAGE_NODES, generateSerembanMap, MAP_HEIGHT, MAP_WIDTH } from './data/serembanMap';
import { SEREMBAN_TRAFFIC_CARS } from './data/extraNpcs';
import { CameraPreset, ThreeWorldEngine } from './engine/threeWorldEngine';
import {
  getBuildingByDoor,
  getDayPeriod,
  getZoneForPos,
  isTileSolid,
  OUTFIT_COLORS,
} from './engine/worldHelpers';
import {
  BusStopDef,
  CatEntity,
  Direction,
  FishingState,
  FloatingToast,
  ForageNode,
  GameState,
  HUDState,
  IndoorActivityKind,
  InventorySlot,
  NPCRuntime,
  PasarMalamEventDef,
  SaveData,
  TileKind,
  TrafficCar,
  WeatherType,
} from './types/game';

const SAVE_KEY = 'seremban_tales_save_v1';

type ActiveModal =
  | 'none'
  | 'dialogue'
  | 'shop'
  | 'bag'
  | 'map'
  | 'journal'
  | 'bus'
  | 'activity'
  | 'pasar_malam';

interface DialogueRuntime {
  npcId: string;
  text: string;
  chatIndex: number;
}

function createDefaultSave(): SaveData {
  return {
    version: 3,
    day: 1,
    minutes: 480, // 8:00 AM
    weather: 'Sunny',
    rm: 50,
    energy: 100,
    maxEnergy: 100,
    serenity: 10,
    sceneId: 'outdoor',
    playerX: 189 + CORE_BX,
    playerY: 88 + CORE_BY,
    playerDir: 'down',
    outfitIndex: 0,
    inventory: [
      { itemId: 'siew_pau', qty: 1 },
      { itemId: 'kopi_o', qty: 1 },
    ],
    hearts: {},
    talkedToday: {},
    giftedToday: {},
    discoveredBuildings: ['home'],
    stamps: [],
    completedQuests: [],
    activeQuests: [],
    foragedDays: {},
    muted: false,
    scooterUnlocked: false,
    cruising: false,
    vehicleMode: 'walk',
  };
}

function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveData;
    const normalizeWeather = (w: unknown): WeatherType =>
      w === 'Drizzle' || w === 'Stormy' ? w : 'Sunny';
    if (parsed && parsed.version === 3) {
      parsed.weather = normalizeWeather(parsed.weather);
      return parsed;
    }
    if (parsed && parsed.version === 2) {
      if (parsed.sceneId === 'outdoor') {
        parsed.playerX += CORE_BX;
        parsed.playerY += CORE_BY;
      }
      parsed.weather = normalizeWeather(parsed.weather);
      parsed.version = 3;
      return parsed;
    }
    if (parsed && parsed.version === 1) {
      // Seamlessly migrate v1 (100x96) outdoor position into v3 (540x390) shifted coordinates
      if (parsed.sceneId === 'outdoor') {
        parsed.playerX += OX + CORE_BX;
        parsed.playerY += OY + CORE_BY;
      }
      parsed.weather = normalizeWeather(parsed.weather);
      parsed.version = 3;
      return parsed;
    }
  } catch {
    // ignore corrupted save
  }
  return null;
}

function persistSave(data: SaveData) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export default function App() {
  const outdoorMap = useMemo(() => generateSerembanMap(), []);
  const initialSave = useMemo(() => loadSave(), []);

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [activeShopId, setActiveShopId] = useState<string | null>(null);
  const [activeBusStopId, setActiveBusStopId] = useState<string | null>(null);
  const [activeActivity, setActiveActivity] = useState<{
    kind: IndoorActivityKind;
    buildingId: string;
  } | null>(null);
  const [dialogue, setDialogue] = useState<DialogueRuntime | null>(null);
  const [saveTick, setSaveTick] = useState(0); // trigger React modal refresh when inventory/save changes

  const [hud, setHud] = useState<HUDState>({
    day: initialSave?.day ?? 1,
    minutes: initialSave?.minutes ?? 480,
    weather: initialSave?.weather ?? 'Sunny',
    rm: initialSave?.rm ?? 50,
    energy: initialSave?.energy ?? 100,
    maxEnergy: initialSave?.maxEnergy ?? 100,
    serenity: initialSave?.serenity ?? 10,
    locationName: 'Lorong Tasik · Rumah Anda',
    locationSubtitle: 'Quiet Leafy Neighbourhood',
    sceneId: 'outdoor',
    stampsCount: initialSave?.stamps.length ?? 0,
    totalStamps: TOTAL_STAMPS,
    interactPrompt: null,
    fishingPhase: null,
    muted: initialSave?.muted ?? false,
    radioOn: false,
    noticeText: null,
    scooterUnlocked: initialSave?.scooterUnlocked ?? false,
    cruising: initialSave?.cruising ?? false,
    vehicleMode: initialSave?.vehicleMode ?? 'walk',
  });

  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');

  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ThreeWorldEngine | null>(null);
  const heldKeysRef = useRef<Set<string>>(new Set());
  const touchDirRef = useRef<Direction | null>(null);
  const gameStateRef = useRef<GameState>(gameState);
  const activeModalRef = useRef<ActiveModal>(activeModal);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    activeModalRef.current = activeModal;
  }, [activeModal]);

  // Mutable simulation state (never causes 60fps React re-renders)
  const simRef = useRef<{
    save: SaveData;
    npcs: NPCRuntime[];
    cats: CatEntity[];
    trafficCars: TrafficCar[];
    forageNodes: ForageNode[];
    toasts: FloatingToast[];
    nextToastId: number;
    playerAnimFrame: number;
    playerAnimTimer: number;
    stepSoundTimer: number;
    trainY: number;
    trainTimer: number;
    trainWhistled: boolean;
    doorCooldown: number;
    fishing: FishingState;
    radioOn: boolean;
    noticeText: string | null;
    noticeTimer: number;
    cameraX: number;
    cameraY: number;
    timeSec: number;
    weatherTimer: number;
    autosaveTimer: number;
  }>({
    save: initialSave || createDefaultSave(),
    npcs: createNPCRuntimes(outdoorMap, initialSave?.minutes ?? 480),
    cats: CATS.map((c) => ({ ...c })),
    trafficCars: SEREMBAN_TRAFFIC_CARS.map((c) => ({ ...c })),
    forageNodes: FORAGE_NODES.map((f) => ({ ...f })),
    toasts: [],
    nextToastId: 1,
    playerAnimFrame: 0,
    playerAnimTimer: 0,
    stepSoundTimer: 0,
    trainY: -12,
    trainTimer: 10,
    trainWhistled: false,
    doorCooldown: 0,
    fishing: {
      active: false,
      phase: 'casting',
      timer: 0,
      bobberX: 0,
      bobberY: 0,
      biteWindow: 0,
    },
    radioOn: false,
    noticeText: null,
    noticeTimer: 0,
    cameraX: 189 + CORE_BX,
    cameraY: 88 + CORE_BY,
    timeSec: 0,
    weatherTimer: 42 + Math.random() * 18,
    autosaveTimer: 0,
  });

  const addToast = useCallback((text: string, x: number, y: number, color = '#fef08a') => {
    const sim = simRef.current;
    sim.toasts.push({
      id: sim.nextToastId++,
      text,
      x,
      y,
      color,
      ttl: 1.8,
    });
  }, []);

  const showNotice = useCallback((text: string, duration = 4) => {
    const sim = simRef.current;
    sim.noticeText = text;
    sim.noticeTimer = duration;
  }, []);

  const advanceClock = useCallback((deltaMinutes: number) => {
    const sim = simRef.current;
    const s = sim.save;
    const raw = s.minutes + deltaMinutes;
    if (raw >= 1440) {
      s.day += Math.floor(raw / 1440);
      s.minutes = raw % 1440;
    } else {
      s.minutes = raw;
    }
    updateNPCRuntimeSchedules(sim.npcs, s.minutes);
  }, []);

  const addItem = useCallback((itemId: string, qty = 1) => {
    const inv = simRef.current.save.inventory;
    const existing = inv.find((s) => s.itemId === itemId);
    if (existing) {
      existing.qty += qty;
    } else {
      inv.push({ itemId, qty });
    }
    setSaveTick((t) => t + 1);
  }, []);

  const removeItem = useCallback((itemId: string, qty = 1): boolean => {
    const inv = simRef.current.save.inventory;
    const idx = inv.findIndex((s) => s.itemId === itemId);
    if (idx === -1 || inv[idx].qty < qty) return false;
    inv[idx].qty -= qty;
    if (inv[idx].qty <= 0) {
      inv.splice(idx, 1);
    }
    setSaveTick((t) => t + 1);
    return true;
  }, []);

  const getActiveMap = useCallback((): TileKind[][] => {
    const sceneId = simRef.current.save.sceneId;
    if (sceneId === 'outdoor') return outdoorMap;
    return BUILDINGS[sceneId]?.tiles || outdoorMap;
  }, [outdoorMap]);

  const canStandAt = useCallback(
    (nx: number, ny: number, sceneId: string): boolean => {
      const map = sceneId === 'outdoor' ? outdoorMap : BUILDINGS[sceneId]?.tiles || outdoorMap;
      const h = map.length;
      const w = map[0].length;
      const corners = [
        [nx + 0.22, ny + 0.3],
        [nx + 0.78, ny + 0.3],
        [nx + 0.22, ny + 0.88],
        [nx + 0.78, ny + 0.88],
      ];
      for (const [cx, cy] of corners) {
        const tx = Math.floor(cx);
        const ty = Math.floor(cy);
        if (tx < 0 || ty < 0 || tx >= w || ty >= h) return false;
        if (isTileSolid(map[ty][tx])) return false;
        if (
          sceneId === 'outdoor' &&
          (engineRef.current?.isLamppostSolidAt(tx, ty) ||
            isPasarMalamSolidAt(tx, ty, simRef.current.save.day, simRef.current.save.minutes))
        ) {
          return false;
        }
      }
      return true;
    },
    [outdoorMap]
  );

  // Determine contextual interaction target near player
  const findInteractionTarget = useCallback(() => {
    const sim = simRef.current;
    const { playerX, playerY, playerDir, sceneId, day, foragedDays } = sim.save;
    const cx = playerX + 0.5;
    const cy = playerY + 0.5;
    const dirVec: Record<Direction, [number, number]> = {
      up: [0, -1],
      down: [0, 1],
      left: [-1, 0],
      right: [1, 0],
    };
    const [dx, dy] = dirVec[playerDir];
    const frontX = Math.floor(cx + dx * 0.85);
    const frontY = Math.floor(cy + dy * 0.85);
    const curTX = Math.floor(cx);
    const curTY = Math.floor(cy);

    // 1. Fishing already active
    if (sim.fishing.active) {
      return {
        type: 'fish_reel' as const,
        label: sim.fishing.phase === 'bite' ? 'Reel In Fish!' : 'Cancel Fishing',
      };
    }

    // 2. Nearby NPC in same scene
    for (const npc of sim.npcs) {
      if (npc.sceneId !== sceneId) continue;
      const dist = Math.hypot(npc.currX + 0.5 - cx, npc.currY + 0.5 - cy);
      if (dist < 1.55) {
        return { type: 'npc' as const, npc, label: `Talk to ${npc.name}` };
      }
    }

    // 3. Nearby Cat outdoors
    if (sceneId === 'outdoor') {
      for (const cat of sim.cats) {
        const dist = Math.hypot(cat.currX + 0.5 - cx, cat.currY + 0.5 - cy);
        if (dist < 1.45) {
          return { type: 'cat' as const, cat, label: `Pet ${cat.name}` };
        }
      }
    }

    // 4. Indoor Building Props
    if (sceneId !== 'outdoor' && BUILDINGS[sceneId]) {
      const b = BUILDINGS[sceneId];
      for (const prop of b.props) {
        const dist = Math.hypot(prop.x + 0.5 - cx, prop.y + 0.5 - cy);
        if (dist < 1.45 || (prop.x === frontX && prop.y === frontY)) {
          return { type: 'prop' as const, prop, label: prop.label };
        }
      }
    }

    // 5. Outdoor Forage Nodes
    if (sceneId === 'outdoor') {
      for (const node of sim.forageNodes) {
        if ((foragedDays[node.id] || 0) >= day) continue;
        const dist = Math.hypot(node.x + 0.5 - cx, node.y + 0.5 - cy);
        if (dist < 1.35) {
          return { type: 'forage' as const, node, label: node.label };
        }
      }
    }

    // 6. Tile in front or underfoot (door, bench, jetty/water)
    const map = getActiveMap();
    const frontTile = map[frontY]?.[frontX];
    const curTile = map[curTY]?.[curTX];

    if (sceneId === 'outdoor' && frontTile === 'door') {
      const b = getBuildingByDoor(frontX, frontY);
      if (b) return { type: 'enter_door' as const, building: b, label: `Enter ${b.name}` };
    }

    if (sceneId === 'outdoor') {
      const activePm = getActivePasarMalam(day, sim.save.minutes);
      if (activePm) {
        const distPm = Math.hypot(activePm.centerX + 0.5 - cx, activePm.centerY + 0.5 - cy);
        const frontIsStall = activePm.stallTiles.some(([sx, sy]) => sx === frontX && sy === frontY);
        if (distPm < 3.6 || frontIsStall) {
          return {
            type: 'pasar_malam' as const,
            event: activePm,
            label: `Browse ${activePm.name}`,
          };
        }
      }
    }

    if (sceneId === 'outdoor') {
      const busStop =
        (frontTile === 'bus_stop' ? getBusStopAt(frontX, frontY) : null) ||
        getNearestBusStop(cx, cy, 1.85);
      if (busStop) {
        return {
          type: 'bus_stop' as const,
          busStop,
          label: `Bus Stop · ${busStop.name}`,
        };
      }
    }

    if (frontTile === 'bench') {
      return { type: 'bench' as const, label: 'Sit & Relax (+Energy)' };
    }

    if (sceneId === 'outdoor') {
      const lamp = engineRef.current?.getNearestLamppost(cx, cy, 1.75);
      if (lamp) {
        return {
          type: 'lamppost' as const,
          lampId: lamp.id,
          isOn: lamp.isOn,
          x: Math.floor(lamp.x),
          y: Math.floor(lamp.z),
          label: lamp.isOn ? 'Switch Streetlamp Off' : 'Switch Streetlamp On',
        };
      }
    }

    if (
      sceneId === 'outdoor' &&
      (curTile === 'jetty' || frontTile === 'water' || frontTile === 'water_lily')
    ) {
      const targetWaterX = frontTile === 'water' || frontTile === 'water_lily' ? frontX : curTX + dx;
      const targetWaterY = frontTile === 'water' || frontTile === 'water_lily' ? frontY : curTY + dy;
      if (
        map[targetWaterY]?.[targetWaterX] === 'water' ||
        map[targetWaterY]?.[targetWaterX] === 'water_lily'
      ) {
        return {
          type: 'fish_cast' as const,
          waterX: targetWaterX,
          waterY: targetWaterY,
          label: 'Cast Fishing Line',
        };
      }
    }

    return null;
  }, [getActiveMap]);

  const handleInteract = useCallback(() => {
    if (gameStateRef.current !== 'PLAYING' || activeModalRef.current !== 'none') return;
    const sim = simRef.current;
    const target = findInteractionTarget();
    if (!target) return;

    if (target.type === 'fish_reel') {
      if (sim.fishing.phase === 'bite') {
        const roll = Math.random();
        const fishId =
          roll < 0.45
            ? 'fish_tilapia'
            : roll < 0.72
            ? 'fish_patin'
            : roll < 0.91
            ? 'fish_koi'
            : 'fish_kelah';
        const fish = ITEMS[fishId];
        addItem(fishId, 1);
        sim.save.serenity += fish.serenityBonus;
        soundEngine.playChime();
        addToast(`Caught ${fish.name}!`, sim.save.playerX, sim.save.playerY, '#fde047');
        showNotice(`Reeled in a ${fish.name} from Taman Tasik Seremban!`);
        persistSave(sim.save);
      } else {
        showNotice('Reeled the line back in calmly.', 2.5);
      }
      sim.fishing.active = false;
      return;
    }

    if (target.type === 'fish_cast') {
      if (sim.save.energy < 4) {
        showNotice('Too tired to cast! Rest on a bench or sip Kopi O.', 3);
        return;
      }
      sim.save.energy = Math.max(0, sim.save.energy - 4);
      soundEngine.playSplash();
      sim.fishing = {
        active: true,
        phase: 'waiting',
        timer: 2.0 + Math.random() * 2.5,
        bobberX: target.waterX,
        bobberY: target.waterY,
        biteWindow: 0,
      };
      return;
    }

    if (target.type === 'enter_door') {
      const b = target.building;
      soundEngine.playDoor();
      sim.save.vehicleMode = 'walk';
      sim.save.sceneId = b.id;
      sim.save.playerX = b.spawnX;
      sim.save.playerY = b.spawnY;
      sim.save.playerDir = 'up';
      sim.doorCooldown = 0.6;
      if (!sim.save.discoveredBuildings.includes(b.id)) {
        sim.save.discoveredBuildings.push(b.id);
        sim.save.serenity += 5;
        addToast(`Discovered ${b.name}!`, b.spawnX, b.spawnY, '#6ee7b7');
      }
      persistSave(sim.save);
      return;
    }

    if (target.type === 'npc') {
      const npc = target.npc;
      soundEngine.playTalk();
      const period = getDayPeriod(sim.save.minutes);
      const greeting = npc.greetings[period];
      if ((sim.save.talkedToday[npc.id] || 0) < sim.save.day) {
        sim.save.talkedToday[npc.id] = sim.save.day;
        sim.save.hearts[npc.id] = Math.min(5, (sim.save.hearts[npc.id] || 0) + 1);
      }
      setDialogue({
        npcId: npc.id,
        text: greeting,
        chatIndex: 0,
      });
      setActiveModal('dialogue');
      return;
    }

    if (target.type === 'cat') {
      soundEngine.playMeow();
      sim.save.serenity += 3;
      addToast(`${target.cat.name} purrs ♥`, target.cat.currX, target.cat.currY, '#fda4af');
      showNotice(`You gently petted ${target.cat.name}. +3 Serenity!`, 3);
      return;
    }

    if (target.type === 'forage') {
      const node = target.node;
      sim.save.foragedDays[node.id] = sim.save.day;
      addItem(node.itemId, 1);
      soundEngine.playChime();
      const item = ITEMS[node.itemId];
      addToast(`+1 ${item.name}`, node.x, node.y, '#86efac');
      persistSave(sim.save);
      return;
    }

    if (target.type === 'pasar_malam') {
      soundEngine.playTalk();
      setActiveShopId(target.event.shopId);
      setActiveModal('shop');
      return;
    }

    if (target.type === 'bus_stop') {
      soundEngine.playTalk();
      setActiveBusStopId(target.busStop.id);
      setActiveModal('bus');
      return;
    }

    if (target.type === 'bench') {
      const gained = Math.min(sim.save.maxEnergy - sim.save.energy, 18);
      sim.save.energy += gained;
      sim.save.serenity += 2;
      advanceClock(20);
      soundEngine.playChime();
      addToast(
        gained > 0 ? `+${gained} Energy` : '+2 Serenity',
        sim.save.playerX,
        sim.save.playerY,
        '#6ee7b7'
      );
      showNotice('You rest under the tropical shade and watch Seremban drift by.', 3);
      return;
    }

    if (target.type === 'lamppost') {
      const nextOn = engineRef.current?.toggleLamppost(target.lampId);
      if (nextOn !== null && nextOn !== undefined) {
        soundEngine.playTalk();
        addToast(
          nextOn ? 'Streetlamp ON' : 'Streetlamp OFF',
          target.x,
          target.y,
          nextOn ? '#fde047' : '#cbd5e1'
        );
      }
      return;
    }

    if (target.type === 'prop') {
      const prop = target.prop;
      switch (prop.actionType) {
        case 'sleep': {
          const weathers: WeatherType[] = ['Sunny', 'Sunny', 'Drizzle', 'Stormy'];
          sim.save.day += 1;
          sim.save.minutes = 450; // 7:30 AM
          updateNPCRuntimeSchedules(sim.npcs, sim.save.minutes);
          sim.save.energy = sim.save.maxEnergy;
          sim.save.weather = weathers[Math.floor(Math.random() * weathers.length)];
          sim.weatherTimer = 42 + Math.random() * 20;
          soundEngine.playChime();
          addToast(`Good Morning · Day ${sim.save.day}`, sim.save.playerX, sim.save.playerY);
          showNotice(`Day ${sim.save.day} begins in Seremban (${sim.save.weather}). Saved offline!`, 4);
          persistSave(sim.save);
          setSaveTick((t) => t + 1);
          break;
        }
        case 'cook': {
          const cili = sim.save.inventory.find((s) => s.itemId === 'cili_api')?.qty || 0;
          const kunyit = sim.save.inventory.find((s) => s.itemId === 'kunyit')?.qty || 0;
          if (cili >= 1 && kunyit >= 1) {
            removeItem('cili_api', 1);
            removeItem('kunyit', 1);
            addItem('masak_lemak', 1);
            soundEngine.playChime();
            addToast('Cooked Masak Lemak Cili Api!', sim.save.playerX, sim.save.playerY, '#facc15');
            showNotice('Fragrant Negeri Sembilan Masak Lemak Cili Api added to your bag!', 4);
          } else {
            showNotice('Need 1 Cili Api + 1 Kunyit Hidup (find near home or Pasar Besar).', 4);
          }
          break;
        }
        case 'radio': {
          const playing = soundEngine.toggleAmbient();
          sim.radioOn = playing;
          showNotice(playing ? 'Playing cozy Seremban pentatonic lo-fi.' : 'Radio paused.', 2.5);
          break;
        }
        case 'mirror': {
          sim.save.outfitIndex = (sim.save.outfitIndex + 1) % OUTFIT_COLORS.length;
          const outfit = OUTFIT_COLORS[sim.save.outfitIndex];
          soundEngine.playTalk();
          addToast(outfit.name, sim.save.playerX, sim.save.playerY, '#fde68a');
          persistSave(sim.save);
          break;
        }
        case 'bookshelf': {
          showNotice(
            'Almanac: Jalan Dato’ Bandar Tunggal, Pasar Besar, Padang MPS, & Taman Tasik form the heart of Seremban.',
            5
          );
          break;
        }
        case 'sip_kopi': {
          if (sim.save.rm >= 3) {
            sim.save.rm -= 3;
            sim.save.energy = Math.min(sim.save.maxEnergy, sim.save.energy + 30);
            sim.save.serenity += 5;
            soundEngine.playCoin();
            addToast('-RM 3 · +30 Energy', sim.save.playerX, sim.save.playerY, '#fde047');
            showNotice('You enjoy a piping hot Kopi O at the marble table.', 3.5);
          } else {
            showNotice('A cup of Kopi O costs RM 3.', 3);
          }
          break;
        }
        case 'newspaper': {
          showNotice(
            'Seremban Gazette: "KTM Komuter running smoothly · Durian season blooming across Negeri Sembilan!"',
            4.5
          );
          break;
        }
        case 'incense': {
          sim.save.serenity += 6;
          soundEngine.playChime();
          addToast('+6 Serenity', sim.save.playerX, sim.save.playerY, '#fca5a5');
          showNotice('Sandalwood incense curls gently above Bukit Jung Pavilion.', 3.5);
          break;
        }
        case 'caklempong': {
          soundEngine.playGong(prop.payload === '1' ? 293.66 : 196.0);
          sim.save.serenity += 2;
          addToast('♪ Gong Resonance ♪', sim.save.playerX, sim.save.playerY, '#fde047');
          break;
        }
        case 'train_board': {
          soundEngine.playTrainWhistle();
          showNotice('KTM Board: ETS Express to KL Sentral · Komuter to Tampin & Gemas.', 4);
          break;
        }
        case 'boat_rental': {
          showNotice('Swan paddleboats glide across Taman Tasik Seremban daily from 8 AM – 6 PM.', 4);
          break;
        }
        case 'moto_service': {
          sim.save.scooterUnlocked = true;
          sim.save.cruising = !sim.save.cruising;
          soundEngine.playChime();
          addToast(
            sim.save.cruising ? 'Kapcai Cruise Ready!' : 'Walking Mode',
            sim.save.playerX,
            sim.save.playerY,
            '#fde047'
          );
          showNotice(
            sim.save.cruising
              ? 'Mike & Man tuned an express Kapcai for you! Press Shift anytime outdoors to cruise Greater Seremban!'
              : 'Switched back to leisurely stroll mode.',
            4.5
          );
          persistSave(sim.save);
          break;
        }
        case 'arcade_play': {
          if (sim.save.rm >= 2) {
            sim.save.rm -= 2;
            sim.save.serenity += 8;
            soundEngine.playChime();
            addToast('-RM 2 · +8 Serenity', sim.save.playerX, sim.save.playerY, '#38bdf8');
            showNotice('Played a fun retro pixel arcade round! High score spirit!', 3.5);
          } else {
            showNotice('Arcade cabinet costs RM 2 per play.', 3);
          }
          break;
        }
        case 'track_lap': {
          if (sim.save.energy >= 8) {
            sim.save.energy -= 8;
            sim.save.serenity += 10;
            advanceClock(15);
            soundEngine.playChime();
            addToast('+10 Serenity · Lap Complete!', sim.save.playerX, sim.save.playerY, '#fde047');
            showNotice('Completed a refreshing lap around Stadium Tuanku Abdul Rahman! Hobin Jang Hobin!', 4);
          } else {
            showNotice('Grab an Isotonic drink or Pisang Goreng before running laps!', 3);
          }
          break;
        }
        case 'toll_pass': {
          soundEngine.playTalk();
          showNotice('PLUS Exit 218 Feed: Highway clear from Seremban Toll to Seremban 2, Gateway & KL.', 4.5);
          break;
        }
        case 'clinic_rest': {
          sim.save.energy = sim.save.maxEnergy;
          sim.save.serenity += 4;
          soundEngine.playChime();
          addToast('Energy Full! +4 Serenity', sim.save.playerX, sim.save.playerY, '#6ee7b7');
          showNotice('Refreshing wellness checkup complete! You feel rested and ready to explore Seremban.', 4);
          persistSave(sim.save);
          break;
        }
        case 'library_read': {
          const facts = [
            'Archive: Seremban was originally known as Sungai Ujong before growing around tin & railway heritage.',
            'Archive: Negeri Sembilan’s Adat Perpatih architecture curves roofs upward like Minangkabau buffalo horns.',
            'Archive: Masjid Negeri Seremban features nine iconic pillars symbolising the nine historic Luak of Negeri Sembilan.',
            'Archive: Seremban Siew Pau, Beef Noodles, and Masak Lemak Cili Api are town favourites across generations.',
          ];
          const idx = Math.floor(sim.save.minutes / 30) % facts.length;
          sim.save.serenity += 5;
          advanceClock(10);
          soundEngine.playChime();
          addToast('+5 Serenity', sim.save.playerX, sim.save.playerY, '#93c5fd');
          showNotice(facts[idx], 5);
          break;
        }
        case 'bus_board': {
          soundEngine.playTalk();
          setActiveBusStopId('bus_terminal_one');
          setActiveModal('bus');
          showNotice(
            'Terminal One Express Departures: KL TBS · Port Dickson · Select any Seremban Bus Stop to board.',
            4.5
          );
          break;
        }
        case 'activity_badminton':
        case 'activity_gallery':
        case 'activity_museum':
        case 'activity_car_repair': {
          const kindMap: Record<
            'activity_badminton' | 'activity_gallery' | 'activity_museum' | 'activity_car_repair',
            IndoorActivityKind
          > = {
            activity_badminton: 'badminton',
            activity_gallery: 'gallery',
            activity_museum: 'museum',
            activity_car_repair: 'car_repair',
          };
          soundEngine.playTalk();
          setActiveActivity({
            kind: kindMap[prop.actionType],
            buildingId: sim.save.sceneId,
          });
          setActiveModal('activity');
          break;
        }
        case 'stamp': {
          const bId = prop.payload || sim.save.sceneId;
          if (!sim.save.stamps.includes(bId)) {
            sim.save.stamps.push(bId);
            sim.save.serenity += 12;
            soundEngine.playChime();
            addToast('Landmark Stamp Collected!', sim.save.playerX, sim.save.playerY, '#fde047');
            showNotice(
              `Collected ${BUILDINGS[bId]?.name} stamp (${sim.save.stamps.length}/${TOTAL_STAMPS})!`,
              4
            );
            persistSave(sim.save);
          } else {
            showNotice('You already stamped this landmark in your Journal!', 3);
          }
          break;
        }
      }
    }
  }, [addItem, addToast, findInteractionTarget, removeItem, showNotice]);

  // Start / Continue handlers
  const startNewLife = useCallback(() => {
    const fresh = createDefaultSave();
    simRef.current.save = fresh;
    updateNPCRuntimeSchedules(simRef.current.npcs, fresh.minutes);
    simRef.current.fishing.active = false;
    soundEngine.setMuted(fresh.muted);
    if (!fresh.muted) {
      soundEngine.startAmbient();
      simRef.current.radioOn = true;
    } else {
      simRef.current.radioOn = false;
    }
    persistSave(fresh);
    setActiveModal('none');
    setGameState('PLAYING');
    setHud((h) => ({ ...h, muted: fresh.muted, radioOn: simRef.current.radioOn }));
    soundEngine.playChime();
    showNotice('Welcome to Bandar Seremban! Walk around, enter landmarks, and chat with neighbours.', 5);
    setSaveTick((t) => t + 1);
  }, [showNotice]);

  const continueLife = useCallback(() => {
    const loaded = loadSave() || createDefaultSave();
    simRef.current.save = loaded;
    updateNPCRuntimeSchedules(simRef.current.npcs, loaded.minutes);
    soundEngine.setMuted(loaded.muted);
    if (!loaded.muted) {
      soundEngine.startAmbient();
      simRef.current.radioOn = true;
    } else {
      simRef.current.radioOn = false;
    }
    setActiveModal('none');
    setGameState('PLAYING');
    setHud((h) => ({ ...h, muted: loaded.muted, radioOn: simRef.current.radioOn }));
    soundEngine.playChime();
    setSaveTick((t) => t + 1);
  }, []);

  // Keyboard Listeners (held vs justPressed + window blur cleanup)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      heldKeysRef.current.add(k);

      if (e.repeat) return;

      if (gameStateRef.current === 'TITLE_MENU') {
        if (k === 'enter' || k === ' ') {
          if (loadSave()) continueLife();
          else startNewLife();
        }
        return;
      }

      if (k === 'escape') {
        if (activeModalRef.current !== 'none') {
          setActiveModal('none');
          setActiveShopId(null);
          setActiveBusStopId(null);
          setActiveActivity(null);
          setDialogue(null);
        } else {
          setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
        }
        return;
      }

      if (gameStateRef.current !== 'PLAYING') return;

      if (activeModalRef.current !== 'none') {
        if (k === 'm' && activeModalRef.current === 'map') setActiveModal('none');
        if (k === 'b' && activeModalRef.current === 'bag') setActiveModal('none');
        if (k === 'j' && activeModalRef.current === 'journal') setActiveModal('none');
        return;
      }

      if (k === 'e' || k === ' ') {
        handleInteract();
      } else if (k === 'c') {
        const sim = simRef.current;
        if (sim.save.sceneId !== 'outdoor') {
          showNotice('Step outside first before driving your Seremban Myvi!', 2.5);
        } else {
          const nextMode = sim.save.vehicleMode === 'car' ? 'walk' : 'car';
          sim.save.vehicleMode = nextMode;
          if (nextMode === 'car') {
            soundEngine.playHorn();
            showNotice('Driving Seremban Myvi! Use WASD to cruise · H for Horn · C to park.', 3.2);
          } else {
            soundEngine.playTalk();
            showNotice('Parked your Myvi. Strolling on foot.', 2.2);
          }
          persistSave(sim.save);
        }
      } else if (k === 'h') {
        if (simRef.current.save.sceneId === 'outdoor' && simRef.current.save.vehicleMode === 'car') {
          soundEngine.playHorn();
          addToast('Beep-beep!', simRef.current.save.playerX, simRef.current.save.playerY, '#fde047');
        }
      } else if (k === 'shift') {
        const sim = simRef.current;
        sim.save.vehicleMode = 'walk';
        sim.save.cruising = !sim.save.cruising;
        soundEngine.playTalk();
        showNotice(
          sim.save.cruising
            ? sim.save.scooterUnlocked
              ? 'Kapcai Cruise: ON (faster travel across Seremban!)'
              : 'Brisk Jog: ON'
            : 'Leisurely Stroll: ON',
          2.2
        );
      } else if (k === 'm') {
        setActiveModal('map');
      } else if (k === 'b') {
        setActiveModal('bag');
      } else if (k === 'j') {
        setActiveModal('journal');
      } else if (k === 'q') {
        engineRef.current?.rotateCameraYaw(-Math.PI / 4);
      } else if (k === 'r') {
        engineRef.current?.rotateCameraYaw(Math.PI / 4);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeysRef.current.delete(e.key.toLowerCase());
    };

    const onBlur = () => {
      heldKeysRef.current.clear();
      touchDirRef.current = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [continueLife, handleInteract, startNewLife]);

  // Isolated 3D WebGL Engine & Simulation Loop
  useEffect(() => {
    const mountEl = mountRef.current;
    const labelEl = labelCanvasRef.current;
    if (!mountEl || !labelEl) return;

    let lastHudSync = 0;
    let isMoving = false;

    const stepSimulation = (dt: number) => {
      const sim = simRef.current;
      sim.timeSec += dt;
      isMoving = false;

      // Update passing KTM train
      sim.trainTimer -= dt;
      if (sim.trainTimer <= 0) {
        if (!sim.trainWhistled && sim.save.sceneId === 'outdoor' && gameStateRef.current === 'PLAYING') {
          soundEngine.playTrainWhistle();
          sim.trainWhistled = true;
        }
        sim.trainY += dt * 7.5;
        if (sim.trainY > MAP_HEIGHT + 16) {
          sim.trainY = -14;
          sim.trainTimer = 22;
          sim.trainWhistled = false;
        }
      }

      // Update ambient traffic cars across Greater Seremban roads
      for (const car of sim.trafficCars) {
        const sign = car.dir === 'right' || car.dir === 'down' ? 1 : -1;
        car.pos += sign * car.speed * dt;
        if (sign > 0 && car.pos > car.max) car.pos = car.min;
        if (sign < 0 && car.pos < car.min) car.pos = car.max;
      }

      if (gameStateRef.current === 'PLAYING' && activeModalRef.current === 'none') {
        // Advance gentle tropical clock (1 in-game minute per 1.2s) and track midnight / Pasar Malam events
        const prevDay = sim.save.day;
        const prevMins = sim.save.minutes;
        const rawNext = prevMins + dt * 0.85;
        if (rawNext >= 1440) {
          const prevPm = getPasarMalamForDay(prevDay);
          sim.save.day += Math.floor(rawNext / 1440);
          sim.save.minutes = rawNext % 1440;
          const nextPm = getPasarMalamForDay(sim.save.day);
          if (prevPm) {
            showNotice(`${prevPm.name} stalls have packed up for the night.`, 3.5);
          } else if (nextPm) {
            showNotice(`Day ${sim.save.day}: ${nextPm.name} opens tonight at 5:00 PM!`, 4);
          }
        } else {
          sim.save.minutes = rawNext;
          const todayPm = getPasarMalamForDay(prevDay);
          if (todayPm && prevMins < PASAR_MALAM_OPEN_MINUTES && rawNext >= PASAR_MALAM_OPEN_MINUTES) {
            soundEngine.playChime();
            showNotice(
              `${todayPm.name} is now OPEN at ${todayPm.district} until Midnight!`,
              5
            );
          }
        }
        if (updateNPCRuntimeSchedules(sim.npcs, sim.save.minutes)) {
          const nextSlot = getTimeOfDaySlot(sim.save.minutes);
          if (nextSlot === 'night') {
            showNotice(
              `${TIME_OF_DAY_META[nextSlot].label} settles in — Seremban townsfolk head home for the night.`,
              4
            );
          } else if (nextSlot === 'evening') {
            showNotice(
              'Golden hour arrives — townsfolk stroll out to parks, cafés & lakeside paths.',
              3.5
            );
          } else if (nextSlot === 'morning') {
            showNotice(
              'Morning in Seremban — shops reopen and townsfolk head out for the day!',
              3.5
            );
          }
        }
        sim.doorCooldown = Math.max(0, sim.doorCooldown - dt);
        if (sim.noticeTimer > 0) {
          sim.noticeTimer -= dt;
          if (sim.noticeTimer <= 0) sim.noticeText = null;
        }

        // Dynamic tropical weather progression (Sunny -> Drizzle -> Stormy)
        sim.weatherTimer -= dt;
        if (sim.weatherTimer <= 0) {
          sim.weatherTimer = 40 + Math.random() * 24;
          const prev = sim.save.weather;
          const roll = Math.random();
          let next: WeatherType = prev;
          if (prev === 'Sunny') {
            next = roll < 0.72 ? 'Drizzle' : 'Stormy';
          } else if (prev === 'Drizzle') {
            next = roll < 0.48 ? 'Stormy' : 'Sunny';
          } else {
            next = roll < 0.68 ? 'Drizzle' : 'Sunny';
          }
          if (next !== prev) {
            sim.save.weather = next;
            if (sim.save.sceneId === 'outdoor') {
              if (next === 'Drizzle') {
                showNotice('A cool tropical drizzle begins over Seremban.', 3.5);
              } else if (next === 'Stormy') {
                soundEngine.playThunder();
                showNotice('Monsoon clouds gather — a tropical storm rolls in!', 4);
              } else {
                showNotice('The clouds part and warm sunshine returns.', 3.5);
              }
            }
            persistSave(sim.save);
          }
        }

        // Fishing timer
        if (sim.fishing.active) {
          if (sim.fishing.phase === 'waiting') {
            sim.fishing.timer -= dt;
            if (sim.fishing.timer <= 0) {
              sim.fishing.phase = 'bite';
              sim.fishing.biteWindow = 2.4;
              soundEngine.playSplash();
            }
          } else if (sim.fishing.phase === 'bite') {
            sim.fishing.biteWindow -= dt;
            if (sim.fishing.biteWindow <= 0) {
              sim.fishing.active = false;
              showNotice('The fish slipped away gently into the lake.', 3);
            }
          }
        } else {
          // Player Movement (camera-yaw aligned for intuitive 3D steering)
          let inX = 0;
          let inY = 0;
          const held = heldKeysRef.current;
          const tDir = touchDirRef.current;
          if (held.has('w') || held.has('arrowup') || tDir === 'up') inY -= 1;
          if (held.has('s') || held.has('arrowdown') || tDir === 'down') inY += 1;
          if (held.has('a') || held.has('arrowleft') || tDir === 'left') inX -= 1;
          if (held.has('d') || held.has('arrowright') || tDir === 'right') inX += 1;

          if (inX !== 0 || inY !== 0) {
            isMoving = true;
            const len = Math.hypot(inX, inY);
            inX /= len;
            inY /= len;

            const camYaw = engineRef.current?.getCameraYaw() || 0;
            const cosY = Math.cos(camYaw);
            const sinY = Math.sin(camYaw);
            const vx = inX * cosY + inY * sinY;
            const vy = -inX * sinY + inY * cosY;

            if (Math.abs(vx) > Math.abs(vy)) {
              sim.save.playerDir = vx < 0 ? 'left' : 'right';
            } else {
              sim.save.playerDir = vy < 0 ? 'up' : 'down';
            }

            const isCar = sim.save.sceneId === 'outdoor' && sim.save.vehicleMode === 'car';
            const baseSpeed = isCar
              ? 18.5
              : sim.save.sceneId === 'outdoor' && sim.save.cruising
              ? sim.save.scooterUnlocked
                ? 14.0
                : 9.5
              : 5.5;
            const speed = baseSpeed * dt;
            const nx = sim.save.playerX + vx * speed;
            const ny = sim.save.playerY + vy * speed;
            if (canStandAt(nx, sim.save.playerY, sim.save.sceneId)) {
              sim.save.playerX = nx;
            }
            if (canStandAt(sim.save.playerX, ny, sim.save.sceneId)) {
              sim.save.playerY = ny;
            }

            sim.playerAnimTimer += dt;
            if (sim.playerAnimTimer > 0.14) {
              sim.playerAnimTimer = 0;
              sim.playerAnimFrame = (sim.playerAnimFrame + 1) % 4;
            }
            if (!isCar) {
              sim.stepSoundTimer -= dt;
              if (sim.stepSoundTimer <= 0) {
                sim.stepSoundTimer = 0.28;
                soundEngine.playStep(sim.save.sceneId === 'outdoor' ? 'road' : 'wood');
              }
            }
          } else {
            sim.playerAnimFrame = 0;
          }

          // Automatic door entry / exit mat check
          if (sim.doorCooldown <= 0) {
            const map = getActiveMap();
            const footX = Math.floor(sim.save.playerX + 0.5);
            const footY = Math.floor(sim.save.playerY + 0.65);
            const tileUnder = map[footY]?.[footX];

            if (sim.save.sceneId === 'outdoor' && tileUnder === 'door') {
              const b = getBuildingByDoor(footX, footY);
              if (b) {
                soundEngine.playDoor();
                sim.save.vehicleMode = 'walk';
                sim.save.sceneId = b.id;
                sim.save.playerX = b.spawnX;
                sim.save.playerY = b.spawnY;
                sim.save.playerDir = 'up';
                sim.doorCooldown = 0.65;
                if (!sim.save.discoveredBuildings.includes(b.id)) {
                  sim.save.discoveredBuildings.push(b.id);
                  sim.save.serenity += 5;
                  addToast(`Discovered ${b.name}!`, b.spawnX, b.spawnY, '#6ee7b7');
                }
                persistSave(sim.save);
              }
            } else if (sim.save.sceneId !== 'outdoor' && tileUnder === 'exit_mat') {
              const b = BUILDINGS[sim.save.sceneId];
              if (b) {
                soundEngine.playDoor();
                sim.save.sceneId = 'outdoor';
                sim.save.playerX = b.outdoorDoorX;
                sim.save.playerY = b.outdoorDoorY + 1;
                sim.save.playerDir = 'down';
                sim.doorCooldown = 0.65;
                persistSave(sim.save);
              }
            }
          }
        }

        // NPC gentle wandering
        const curMap = getActiveMap();
        for (const npc of sim.npcs) {
          if (npc.sceneId !== sim.save.sceneId) continue;
          npc.moveTimer -= dt;
          if (npc.moveTimer <= 0 && npc.wanderRadius > 0) {
            npc.moveTimer = 2.5 + Math.random() * 3.5;
            const rx = npc.x + Math.floor(Math.random() * (npc.wanderRadius * 2 + 1)) - npc.wanderRadius;
            const ry = npc.y + Math.floor(Math.random() * (npc.wanderRadius * 2 + 1)) - npc.wanderRadius;
            const tile = curMap[ry]?.[rx];
            if (tile && !isTileSolid(tile) && tile !== 'water' && tile !== 'door' && tile !== 'exit_mat') {
              npc.targetX = rx;
              npc.targetY = ry;
            }
          }
          const dx = npc.targetX - npc.currX;
          const dy = npc.targetY - npc.currY;
          const d = Math.hypot(dx, dy);
          if (d > 0.05) {
            const step = Math.min(d, dt * 1.4);
            npc.currX += (dx / d) * step;
            npc.currY += (dy / d) * step;
            npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
            npc.animTimer += dt;
            if (npc.animTimer > 0.2) {
              npc.animTimer = 0;
              npc.animFrame = (npc.animFrame + 1) % 4;
            }
          } else {
            npc.animFrame = 0;
          }
        }

        // Town cats wandering
        if (sim.save.sceneId === 'outdoor') {
          for (const cat of sim.cats) {
            cat.moveTimer -= dt;
            if (cat.moveTimer <= 0) {
              cat.moveTimer = 2.0 + Math.random() * 3;
              const rx = cat.x + Math.floor(Math.random() * 5) - 2;
              const ry = cat.y + Math.floor(Math.random() * 5) - 2;
              const tile = outdoorMap[ry]?.[rx];
              if (tile && !isTileSolid(tile) && tile !== 'water') {
                cat.currX = rx;
                cat.currY = ry;
              }
            }
          }
        }

        // Floating toasts decay
        sim.toasts = sim.toasts
          .map((t) => ({ ...t, ttl: t.ttl - dt }))
          .filter((t) => t.ttl > 0);

        // Periodic autosave
        sim.autosaveTimer += dt;
        if (sim.autosaveTimer > 12) {
          sim.autosaveTimer = 0;
          persistSave(sim.save);
        }
      }

      // Throttle HUD React updates (~6 times/sec)
      const now = performance.now();
      if (now - lastHudSync > 160 && gameStateRef.current === 'PLAYING') {
        lastHudSync = now;
        const s = sim.save;
        const zone =
          s.sceneId === 'outdoor'
            ? getZoneForPos(s.playerX, s.playerY)
            : {
                name: BUILDINGS[s.sceneId]?.name || 'Indoors',
                subtitle: BUILDINGS[s.sceneId]?.subtitle || 'Seremban',
              };
        const target = activeModalRef.current === 'none' ? findInteractionTarget() : null;
        setHud({
          day: s.day,
          minutes: Math.floor(s.minutes),
          weather: s.weather,
          rm: s.rm,
          energy: s.energy,
          maxEnergy: s.maxEnergy,
          serenity: s.serenity,
          locationName: zone.name,
          locationSubtitle: zone.subtitle,
          sceneId: s.sceneId,
          stampsCount: s.stamps.length,
          totalStamps: TOTAL_STAMPS,
          interactPrompt: target ? target.label : null,
          fishingPhase: sim.fishing.active ? sim.fishing.phase : null,
          muted: s.muted,
          radioOn: sim.radioOn,
          noticeText: sim.noticeText,
          scooterUnlocked: Boolean(s.scooterUnlocked),
          cruising: Boolean(s.cruising),
          vehicleMode: s.vehicleMode || 'walk',
        });
      }
    };

    const engine = new ThreeWorldEngine(mountEl, labelEl, outdoorMap, {
      onStepSimulation: stepSimulation,
      onLightningStrike: () => {
        if (simRef.current.save.sceneId === 'outdoor') {
          soundEngine.playThunder();
        }
      },
      onClickLamppost: (_lampId, isOn, tx, ty) => {
        soundEngine.playTalk();
        addToast(
          isOn ? 'Streetlamp ON' : 'Streetlamp OFF',
          tx,
          ty,
          isOn ? '#fde047' : '#cbd5e1'
        );
      },
      onClickBusStop: (busStopId) => {
        const sim = simRef.current;
        const stop = BUS_STOPS.find((s) => s.id === busStopId);
        if (!stop) return;
        const dist = Math.hypot(
          stop.x + 0.5 - (sim.save.playerX + 0.5),
          stop.y + 0.5 - (sim.save.playerY + 0.5)
        );
        if (dist <= 6) {
          soundEngine.playTalk();
          setActiveBusStopId(stop.id);
          setActiveModal('bus');
        } else {
          showNotice(`Walk closer to ${stop.name} Bus Stop (${stop.routeCode}) to board!`, 3);
        }
      },
      onClickPasarMalam: (eventId) => {
        const sim = simRef.current;
        const evt = PASAR_MALAM_EVENTS.find((e) => e.id === eventId);
        if (!evt) return;
        const dist = Math.hypot(
          evt.centerX + 0.5 - (sim.save.playerX + 0.5),
          evt.centerY + 0.5 - (sim.save.playerY + 0.5)
        );
        if (dist <= 9) {
          soundEngine.playTalk();
          setActiveShopId(evt.shopId);
          setActiveModal('shop');
        } else {
          showNotice(`Walk closer to ${evt.name} stalls to browse limited-time items!`, 3);
        }
      },
      getSimSnapshot: () => {
        const sim = simRef.current;
        return {
          gameState: gameStateRef.current,
          save: sim.save,
          npcs: sim.npcs,
          cats: sim.cats,
          trafficCars: sim.trafficCars,
          forageNodes: sim.forageNodes,
          toasts: sim.toasts,
          fishing: sim.fishing,
          trainY: sim.trainY,
          timeSec: sim.timeSec,
          isMoving,
          playerAnimFrame: sim.playerAnimFrame,
        };
      },
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [addToast, canStandAt, findInteractionTarget, getActiveMap, outdoorMap, showNotice]);

  // Modal Callbacks
  const handleToggleMute = useCallback(() => {
    const sim = simRef.current;
    sim.save.muted = !sim.save.muted;
    soundEngine.setMuted(sim.save.muted);
    if (!sim.save.muted) {
      soundEngine.startAmbient();
    }
    sim.radioOn = soundEngine.isMusicPlaying();
    persistSave(sim.save);
    setHud((h) => ({ ...h, muted: sim.save.muted, radioOn: sim.radioOn }));
  }, []);

  const handleToggleRadio = useCallback(() => {
    const sim = simRef.current;
    if (sim.save.muted) {
      sim.save.muted = false;
      soundEngine.setMuted(false);
      persistSave(sim.save);
    }
    const playing = soundEngine.toggleAmbient();
    sim.radioOn = playing;
    setHud((h) => ({ ...h, muted: sim.save.muted, radioOn: playing }));
  }, []);

  const handleCycleWeather = useCallback(() => {
    const sim = simRef.current;
    const order: WeatherType[] = ['Sunny', 'Drizzle', 'Stormy'];
    const idx = order.indexOf(sim.save.weather);
    const next = order[(idx + 1) % order.length];
    sim.save.weather = next;
    sim.weatherTimer = 42 + Math.random() * 20;
    if (next === 'Stormy') {
      soundEngine.playThunder();
      showNotice('Weather shifted to Stormy — monsoon downpour & distant thunder!', 3.2);
    } else if (next === 'Drizzle') {
      soundEngine.playTalk();
      showNotice('Weather shifted to Drizzle — light tropical rain.', 3);
    } else {
      soundEngine.playChime();
      showNotice('Weather shifted to Sunny — bright Seremban skies!', 3);
    }
    persistSave(sim.save);
    setHud((h) => ({ ...h, weather: next }));
  }, [showNotice]);

  const handleChatMore = useCallback(() => {
    if (!dialogue) return;
    const npc = simRef.current.npcs.find((n) => n.id === dialogue.npcId);
    if (!npc) return;
    soundEngine.playTalk();
    const nextIdx = (dialogue.chatIndex + 1) % npc.chatLines.length;
    setDialogue({
      npcId: npc.id,
      text: npc.chatLines[nextIdx],
      chatIndex: nextIdx,
    });
  }, [dialogue]);

  const handleGiveGift = useCallback(
    (itemId: string) => {
      if (!dialogue) return;
      const npc = simRef.current.npcs.find((n) => n.id === dialogue.npcId);
      const item = ITEMS[itemId];
      if (!npc || !item) return;
      if (!removeItem(itemId, 1)) return;

      const sim = simRef.current;
      const isFav = npc.favoriteItems.includes(itemId);
      const heartGain = isFav ? 2 : 1;
      sim.save.hearts[npc.id] = Math.min(5, (sim.save.hearts[npc.id] || 0) + heartGain);
      sim.save.serenity += isFav ? 8 : 4;
      soundEngine.playChime();
      persistSave(sim.save);
      setDialogue({
        ...dialogue,
        text: isFav
          ? `Wah, ${item.name}?! That’s my absolute favourite! Terima kasih banyak!`
          : `Oh, ${item.name}! How thoughtful of you. Thank you!`,
      });
    },
    [dialogue, removeItem]
  );

  const handleQuestAction = useCallback(
    (questId: string) => {
      if (!dialogue) return;
      const q = QUESTS.find((x) => x.id === questId);
      if (!q) return;
      const sim = simRef.current;

      if (!sim.save.activeQuests.includes(questId)) {
        sim.save.activeQuests.push(questId);
        soundEngine.playTalk();
        persistSave(sim.save);
        setSaveTick((t) => t + 1);
        setDialogue({ ...dialogue, text: q.description });
        return;
      }

      if (removeItem(q.requiredItemId, q.requiredQty)) {
        sim.save.activeQuests = sim.save.activeQuests.filter((id) => id !== questId);
        sim.save.completedQuests.push(questId);
        sim.save.rm += q.rewardRM;
        sim.save.serenity += q.rewardSerenity;
        sim.save.hearts[q.giverId] = Math.min(5, (sim.save.hearts[q.giverId] || 0) + 2);
        if (q.rewardItemId) {
          addItem(q.rewardItemId, 1);
        }
        if (q.id === 'quest_mike_kopi') {
          sim.save.scooterUnlocked = true;
        }
        soundEngine.playChime();
        persistSave(sim.save);
        setSaveTick((t) => t + 1);
        setDialogue({ ...dialogue, text: q.completionLine });
        showNotice(`Errand complete! Earned RM ${q.rewardRM} & +${q.rewardSerenity} Serenity.`, 4.5);
      } else {
        setDialogue({ ...dialogue, text: q.description });
      }
    },
    [addItem, dialogue, removeItem, showNotice]
  );

  const handleBuy = useCallback(
    (itemId: string) => {
      const item = ITEMS[itemId];
      const sim = simRef.current;
      if (!item || sim.save.rm < item.price) return;
      sim.save.rm -= item.price;
      addItem(itemId, 1);
      soundEngine.playCoin();
      persistSave(sim.save);
      setSaveTick((t) => t + 1);
    },
    [addItem]
  );

  const handleSell = useCallback(
    (itemId: string) => {
      const item = ITEMS[itemId];
      const sim = simRef.current;
      if (!item || !removeItem(itemId, 1)) return;
      sim.save.rm += item.sellPrice;
      soundEngine.playCoin();
      persistSave(sim.save);
      setSaveTick((t) => t + 1);
    },
    [removeItem]
  );

  const handleUseBagItem = useCallback(
    (itemId: string) => {
      const item = ITEMS[itemId];
      if (!item || item.energyRestore <= 0) return;
      if (!removeItem(itemId, 1)) return;
      const sim = simRef.current;
      sim.save.energy = Math.min(sim.save.maxEnergy, sim.save.energy + item.energyRestore);
      sim.save.serenity += item.serenityBonus;
      soundEngine.playChime();
      persistSave(sim.save);
      showNotice(`Enjoyed ${item.name}! +${item.energyRestore} Energy.`, 3);
      setSaveTick((t) => t + 1);
    },
    [removeItem, showNotice]
  );

  const handleFastTravel = useCallback(
    (buildingId: string) => {
      const b = BUILDINGS[buildingId];
      if (!b) return;
      const sim = simRef.current;
      sim.save.sceneId = 'outdoor';
      sim.save.playerX = b.outdoorDoorX;
      sim.save.playerY = b.outdoorDoorY + 1;
      sim.save.playerDir = 'up';
      sim.fishing.active = false;
      soundEngine.playDoor();
      setActiveModal('none');
      showNotice(`Arrived outside ${b.name} (${b.district}).`, 3);
      persistSave(sim.save);
    },
    [showNotice]
  );

  const handleBusTravel = useCallback(
    (destStop: BusStopDef) => {
      const sim = simRef.current;
      const fare = sim.save.rm >= 1 ? 1 : 0;
      if (fare > 0) sim.save.rm -= fare;
      sim.save.sceneId = 'outdoor';
      sim.save.vehicleMode = 'walk';
      sim.save.cruising = false;
      sim.save.playerX = destStop.spawnX;
      sim.save.playerY = destStop.spawnY;
      sim.save.playerDir = destStop.facing;
      advanceClock(10);
      sim.save.serenity += 1;
      sim.fishing.active = false;
      soundEngine.playHorn();
      setActiveBusStopId(null);
      setActiveModal('none');
      addToast(
        `myBAS ${destStop.routeCode} · ${destStop.name}`,
        destStop.spawnX,
        destStop.spawnY,
        '#38bdf8'
      );
      showNotice(
        `Arrived at ${destStop.name} (${destStop.district})${fare > 0 ? ' · RM 1 fare' : ' · Free Pass'}.`,
        3.5
      );
      persistSave(sim.save);
      setSaveTick((t) => t + 1);
    },
    [addToast, showNotice]
  );

  const handleCompleteActivity = useCallback(
    (outcome: IndoorActivityOutcome) => {
      const sim = simRef.current;
      sim.save.rm = Math.max(0, sim.save.rm + outcome.rmDelta);
      sim.save.serenity += outcome.serenityDelta;
      sim.save.energy = Math.max(0, Math.min(sim.save.maxEnergy, sim.save.energy + outcome.energyDelta));
      advanceClock(25);
      if (outcome.unlockKapcai) {
        sim.save.scooterUnlocked = true;
      }
      soundEngine.playChime();
      addToast(
        outcome.rmDelta > 0
          ? `+RM ${outcome.rmDelta} · +${outcome.serenityDelta} Serenity`
          : `+${outcome.serenityDelta} Serenity`,
        sim.save.playerX,
        sim.save.playerY,
        '#fde047'
      );
      showNotice(outcome.summary, 4.5);
      persistSave(sim.save);
      setActiveActivity(null);
      setActiveModal('none');
      setSaveTick((t) => t + 1);
    },
    [addToast, showNotice]
  );

  const handleTravelPasarMalam = useCallback(
    (evt: PasarMalamEventDef) => {
      const sim = simRef.current;
      sim.save.sceneId = 'outdoor';
      sim.save.vehicleMode = 'walk';
      sim.save.cruising = false;
      sim.save.playerX = evt.spawnX;
      sim.save.playerY = evt.spawnY;
      sim.save.playerDir = 'up';
      sim.fishing.active = false;
      soundEngine.playDoor();
      setActiveModal('none');
      const isLive = Boolean(getActivePasarMalam(sim.save.day, sim.save.minutes));
      showNotice(
        isLive && getPasarMalamForDay(sim.save.day)?.id === evt.id
          ? `Arrived at ${evt.name}! Walk up or click the stalls to shop limited-time items.`
          : `Arrived at ${evt.name} site (${evt.dayLabel}, opens 5:00 PM – 12:00 AM).`,
        4
      );
      persistSave(sim.save);
      setSaveTick((t) => t + 1);
    },
    [showNotice]
  );

  const handleWaitUntilPasarMalam = useCallback(() => {
    const sim = simRef.current;
    const todayPm = getPasarMalamForDay(sim.save.day);
    if (!todayPm) return;
    if (sim.save.minutes < PASAR_MALAM_OPEN_MINUTES + 30) {
      sim.save.minutes = PASAR_MALAM_OPEN_MINUTES + 30; // 5:30 PM dusk
    }
    updateNPCRuntimeSchedules(sim.npcs, sim.save.minutes);
    soundEngine.playChime();
    persistSave(sim.save);
    setSaveTick((t) => t + 1);
    showNotice(
      `Evening falls — ${todayPm.name} stalls are now open at ${todayPm.district}!`,
      4.5
    );
  }, [showNotice]);

  const simSave = simRef.current.save;
  const activeNPC = dialogue
    ? simRef.current.npcs.find((n) => n.id === dialogue.npcId) || null
    : null;
  const activeActivityBuilding = activeActivity ? BUILDINGS[activeActivity.buildingId] : null;

  // Reference saveTick so React modals always render fresh inventory/quest state
  void saveTick;

  return (
    <main className="relative w-full h-dvh overflow-hidden bg-[#162019] touch-none select-none">
      {/* Isolated Full-Viewport 3D WebGL Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full touch-none" />
      {/* Crisp Projected World Labels & Toasts Overlay */}
      <canvas ref={labelCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {gameState === 'TITLE_MENU' && (
        <TitleScreen
          hasSave={Boolean(initialSave)}
          saveDay={initialSave?.day}
          saveRM={initialSave?.rm}
          onStartNew={startNewLife}
          onContinue={continueLife}
        />
      )}

      {gameState === 'PLAYING' && (
        <GameHUD
          hud={hud}
          cameraPreset={cameraPreset}
          onChangeCameraPreset={(preset) => {
            setCameraPreset(preset);
            engineRef.current?.setCameraPreset(preset);
          }}
          onRotateCamera={(deltaRad) => {
            engineRef.current?.rotateCameraYaw(deltaRad);
          }}
          onResetCamera={() => {
            engineRef.current?.resetCameraAngle();
          }}
          onToggleMute={handleToggleMute}
          onToggleRadio={handleToggleRadio}
          onToggleCar={() => {
            const sim = simRef.current;
            if (sim.save.sceneId !== 'outdoor') {
              showNotice('Step outside first before driving your Seremban Myvi!', 2.5);
              return;
            }
            const nextMode = sim.save.vehicleMode === 'car' ? 'walk' : 'car';
            sim.save.vehicleMode = nextMode;
            if (nextMode === 'car') {
              soundEngine.playHorn();
              showNotice('Driving Seremban Myvi! Press H for Horn or C to park.', 3);
            } else {
              soundEngine.playTalk();
              showNotice('Parked your Myvi. Strolling on foot.', 2.2);
            }
            persistSave(sim.save);
            setHud((h) => ({ ...h, vehicleMode: nextMode }));
          }}
          onOpenMap={() => setActiveModal('map')}
          onOpenBag={() => setActiveModal('bag')}
          onOpenJournal={() => setActiveModal('journal')}
          onOpenPasarMalam={() => setActiveModal('pasar_malam')}
          onPause={() => setGameState('PAUSED')}
          onToggleCruise={() => {
            const sim = simRef.current;
            sim.save.vehicleMode = 'walk';
            sim.save.cruising = !sim.save.cruising;
            soundEngine.playTalk();
            persistSave(sim.save);
            setHud((h) => ({ ...h, vehicleMode: 'walk', cruising: Boolean(sim.save.cruising) }));
          }}
          onCycleWeather={handleCycleWeather}
          onInteract={handleInteract}
          onTouchDir={(dir) => {
            touchDirRef.current = dir;
          }}
        />
      )}

      {gameState === 'PLAYING' && activeModal === 'dialogue' && activeNPC && dialogue && (
        <DialogueBox
          npc={activeNPC}
          text={dialogue.text}
          hearts={simSave.hearts[activeNPC.id] || 0}
          inventory={simSave.inventory}
          activeQuests={simSave.activeQuests}
          completedQuests={simSave.completedQuests}
          onChatMore={handleChatMore}
          onGiveGift={handleGiveGift}
          onOpenShop={(shopId) => {
            setActiveShopId(shopId);
            setActiveModal('shop');
          }}
          onAcceptOrCompleteQuest={handleQuestAction}
          onClose={() => {
            setDialogue(null);
            setActiveModal('none');
          }}
        />
      )}

      {gameState === 'PLAYING' && activeModal === 'shop' && activeShopId && (
        <ShopModal
          shopId={activeShopId}
          rm={simSave.rm}
          minutes={simSave.minutes}
          inventory={simSave.inventory}
          onBuy={handleBuy}
          onSell={handleSell}
          onClose={() => {
            setActiveShopId(null);
            setActiveModal('none');
          }}
        />
      )}

      {gameState === 'PLAYING' && activeModal === 'bag' && (
        <BagModal
          inventory={simSave.inventory}
          rm={simSave.rm}
          energy={simSave.energy}
          maxEnergy={simSave.maxEnergy}
          serenity={simSave.serenity}
          outfitIndex={simSave.outfitIndex}
          onUseItem={handleUseBagItem}
          onClose={() => setActiveModal('none')}
        />
      )}

      {gameState === 'PLAYING' && activeModal === 'map' && (
        <MapModal
          mapTiles={outdoorMap}
          playerX={simSave.playerX}
          playerY={simSave.playerY}
          day={simSave.day}
          minutes={simSave.minutes}
          sceneId={simSave.sceneId}
          discoveredBuildings={simSave.discoveredBuildings}
          onFastTravel={handleFastTravel}
          onTravelPasarMalam={handleTravelPasarMalam}
          onOpenPasarMalamSchedule={() => setActiveModal('pasar_malam')}
          onClose={() => setActiveModal('none')}
        />
      )}

      {gameState === 'PLAYING' && activeModal === 'pasar_malam' && (
        <PasarMalamModal
          day={simSave.day}
          minutes={simSave.minutes}
          onTravelToMarket={handleTravelPasarMalam}
          onOpenMarketShop={(evt) => {
            setActiveShopId(evt.shopId);
            setActiveModal('shop');
          }}
          onWaitUntilEvening={handleWaitUntilPasarMalam}
          onClose={() => setActiveModal('none')}
        />
      )}

      {gameState === 'PLAYING' && activeModal === 'journal' && (
        <JournalModal
          npcs={simRef.current.npcs}
          minutes={simSave.minutes}
          currentSceneId={simSave.sceneId}
          stamps={simSave.stamps}
          activeQuests={simSave.activeQuests}
          completedQuests={simSave.completedQuests}
          hearts={simSave.hearts}
          serenity={simSave.serenity}
          onClose={() => setActiveModal('none')}
        />
      )}

      {gameState === 'PLAYING' && activeModal === 'bus' && activeBusStopId && (
        <BusStopModal
          currentStopId={activeBusStopId}
          rm={simSave.rm}
          onTravelToStop={handleBusTravel}
          onClose={() => {
            setActiveBusStopId(null);
            setActiveModal('none');
          }}
        />
      )}

      {gameState === 'PLAYING' &&
        activeModal === 'activity' &&
        activeActivity &&
        activeActivityBuilding && (
          <IndoorActivityModal
            kind={activeActivity.kind}
            buildingName={activeActivityBuilding.name}
            buildingSubtitle={activeActivityBuilding.subtitle}
            district={activeActivityBuilding.district}
            energy={simSave.energy}
            onComplete={handleCompleteActivity}
            onClose={() => {
              setActiveActivity(null);
              setActiveModal('none');
            }}
          />
        )}

      {gameState === 'PAUSED' && (
        <PauseModal
          muted={hud.muted}
          radioOn={hud.radioOn}
          onResume={() => setGameState('PLAYING')}
          onToggleMute={handleToggleMute}
          onToggleRadio={handleToggleRadio}
          onReturnTitle={() => {
            persistSave(simRef.current.save);
            setActiveModal('none');
            setGameState('TITLE_MENU');
          }}
          onResetSave={() => {
            localStorage.removeItem(SAVE_KEY);
            startNewLife();
          }}
        />
      )}
    </main>
  );
}
