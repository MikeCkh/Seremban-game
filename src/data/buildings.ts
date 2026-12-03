import { BuildingDef, TileKind } from '../types/game';
import { buildExtraBuildingsRecord } from './googleMapsPlaces';
import { CORE_BX, CORE_BY } from './mapConstants';

function makeRoom(
  w: number,
  h: number,
  floor: TileKind,
  wall: TileKind,
  exitX: number,
  exitY: number,
  paint?: (grid: TileKind[][]) => void
): TileKind[][] {
  const grid: TileKind[][] = [];
  for (let y = 0; y < h; y++) {
    const row: TileKind[] = [];
    for (let x = 0; x < w; x++) {
      if (y === 0 || y === h - 1 || x === 0 || x === w - 1) {
        row.push(wall);
      } else {
        row.push(floor);
      }
    }
    grid.push(row);
  }
  grid[h - 1][exitX] = 'exit_mat';
  if (exitY < h - 1) {
    grid[exitY][exitX] = floor;
  }
  if (paint) paint(grid);
  return grid;
}

const CORE_BUILDINGS: Record<string, BuildingDef> = {
  home: {
    id: 'home',
    name: 'Rumah Seremban',
    subtitle: 'Your Cozy Heritage Terrace Home',
    district: 'Lorong Tasik',
    outdoorDoorX: 189,
    outdoorDoorY: 86,
    spawnX: 6,
    spawnY: 7,
    exitX: 6,
    exitY: 8,
    width: 13,
    height: 10,
    stampDescription: 'Home sweet home along leafy Lorong Tasik, minutes from Taman Tasik Seremban.',
    tiles: makeRoom(13, 10, 'floor_wood', 'wall_wood', 6, 8, (g) => {
      g[0][3] = 'window_wall';
      g[0][9] = 'window_wall';
      g[2][2] = 'bed';
      g[3][2] = 'bed';
      for (let y = 4; y <= 6; y++) {
        for (let x = 4; x <= 8; x++) {
          g[y][x] = 'floor_carpet';
        }
      }
      g[2][9] = 'counter';
      g[2][10] = 'stove';
      g[1][5] = 'bookshelf';
      g[1][6] = 'bookshelf';
      g[1][7] = 'radio';
      g[2][1] = 'mirror';
      g[5][6] = 'table';
      g[5][5] = 'chair';
      g[5][7] = 'chair';
    }),
    props: [
      { id: 'home_bed', x: 2, y: 2, label: 'Sleep & Save (Next Morning)', actionType: 'sleep' },
      { id: 'home_bed_2', x: 2, y: 3, label: 'Sleep & Save (Next Morning)', actionType: 'sleep' },
      { id: 'home_stove', x: 10, y: 2, label: 'Cook Masak Lemak Cili Api', actionType: 'cook' },
      { id: 'home_radio', x: 7, y: 1, label: 'Toggle Seremban Lo-Fi Radio', actionType: 'radio' },
      { id: 'home_books', x: 5, y: 1, label: 'Read Seremban Almanac', actionType: 'bookshelf' },
      { id: 'home_books2', x: 6, y: 1, label: 'Read Seremban Almanac', actionType: 'bookshelf' },
      { id: 'home_mirror', x: 1, y: 2, label: 'Change Batik Outfit', actionType: 'mirror' },
    ],
  },

  pasar: {
    id: 'pasar',
    name: 'Pasar Besar Seremban',
    subtitle: 'Bustling Central Market & Tropical Produce',
    district: 'Jalan Tun Dr Ismail',
    outdoorDoorX: 141,
    outdoorDoorY: 61,
    spawnX: 8,
    spawnY: 9,
    exitX: 8,
    exitY: 10,
    width: 17,
    height: 12,
    stampDescription: 'Seremban’s iconic colourful central market filled with fresh kampung fruit, spices, and warm chatter.',
    tiles: makeRoom(17, 12, 'floor_stone', 'wall_brick', 8, 10, (g) => {
      g[0][4] = 'window_wall';
      g[0][12] = 'window_wall';
      g[3][2] = 'fruit_crate';
      g[4][2] = 'fruit_crate';
      g[5][2] = 'fruit_crate';
      g[3][4] = 'counter';
      g[4][4] = 'counter';
      g[3][14] = 'spice_crate';
      g[4][14] = 'spice_crate';
      g[5][14] = 'spice_crate';
      g[3][12] = 'counter';
      g[4][12] = 'counter';
      g[7][4] = 'fruit_crate';
      g[7][12] = 'spice_crate';
      g[2][8] = 'display_case';
    }),
    props: [
      { id: 'pasar_stamp', x: 8, y: 2, label: 'Collect Pasar Besar Map Stamp', actionType: 'stamp', payload: 'pasar' },
    ],
  },

  kopitiam: {
    id: 'kopitiam',
    name: 'Kedai Kopi Dato’ Bandar',
    subtitle: 'Heritage Hainanese Kopitiam Since 1958',
    district: 'Jalan Dato’ Bandar Tunggal',
    outdoorDoorX: 155,
    outdoorDoorY: 61,
    spawnX: 7,
    spawnY: 8,
    exitX: 7,
    exitY: 9,
    width: 15,
    height: 11,
    stampDescription: 'Marble-topped tables, clinking ceramic cups, and charcoal-toasted roti kaya.',
    tiles: makeRoom(15, 11, 'floor_mosaic', 'wall_cream', 7, 9, (g) => {
      g[0][3] = 'window_wall';
      g[0][11] = 'window_wall';
      g[2][2] = 'stove';
      g[2][3] = 'counter';
      g[2][4] = 'counter';
      g[2][5] = 'counter';
      g[2][10] = 'display_case';
      g[2][11] = 'display_case';
      g[5][3] = 'table';
      g[5][2] = 'chair';
      g[5][4] = 'chair';
      g[5][10] = 'table';
      g[5][9] = 'chair';
      g[5][11] = 'chair';
      g[7][10] = 'table';
      g[7][9] = 'chair';
      g[7][11] = 'chair';
    }),
    props: [
      { id: 'kopi_sit_1', x: 3, y: 5, label: 'Sit & Sip Hot Kopi O (+Energy)', actionType: 'sip_kopi' },
      { id: 'kopi_sit_2', x: 10, y: 5, label: 'Sit & Read Seremban Gazette', actionType: 'newspaper' },
      { id: 'kopi_stamp', x: 10, y: 2, label: 'Collect Kopitiam Map Stamp', actionType: 'stamp', payload: 'kopitiam' },
    ],
  },

  siew_pau: {
    id: 'siew_pau',
    name: 'Kedai Siew Pau Empayar',
    subtitle: 'Golden Baked Seremban Siew Pau Bakery',
    district: 'Jalan Dato’ Bandar Tunggal',
    outdoorDoorX: 164,
    outdoorDoorY: 61,
    spawnX: 6,
    spawnY: 7,
    exitX: 6,
    exitY: 8,
    width: 13,
    height: 10,
    stampDescription: 'Warm flaky pastries and sweet-savory Siew Pau prized across Malaysia.',
    tiles: makeRoom(13, 10, 'floor_mosaic', 'wall_cream', 6, 8, (g) => {
      g[0][3] = 'window_wall';
      g[0][9] = 'window_wall';
      g[2][2] = 'stove';
      g[2][3] = 'stove';
      g[3][5] = 'counter';
      g[3][6] = 'counter';
      g[3][7] = 'counter';
      g[3][8] = 'display_case';
      g[3][9] = 'display_case';
      g[6][3] = 'table';
      g[6][2] = 'chair';
      g[6][9] = 'bench';
    }),
    props: [
      { id: 'pau_stamp', x: 8, y: 3, label: 'Collect Siew Pau Bakery Stamp', actionType: 'stamp', payload: 'siew_pau' },
    ],
  },

  station: {
    id: 'station',
    name: 'Stesen Keretapi Seremban',
    subtitle: '1904 Colonial Railway Heritage Terminal',
    district: 'Jalan Stesen',
    outdoorDoorX: 140,
    outdoorDoorY: 83,
    spawnX: 8,
    spawnY: 8,
    exitX: 8,
    exitY: 9,
    width: 17,
    height: 11,
    stampDescription: 'Whitewashed colonial arches welcoming travellers along the historic KTM North-South line.',
    tiles: makeRoom(17, 11, 'floor_stone', 'wall_station', 8, 9, (g) => {
      g[0][3] = 'window_wall';
      g[0][8] = 'train_board';
      g[0][13] = 'window_wall';
      g[3][3] = 'counter';
      g[3][4] = 'counter';
      g[3][5] = 'counter';
      g[5][11] = 'bench';
      g[5][12] = 'bench';
      g[7][11] = 'bench';
      g[7][12] = 'bench';
      g[7][4] = 'bench';
      g[7][5] = 'bench';
    }),
    props: [
      { id: 'station_board', x: 8, y: 0, label: 'Check KTM Departure Board', actionType: 'train_board' },
      { id: 'station_stamp', x: 4, y: 3, label: 'Stamp Railway Heritage Passport', actionType: 'stamp', payload: 'station' },
    ],
  },

  muzium: {
    id: 'muzium',
    name: 'Kompleks Kraf & Adat',
    subtitle: 'Minangkabau Bumbung Panjang Gallery',
    district: 'Jalan Yam Tuan',
    outdoorDoorX: 178,
    outdoorDoorY: 71,
    spawnX: 7,
    spawnY: 8,
    exitX: 7,
    exitY: 9,
    width: 15,
    height: 11,
    stampDescription: 'Graceful upturned Minangkabau horn roofs celebrating Negeri Sembilan’s Adat Perpatih.',
    tiles: makeRoom(15, 11, 'floor_wood', 'wall_wood', 7, 9, (g) => {
      g[0][3] = 'window_wall';
      g[0][11] = 'window_wall';
      for (let y = 3; y <= 7; y++) {
        for (let x = 5; x <= 9; x++) {
          g[y][x] = 'floor_carpet';
        }
      }
      g[2][3] = 'display_case';
      g[2][4] = 'display_case';
      g[2][10] = 'display_case';
      g[2][11] = 'display_case';
      g[5][3] = 'gong';
      g[5][11] = 'gong';
      g[2][7] = 'bookshelf';
    }),
    props: [
      { id: 'muzium_exhibit', x: 4, y: 2, label: 'Explore Heritage Artifacts & Quiz', actionType: 'activity_museum' },
      { id: 'muzium_gong1', x: 3, y: 5, label: 'Play Caklempong Gong', actionType: 'caklempong', payload: '1' },
      { id: 'muzium_gong2', x: 11, y: 5, label: 'Play Bass Gong', actionType: 'caklempong', payload: '2' },
      { id: 'muzium_stamp', x: 7, y: 2, label: 'Collect Minangkabau Heritage Stamp', actionType: 'stamp', payload: 'muzium' },
    ],
  },

  temple: {
    id: 'temple',
    name: 'Pavilion Bukit Jung',
    subtitle: 'Serene Hilltop Shrine & Koi Courtyard',
    district: 'Bukit Jung',
    outdoorDoorX: 182,
    outdoorDoorY: 56,
    spawnX: 6,
    spawnY: 8,
    exitX: 6,
    exitY: 9,
    width: 13,
    height: 11,
    stampDescription: 'Red lanterns, gentle incense smoke, and panoramic breezes high above Seremban town.',
    tiles: makeRoom(13, 11, 'floor_stone', 'wall_temple', 6, 9, (g) => {
      g[0][3] = 'window_wall';
      g[0][9] = 'window_wall';
      g[2][6] = 'incense';
      g[4][2] = 'koi_pond';
      g[5][2] = 'koi_pond';
      g[4][10] = 'koi_pond';
      g[5][10] = 'koi_pond';
      g[7][3] = 'bench';
      g[7][9] = 'bench';
    }),
    props: [
      { id: 'temple_incense', x: 6, y: 2, label: 'Light Peaceful Incense (+Serenity)', actionType: 'incense' },
      { id: 'temple_stamp', x: 2, y: 4, label: 'Collect Bukit Pavilion Stamp', actionType: 'stamp', payload: 'temple' },
    ],
  },

  tasik_kiosk: {
    id: 'tasik_kiosk',
    name: 'Kiosk Taman Tasik',
    subtitle: 'Lake Gardens Cendol & Boathouse',
    district: 'Taman Tasik Seremban',
    outdoorDoorX: 153,
    outdoorDoorY: 78,
    spawnX: 6,
    spawnY: 7,
    exitX: 6,
    exitY: 8,
    width: 13,
    height: 10,
    stampDescription: 'Shaded by raintrees along Seremban Lake Gardens — home of icy Cendol Durian and swan boats.',
    tiles: makeRoom(13, 10, 'floor_wood', 'wall_cream', 6, 8, (g) => {
      g[0][3] = 'window_wall';
      g[0][9] = 'window_wall';
      g[2][3] = 'counter';
      g[2][4] = 'counter';
      g[2][5] = 'counter';
      g[2][9] = 'display_case';
      g[5][3] = 'table';
      g[5][2] = 'chair';
      g[5][9] = 'bench';
    }),
    props: [
      { id: 'tasik_boat', x: 9, y: 2, label: 'Admire Swan Boat Schedule', actionType: 'boat_rental' },
      { id: 'tasik_stamp', x: 3, y: 5, label: 'Collect Taman Tasik Stamp', actionType: 'stamp', payload: 'tasik_kiosk' },
    ],
  },

  mike_man_motor: {
    id: 'mike_man_motor',
    name: 'Mike & Man Motor Sdn. Bhd.',
    subtitle: 'Jalan RJ 1/24 · Motorcycle Workshop & Dealer',
    district: 'Taman Rasah Jaya · Near Taman Koop',
    outdoorDoorX: 139,
    outdoorDoorY: 118,
    spawnX: 7,
    spawnY: 8,
    exitX: 7,
    exitY: 9,
    width: 15,
    height: 11,
    stampDescription: 'Trusted neighbourhood motorcycle workshop & Kapcai dealer serving Taman Rasah Jaya and Taman Koop.',
    tiles: makeRoom(15, 11, 'floor_stone', 'wall_brick', 7, 9, (g) => {
      g[0][3] = 'window_wall';
      g[0][11] = 'window_wall';
      g[3][2] = 'moto_lift';
      g[5][2] = 'moto_lift';
      g[5][11] = 'car_parked';
      g[2][3] = 'toolbox';
      g[2][4] = 'toolbox';
      g[3][9] = 'counter';
      g[3][10] = 'counter';
      g[3][11] = 'display_case';
      g[3][12] = 'display_case';
      g[7][11] = 'bench';
      g[7][12] = 'bench';
      g[7][3] = 'table';
      g[7][4] = 'chair';
    }),
    props: [
      { id: 'moto_tune', x: 2, y: 3, label: 'Tune & Toggle Express Kapcai Cruise (Shift)', actionType: 'moto_service' },
      { id: 'moto_tune2', x: 2, y: 5, label: 'Open Car & Kapcai Repair Bay', actionType: 'activity_car_repair' },
      { id: 'moto_car_bay', x: 11, y: 5, label: 'Inspect & Repair Customer Car', actionType: 'activity_car_repair' },
      { id: 'moto_stamp', x: 11, y: 3, label: 'Collect Mike & Man Motor Stamp', actionType: 'stamp', payload: 'mike_man_motor' },
    ],
  },

  warung_koop: {
    id: 'warung_koop',
    name: 'Warung & Kedai Taman Koop',
    subtitle: 'Jalan Zamrud Neighbourhood Hangout',
    district: 'Taman Koop',
    outdoorDoorX: 187,
    outdoorDoorY: 118,
    spawnX: 6,
    spawnY: 7,
    exitX: 6,
    exitY: 8,
    width: 13,
    height: 10,
    stampDescription: 'Warm afternoon Pisang Goreng, icy Teh Ais, and friendly Taman Koop neighbours on Jalan Zamrud.',
    tiles: makeRoom(13, 10, 'floor_mosaic', 'wall_pastel', 6, 8, (g) => {
      g[0][3] = 'window_wall';
      g[0][9] = 'window_wall';
      g[2][2] = 'stove';
      g[2][3] = 'counter';
      g[2][4] = 'counter';
      g[2][5] = 'display_case';
      g[2][9] = 'fruit_crate';
      g[2][10] = 'fruit_crate';
      g[5][3] = 'table';
      g[5][2] = 'chair';
      g[5][4] = 'chair';
      g[5][9] = 'table';
      g[5][8] = 'chair';
      g[5][10] = 'chair';
    }),
    props: [
      { id: 'koop_stamp', x: 5, y: 2, label: 'Collect Taman Koop Stamp', actionType: 'stamp', payload: 'warung_koop' },
    ],
  },

  palm_mall: {
    id: 'palm_mall',
    name: 'Palm Mall Seremban',
    subtitle: 'Kemayan Square · Shopping Atrium & Cinema',
    district: 'Jalan Sungai Ujong',
    outdoorDoorX: 106,
    outdoorDoorY: 61,
    spawnX: 8,
    spawnY: 9,
    exitX: 8,
    exitY: 10,
    width: 17,
    height: 12,
    stampDescription: 'Bright skylit atrium on Jalan Sungai Ujong with bubble tea kiosks, boutiques, and arcade cabinets.',
    tiles: makeRoom(17, 12, 'floor_mosaic', 'wall_station', 8, 10, (g) => {
      g[0][4] = 'window_wall';
      g[0][12] = 'window_wall';
      g[2][7] = 'fountain';
      g[2][8] = 'fountain';
      g[3][2] = 'counter';
      g[3][3] = 'counter';
      g[3][4] = 'display_case';
      g[3][12] = 'arcade_machine';
      g[3][13] = 'arcade_machine';
      g[3][14] = 'arcade_machine';
      g[7][3] = 'table';
      g[7][4] = 'chair';
      g[7][12] = 'bench';
      g[7][13] = 'bench';
    }),
    props: [
      { id: 'palm_arcade', x: 13, y: 3, label: 'Play Retro Arcade (+Serenity)', actionType: 'arcade_play' },
      { id: 'palm_stamp', x: 4, y: 3, label: 'Collect Palm Mall Seremban Stamp', actionType: 'stamp', payload: 'palm_mall' },
    ],
  },

  gateway: {
    id: 'gateway',
    name: 'Seremban Gateway',
    subtitle: 'Modern Lifestyle Dining & Café Terrace',
    district: 'Jalan Sungai Ujong · Highway Link',
    outdoorDoorX: 85,
    outdoorDoorY: 61,
    spawnX: 7,
    spawnY: 8,
    exitX: 7,
    exitY: 9,
    width: 15,
    height: 11,
    stampDescription: 'Chic open-air lifestyle plaza near the Seremban highway interchange, famous for matcha and cafés.',
    tiles: makeRoom(15, 11, 'floor_wood', 'wall_cream', 7, 9, (g) => {
      g[0][3] = 'window_wall';
      g[0][11] = 'window_wall';
      g[2][3] = 'counter';
      g[2][4] = 'counter';
      g[2][5] = 'display_case';
      g[2][10] = 'bookshelf';
      g[2][11] = 'bookshelf';
      g[5][3] = 'table';
      g[5][2] = 'chair';
      g[5][4] = 'chair';
      g[5][10] = 'table';
      g[5][9] = 'chair';
      g[5][11] = 'chair';
    }),
    props: [
      { id: 'gw_stamp', x: 5, y: 2, label: 'Collect Seremban Gateway Stamp', actionType: 'stamp', payload: 'gateway' },
    ],
  },

  toll_booth: {
    id: 'toll_booth',
    name: 'Plaza Tol Seremban (PLUS)',
    subtitle: 'North-South Expressway Interchange Control',
    district: 'Lebuhraya PLUS · Exit 218',
    outdoorDoorX: 67,
    outdoorDoorY: 61,
    spawnX: 6,
    spawnY: 7,
    exitX: 6,
    exitY: 8,
    width: 13,
    height: 10,
    stampDescription: 'Gateway to Greater Seremban along the PLUS North-South Expressway with Touch ’n Go lanes.',
    tiles: makeRoom(13, 10, 'floor_stone', 'wall_station', 6, 8, (g) => {
      g[0][3] = 'window_wall';
      g[0][6] = 'train_board';
      g[0][9] = 'window_wall';
      g[3][3] = 'counter';
      g[3][4] = 'counter';
      g[3][5] = 'counter';
      g[3][9] = 'toolbox';
      g[6][9] = 'bench';
    }),
    props: [
      { id: 'tol_board', x: 6, y: 0, label: 'Check PLUS Highway Traffic Feed', actionType: 'toll_pass' },
      { id: 'tol_stamp', x: 4, y: 3, label: 'Collect Plaza Tol Seremban Stamp', actionType: 'stamp', payload: 'toll_booth' },
    ],
  },

  oakland_bistro: {
    id: 'oakland_bistro',
    name: 'Bistro Taman Oakland',
    subtitle: 'Oakland Commercial Square Wok & Kopi',
    district: 'Taman Oakland',
    outdoorDoorX: 92,
    outdoorDoorY: 79,
    spawnX: 6,
    spawnY: 7,
    exitX: 6,
    exitY: 8,
    width: 13,
    height: 10,
    stampDescription: 'Lively corner kopitiam in Taman Oakland famous for smoky Char Kway Teow and late-night chats.',
    tiles: makeRoom(13, 10, 'floor_mosaic', 'wall_cream', 6, 8, (g) => {
      g[0][3] = 'window_wall';
      g[0][9] = 'window_wall';
      g[2][2] = 'stove';
      g[2][3] = 'stove';
      g[2][4] = 'counter';
      g[2][5] = 'counter';
      g[5][3] = 'table';
      g[5][2] = 'chair';
      g[5][9] = 'table';
      g[5][8] = 'chair';
      g[5][10] = 'chair';
    }),
    props: [
      { id: 'oak_stamp', x: 5, y: 2, label: 'Collect Taman Oakland Stamp', actionType: 'stamp', payload: 'oakland_bistro' },
    ],
  },

  aeon_s2: {
    id: 'aeon_s2',
    name: 'AEON Mall Seremban 2',
    subtitle: 'S2 Flagship Shopping Mall, Delica & Arcade',
    district: 'Seremban 2',
    outdoorDoorX: 23,
    outdoorDoorY: 106,
    spawnX: 9,
    spawnY: 10,
    exitX: 9,
    exitY: 11,
    width: 19,
    height: 13,
    stampDescription: 'Seremban 2’s beloved shopping hub featuring fresh Japanese delica bento, cafés, and family arcade.',
    tiles: makeRoom(19, 13, 'floor_mosaic', 'wall_station', 9, 11, (g) => {
      g[0][4] = 'window_wall';
      g[0][9] = 'window_wall';
      g[0][14] = 'window_wall';
      g[2][3] = 'counter';
      g[2][4] = 'counter';
      g[2][5] = 'display_case';
      g[2][6] = 'display_case';
      g[4][14] = 'shelf_mart';
      g[5][14] = 'shelf_mart';
      g[4][16] = 'shelf_mart';
      g[5][16] = 'shelf_mart';
      g[2][12] = 'arcade_machine';
      g[2][13] = 'arcade_machine';
      g[8][4] = 'table';
      g[8][3] = 'chair';
      g[8][5] = 'chair';
      g[8][13] = 'bench';
      g[8][14] = 'bench';
    }),
    props: [
      { id: 'aeon_arcade', x: 12, y: 2, label: 'Play AEON Game Center (+Serenity)', actionType: 'arcade_play' },
      { id: 'aeon_stamp', x: 5, y: 2, label: 'Collect AEON Seremban 2 Stamp', actionType: 'stamp', payload: 'aeon_s2' },
    ],
  },

  lotus_s2: {
    id: 'lotus_s2',
    name: 'Lotus’s Seremban 2',
    subtitle: 'Persiaran S2 B1 Hypermarket & Bakery',
    district: 'Seremban 2',
    outdoorDoorX: 22,
    outdoorDoorY: 128,
    spawnX: 8,
    spawnY: 9,
    exitX: 8,
    exitY: 10,
    width: 17,
    height: 12,
    stampDescription: 'Spacious bright aisles stocked with warm bakery roasts, kampung mangosteens, and everyday essentials.',
    tiles: makeRoom(17, 12, 'floor_stone', 'wall_pastel', 8, 10, (g) => {
      g[0][4] = 'window_wall';
      g[0][12] = 'window_wall';
      g[2][3] = 'counter';
      g[2][4] = 'counter';
      g[2][5] = 'stove';
      g[4][3] = 'shelf_mart';
      g[5][3] = 'shelf_mart';
      g[4][6] = 'shelf_mart';
      g[5][6] = 'shelf_mart';
      g[4][11] = 'fruit_crate';
      g[5][11] = 'fruit_crate';
      g[4][13] = 'shelf_mart';
      g[5][13] = 'shelf_mart';
    }),
    props: [
      { id: 'lotus_stamp', x: 4, y: 2, label: 'Collect Lotus’s Seremban 2 Stamp', actionType: 'stamp', payload: 'lotus_s2' },
    ],
  },

  nsk_s2: {
    id: 'nsk_s2',
    name: 'NSK Trade City Seremban 2',
    subtitle: 'Wholesale Market, Durian & Fresh Spices',
    district: 'Seremban 2',
    outdoorDoorX: 44,
    outdoorDoorY: 106,
    spawnX: 8,
    spawnY: 9,
    exitX: 8,
    exitY: 10,
    width: 17,
    height: 12,
    stampDescription: 'Bustling wholesale warehouse famous across Seremban for Musang King durian boxes and bulk spices.',
    tiles: makeRoom(17, 12, 'floor_stone', 'wall_brick', 8, 10, (g) => {
      g[0][4] = 'window_wall';
      g[0][12] = 'window_wall';
      g[2][4] = 'counter';
      g[2][5] = 'counter';
      g[3][2] = 'fruit_crate';
      g[4][2] = 'fruit_crate';
      g[5][2] = 'fruit_crate';
      g[3][14] = 'spice_crate';
      g[4][14] = 'spice_crate';
      g[5][14] = 'spice_crate';
      g[4][8] = 'shelf_mart';
      g[5][8] = 'shelf_mart';
      g[4][10] = 'shelf_mart';
      g[5][10] = 'shelf_mart';
    }),
    props: [
      { id: 'nsk_stamp', x: 5, y: 2, label: 'Collect NSK Trade City Stamp', actionType: 'stamp', payload: 'nsk_s2' },
    ],
  },

  stadium_paroi: {
    id: 'stadium_paroi',
    name: 'Stadium Tuanku Abdul Rahman',
    subtitle: 'Kompleks Sukan Paroi · Home of Negeri Sembilan',
    district: 'Paroi · Stadium Area',
    outdoorDoorX: 254,
    outdoorDoorY: 84,
    spawnX: 8,
    spawnY: 9,
    exitX: 8,
    exitY: 10,
    width: 17,
    height: 12,
    stampDescription: 'Iconic Paroi stadium arena where yellow-red-black flags wave and joggers train at dawn.',
    tiles: makeRoom(17, 12, 'floor_stone', 'wall_brick', 8, 10, (g) => {
      g[0][4] = 'window_wall';
      g[0][12] = 'window_wall';
      for (let y = 3; y <= 7; y++) {
        for (let x = 4; x <= 12; x++) {
          g[y][x] = y === 3 || y === 7 || x === 4 || x === 12 ? 'stadium_track' : 'stadium_turf';
        }
      }
      g[2][2] = 'counter';
      g[2][3] = 'display_case';
      g[2][13] = 'bench';
      g[2][14] = 'bench';
    }),
    props: [
      { id: 'stadium_lap', x: 8, y: 3, label: 'Jog Stadium Track Lap (+Serenity)', actionType: 'track_lap' },
      { id: 'stadium_badminton', x: 8, y: 5, label: 'Play Court Badminton Match', actionType: 'activity_badminton' },
      { id: 'stadium_stamp', x: 3, y: 2, label: 'Collect Stadium Paroi Stamp', actionType: 'stamp', payload: 'stadium_paroi' },
    ],
  },

  terminal_one: {
    id: 'terminal_one',
    name: 'Terminal One Seremban',
    subtitle: 'Central Bus Terminal & Shopping Concourse',
    district: 'Jalan Lintang · Bandar Seremban',
    outdoorDoorX: 126,
    outdoorDoorY: 71,
    spawnX: 7,
    spawnY: 8,
    exitX: 7,
    exitY: 9,
    width: 15,
    height: 11,
    stampDescription: 'Seremban’s bustling regional express bus terminal linking KL, Port Dickson, Melaka, and Tampin.',
    tiles: makeRoom(15, 11, 'floor_stone', 'wall_station', 7, 9, (g) => {
      g[0][3] = 'window_wall';
      g[0][7] = 'train_board';
      g[0][11] = 'window_wall';
      g[2][2] = 'counter';
      g[2][3] = 'counter';
      g[2][4] = 'counter';
      g[2][10] = 'display_case';
      g[2][11] = 'counter';
      g[6][3] = 'bench';
      g[6][4] = 'bench';
      g[6][10] = 'bench';
      g[6][11] = 'bench';
    }),
    props: [
      { id: 't1_board', x: 7, y: 0, label: 'Check Express Bus Timetable', actionType: 'bus_board' },
      { id: 't1_stamp', x: 4, y: 2, label: 'Collect Terminal One Stamp', actionType: 'stamp', payload: 'terminal_one' },
    ],
  },

  club_seremban: {
    id: 'club_seremban',
    name: 'Royal Sungei Ujong Club',
    subtitle: 'Historic Padang MPS Heritage Veranda',
    district: 'Jalan Yam Tuan · Padang MPS',
    outdoorDoorX: 140,
    outdoorDoorY: 71,
    spawnX: 7,
    spawnY: 8,
    exitX: 7,
    exitY: 9,
    width: 15,
    height: 11,
    stampDescription: 'Graceful colonial heritage clubhouse overlooking Padang MPS since the early 1900s.',
    tiles: makeRoom(15, 11, 'floor_wood', 'wall_cream', 7, 9, (g) => {
      g[0][3] = 'window_wall';
      g[0][11] = 'window_wall';
      for (let y = 4; y <= 7; y++) {
        for (let x = 5; x <= 9; x++) {
          g[y][x] = 'floor_carpet';
        }
      }
      g[2][2] = 'counter';
      g[2][3] = 'counter';
      g[2][11] = 'bookshelf';
      g[2][12] = 'bookshelf';
      g[5][6] = 'table';
      g[5][5] = 'chair';
      g[5][7] = 'chair';
    }),
    props: [
      { id: 'club_books', x: 11, y: 2, label: 'Read Heritage Club Chronicle', actionType: 'library_read' },
      { id: 'club_stamp', x: 3, y: 2, label: 'Collect Sungei Ujong Club Stamp', actionType: 'stamp', payload: 'club_seremban' },
    ],
  },

  masjid_negeri: {
    id: 'masjid_negeri',
    name: 'Masjid Negeri Seremban',
    subtitle: 'Nine-Pillar Minangkabau State Mosque',
    district: 'Jalan Dato’ Hamzah · Taman Tasik',
    outdoorDoorX: 191,
    outdoorDoorY: 71,
    spawnX: 8,
    spawnY: 9,
    exitX: 8,
    exitY: 10,
    width: 17,
    height: 12,
    stampDescription: 'Iconic 1967 Negeri Sembilan state mosque with nine soaring pillars symbolizing the nine luaks.',
    tiles: makeRoom(17, 12, 'floor_stone', 'wall_station', 8, 10, (g) => {
      g[0][4] = 'window_wall';
      g[0][12] = 'window_wall';
      for (let y = 3; y <= 7; y++) {
        for (let x = 4; x <= 12; x++) {
          g[y][x] = 'floor_carpet';
        }
      }
      g[2][2] = 'fountain';
      g[2][14] = 'fountain';
      g[2][8] = 'bookshelf';
      g[8][3] = 'bench';
      g[8][13] = 'bench';
    }),
    props: [
      { id: 'masjid_reflect', x: 8, y: 2, label: 'Quiet Reflection (+Serenity)', actionType: 'incense' },
      { id: 'masjid_stamp', x: 2, y: 2, label: 'Collect Masjid Negeri Stamp', actionType: 'stamp', payload: 'masjid_negeri' },
    ],
  },

  columbia_asia: {
    id: 'columbia_asia',
    name: 'Columbia Asia Hospital',
    subtitle: 'Taman Oakland Medical & Wellness Care',
    district: 'Taman Oakland · Jalan Haruan',
    outdoorDoorX: 111,
    outdoorDoorY: 79,
    spawnX: 7,
    spawnY: 8,
    exitX: 7,
    exitY: 9,
    width: 15,
    height: 11,
    stampDescription: 'Bright, welcoming medical centre in Taman Oakland keeping Seremban families healthy.',
    tiles: makeRoom(15, 11, 'floor_mosaic', 'wall_station', 7, 9, (g) => {
      g[0][3] = 'window_wall';
      g[0][11] = 'window_wall';
      g[2][3] = 'counter';
      g[2][4] = 'counter';
      g[2][5] = 'display_case';
      g[3][11] = 'bed';
      g[4][11] = 'bed';
      g[7][3] = 'bench';
      g[7][4] = 'bench';
    }),
    props: [
      { id: 'ca_rest', x: 11, y: 3, label: 'Quick Wellness Checkup (Full Energy)', actionType: 'clinic_rest' },
      { id: 'ca_stamp', x: 5, y: 2, label: 'Collect Columbia Asia Stamp', actionType: 'stamp', payload: 'columbia_asia' },
    ],
  },

  htj_hospital: {
    id: 'htj_hospital',
    name: 'Hospital Tuanku Ja’afar',
    subtitle: 'Jalan Rasah General Hospital & Wellness Desk',
    district: 'Jalan Rasah · Seremban',
    outdoorDoorX: 137,
    outdoorDoorY: 102,
    spawnX: 7,
    spawnY: 8,
    exitX: 7,
    exitY: 9,
    width: 15,
    height: 11,
    stampDescription: 'Negeri Sembilan’s historic hilltop hospital overlooking Jalan Rasah and Sungai Linggi.',
    tiles: makeRoom(15, 11, 'floor_stone', 'wall_station', 7, 9, (g) => {
      g[0][3] = 'window_wall';
      g[0][11] = 'window_wall';
      g[2][3] = 'counter';
      g[2][4] = 'counter';
      g[2][5] = 'counter';
      g[3][11] = 'bed';
      g[4][11] = 'bed';
      g[7][3] = 'bench';
      g[7][11] = 'bench';
    }),
    props: [
      { id: 'htj_rest', x: 11, y: 3, label: 'Rest & Wellness Check (Full Energy)', actionType: 'clinic_rest' },
      { id: 'htj_stamp', x: 4, y: 2, label: 'Collect HTJ Seremban Stamp', actionType: 'stamp', payload: 'htj_hospital' },
    ],
  },

  s2_library: {
    id: 's2_library',
    name: 'Perpustakaan & Kelab S2',
    subtitle: 'Seremban 2 Community Library & Reading Lounge',
    district: 'Seremban 2 · S2 Park',
    outdoorDoorX: 41,
    outdoorDoorY: 143,
    spawnX: 7,
    spawnY: 8,
    exitX: 7,
    exitY: 9,
    width: 15,
    height: 11,
    stampDescription: 'Sunlit quiet reading lounge beside S2 City Park filled with Negeri Sembilan history books.',
    tiles: makeRoom(15, 11, 'floor_wood', 'wall_pastel', 7, 9, (g) => {
      g[0][3] = 'window_wall';
      g[0][11] = 'window_wall';
      g[2][2] = 'bookshelf';
      g[2][3] = 'bookshelf';
      g[2][4] = 'bookshelf';
      g[2][10] = 'bookshelf';
      g[2][11] = 'bookshelf';
      g[2][12] = 'bookshelf';
      g[5][4] = 'table';
      g[5][3] = 'chair';
      g[5][5] = 'chair';
      g[5][10] = 'table';
      g[5][9] = 'chair';
      g[5][11] = 'chair';
    }),
    props: [
      { id: 's2_read', x: 3, y: 2, label: 'Read Local History Book (+Serenity)', actionType: 'library_read' },
      { id: 's2_stamp', x: 11, y: 2, label: 'Collect S2 Library Stamp', actionType: 'stamp', payload: 's2_library' },
    ],
  },

  paroi_hall: {
    id: 'paroi_hall',
    name: 'Dewan Sukan & Badminton Paroi',
    subtitle: 'Kompleks Belia & Sukan Community Hall',
    district: 'Paroi · Taman Paroi Jaya',
    outdoorDoorX: 240,
    outdoorDoorY: 117,
    spawnX: 8,
    spawnY: 9,
    exitX: 8,
    exitY: 10,
    width: 17,
    height: 12,
    stampDescription: 'Lively community badminton hall near Stadium Paroi where neighbours rally after work.',
    tiles: makeRoom(17, 12, 'floor_wood', 'wall_cream', 8, 10, (g) => {
      g[0][4] = 'window_wall';
      g[0][12] = 'window_wall';
      for (let y = 3; y <= 7; y++) {
        for (let x = 5; x <= 11; x++) {
          g[y][x] = 'stadium_turf';
        }
      }
      g[2][2] = 'counter';
      g[2][3] = 'display_case';
      g[8][3] = 'bench';
      g[8][13] = 'bench';
    }),
    props: [
      { id: 'paroi_play', x: 8, y: 3, label: 'Play Badminton Smash Challenge', actionType: 'activity_badminton' },
      { id: 'paroi_stamp', x: 3, y: 2, label: 'Collect Dewan Sukan Paroi Stamp', actionType: 'stamp', payload: 'paroi_hall' },
    ],
  },
};

export const BUILDINGS: Record<string, BuildingDef> = {
  ...Object.fromEntries(
    Object.entries(CORE_BUILDINGS).map(([id, b]) => [
      id,
      {
        ...b,
        outdoorDoorX: b.outdoorDoorX + CORE_BX,
        outdoorDoorY: b.outdoorDoorY + CORE_BY,
      },
    ])
  ),
  ...buildExtraBuildingsRecord(),
};

export const TOTAL_STAMPS = Object.keys(BUILDINGS).length;
