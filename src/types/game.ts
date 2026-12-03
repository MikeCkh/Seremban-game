export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED';

export type Direction = 'up' | 'down' | 'left' | 'right';

export type VehicleMode = 'walk' | 'kapcai' | 'car';

export type WeatherType = 'Sunny' | 'Drizzle' | 'Stormy';

export type TileKind =
  | 'grass'
  | 'grass_flower'
  | 'road'
  | 'road_crosswalk'
  | 'sidewalk'
  | 'water'
  | 'water_lily'
  | 'bridge'
  | 'jetty'
  | 'rail'
  | 'platform'
  | 'sand_path'
  | 'stone_stairs'
  | 'hill_grass'
  | 'tree_palm'
  | 'tree_angsana'
  | 'tree_banana'
  | 'bush'
  | 'bench'
  | 'lamp'
  | 'wall_brick'
  | 'wall_cream'
  | 'wall_wood'
  | 'wall_temple'
  | 'wall_station'
  | 'roof_terracotta'
  | 'roof_minangkabau'
  | 'roof_blue'
  | 'roof_green'
  | 'roof_temple'
  | 'roof_station'
  | 'door'
  | 'window_wall'
  | 'signboard'
  | 'floor_wood'
  | 'floor_mosaic'
  | 'floor_stone'
  | 'floor_carpet'
  | 'counter'
  | 'table'
  | 'chair'
  | 'bed'
  | 'stove'
  | 'bookshelf'
  | 'radio'
  | 'mirror'
  | 'display_case'
  | 'fruit_crate'
  | 'spice_crate'
  | 'incense'
  | 'gong'
  | 'koi_pond'
  | 'exit_mat'
  | 'train_board'
  | 'clocktower'
  | 'fountain'
  | 'moto_parked'
  | 'moto_lift'
  | 'toolbox'
  | 'roof_teal'
  | 'wall_pastel'
  | 'highway'
  | 'toll_gate'
  | 'roof_mall'
  | 'roof_lotus'
  | 'roof_nsk'
  | 'stadium_turf'
  | 'stadium_track'
  | 'bleacher'
  | 'car_parked'
  | 'arcade_machine'
  | 'shelf_mart'
  | 'rubbish_bin'
  | 'bus_stop';

export interface ItemDef {
  id: string;
  name: string;
  malayName?: string;
  category: 'food' | 'drink' | 'ingredient' | 'fish' | 'souvenir';
  price: number;
  sellPrice: number;
  energyRestore: number;
  serenityBonus: number;
  description: string;
  color: string;
  accent: string;
}

export interface InventorySlot {
  itemId: string;
  qty: number;
}

export interface Appearance {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  hat?: 'songkok' | 'tudung' | 'cap' | 'straw' | 'none';
  apron?: string;
}

export type TimeOfDaySlot = 'morning' | 'afternoon' | 'evening' | 'night';

export interface NPCLocationSlot {
  sceneId: string; // 'outdoor' or building id
  x: number;
  y: number;
  locationLabel: string;
  dir?: Direction;
  wanderRadius?: number;
  activity?: string;
}

export interface NPCDef {
  id: string;
  name: string;
  role: string;
  locationLabel: string;
  sceneId: string; // 'outdoor' or building id
  x: number;
  y: number;
  dir: Direction;
  wanderRadius: number;
  appearance: Appearance;
  favoriteItems: string[];
  shopId?: string;
  timeOfDayLocations?: Partial<Record<TimeOfDaySlot, NPCLocationSlot>>;
  greetings: {
    morning: string;
    afternoon: string;
    evening: string;
  };
  chatLines: string[];
  questId?: string;
}

export interface NPCRuntime extends NPCDef {
  currX: number;
  currY: number;
  targetX: number;
  targetY: number;
  moveTimer: number;
  animFrame: number;
  animTimer: number;
  timeOfDayLocations: Record<TimeOfDaySlot, NPCLocationSlot>;
  currentTimeSlot: TimeOfDaySlot;
  currentActivity?: string;
}

export interface CatEntity {
  id: string;
  name: string;
  x: number;
  y: number;
  currX: number;
  currY: number;
  dir: Direction;
  coat: 'orange' | 'calico';
  moveTimer: number;
  animFrame: number;
}

export interface TrafficCar {
  id: string;
  axis: 'x' | 'y';
  lanePos: number;
  pos: number;
  min: number;
  max: number;
  speed: number;
  dir: Direction;
  color: string;
  kind: 'myvi' | 'saga' | 'taxi' | 'bus' | 'kapcai';
}

export type IndoorActivityKind = 'badminton' | 'gallery' | 'museum' | 'car_repair';

export interface InteractiveProp {
  id: string;
  x: number;
  y: number;
  label: string;
  actionType:
    | 'sleep'
    | 'cook'
    | 'radio'
    | 'mirror'
    | 'bookshelf'
    | 'sip_kopi'
    | 'newspaper'
    | 'incense'
    | 'caklempong'
    | 'train_board'
    | 'boat_rental'
    | 'moto_service'
    | 'arcade_play'
    | 'track_lap'
    | 'toll_pass'
    | 'clinic_rest'
    | 'library_read'
    | 'bus_board'
    | 'activity_badminton'
    | 'activity_gallery'
    | 'activity_museum'
    | 'activity_car_repair'
    | 'stamp';
  payload?: string;
}

export interface BuildingDef {
  id: string;
  name: string;
  subtitle: string;
  district: string;
  outdoorDoorX: number;
  outdoorDoorY: number;
  spawnX: number;
  spawnY: number;
  exitX: number;
  exitY: number;
  width: number;
  height: number;
  tiles: TileKind[][];
  props: InteractiveProp[];
  stampDescription: string;
}

export interface ShopDef {
  id: string;
  title: string;
  subtitle: string;
  itemIds: string[];
}

export interface QuestDef {
  id: string;
  title: string;
  giverId: string;
  description: string;
  requiredItemId: string;
  requiredQty: number;
  rewardRM: number;
  rewardSerenity: number;
  rewardItemId?: string;
  completionLine: string;
}

export interface ForageNode {
  id: string;
  x: number;
  y: number;
  itemId: string;
  label: string;
  collectedDay: number;
}

export interface LandmarkZone {
  id: string;
  name: string;
  subtitle: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

export type BusRouteGroup =
  | 'Downtown Loop'
  | 'Seremban 2 & Sendayan'
  | 'Rasah & Senawang'
  | 'Paroi & Sikamat'
  | 'Lukut & Springhill'
  | 'Nilai & Mantin';

export interface BusStopDef {
  id: string;
  name: string;
  district: string;
  routeCode: string;
  routeGroup: BusRouteGroup;
  roadName: string;
  landmarks: string;
  x: number;
  y: number;
  spawnX: number;
  spawnY: number;
  facing: Direction;
}

export interface PasarMalamEventDef {
  id: string;
  name: string;
  district: string;
  roadName: string;
  cycleDay: number; // 1..7 repeating weekly cycle
  dayLabel: string;
  openMinutes: number; // 1020 (5:00 PM)
  closeMinutes: number; // 1440 (12:00 AM)
  centerX: number;
  centerY: number;
  spawnX: number;
  spawnY: number;
  padBounds: { x1: number; y1: number; x2: number; y2: number };
  stallTiles: [number, number][];
  shopId: string;
  specialtyItemIds: string[];
  vendorName: string;
  description: string;
}

export interface FloatingToast {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  ttl: number;
}

export interface FishingState {
  active: boolean;
  phase: 'casting' | 'waiting' | 'bite' | 'caught';
  timer: number;
  bobberX: number;
  bobberY: number;
  biteWindow: number;
  caughtFishId?: string;
}

export interface SaveData {
  version: number;
  day: number;
  minutes: number; // 0..1440 (6:00 = 360)
  weather: WeatherType;
  rm: number;
  energy: number;
  maxEnergy: number;
  serenity: number;
  sceneId: string;
  playerX: number;
  playerY: number;
  playerDir: Direction;
  outfitIndex: number;
  inventory: InventorySlot[];
  hearts: Record<string, number>;
  talkedToday: Record<string, number>;
  giftedToday: Record<string, number>;
  discoveredBuildings: string[];
  stamps: string[];
  completedQuests: string[];
  activeQuests: string[];
  foragedDays: Record<string, number>;
  muted: boolean;
  scooterUnlocked?: boolean;
  cruising?: boolean;
  vehicleMode?: VehicleMode;
}

export interface HUDState {
  day: number;
  minutes: number;
  weather: WeatherType;
  rm: number;
  energy: number;
  maxEnergy: number;
  serenity: number;
  locationName: string;
  locationSubtitle: string;
  sceneId: string;
  stampsCount: number;
  totalStamps: number;
  interactPrompt: string | null;
  fishingPhase: FishingState['phase'] | null;
  muted: boolean;
  radioOn: boolean;
  noticeText: string | null;
  scooterUnlocked: boolean;
  cruising: boolean;
  vehicleMode: VehicleMode;
}
