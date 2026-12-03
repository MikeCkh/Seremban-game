import {
  Appearance,
  BuildingDef,
  InteractiveProp,
  NPCDef,
  TileKind,
} from '../types/game';
import { CORE_BX, CORE_BY } from './mapConstants';
import { LUKUT_NILAI_SPECS } from './lukutNilaiExpansion';
import { EXPANSION_200_SPECS } from './serembanExpansion200';

export type RoomTemplate =
  | 'kopitiam'
  | 'mall'
  | 'clinic'
  | 'worship'
  | 'school'
  | 'workshop'
  | 'mart'
  | 'heritage'
  | 'sports'
  | 'hotel';

export interface ExtraBuildingSpec {
  id: string;
  name: string;
  subtitle: string;
  district: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  doorX: number;
  roof: TileKind;
  wall: TileKind;
  template: RoomTemplate;
  stampDescription: string;
  extraProp: {
    label: string;
    actionType: InteractiveProp['actionType'];
    payload?: string;
  };
  npc: {
    id: string;
    name: string;
    role: string;
    hat: Appearance['hat'];
    shirt: string;
    skin?: string;
    shopId?: string;
    favoriteItems: string[];
    greeting: string;
    chat: string;
  };
}

const BASE_CORE_SPECS: ExtraBuildingSpec[] = [
  // =========================================================================
  // 1. SEREMBAN 2 NORTH — UPTOWN S2, CENTRIO & S2 HEIGHTS (14 Buildings)
  // =========================================================================
  {
    id: 'centrio_s2',
    name: 'Centrio Square S2',
    subtitle: 'Uptown Boulevard Cafés & Boutique Row',
    district: 'Seremban 2 · Centrio',
    x1: 12,
    y1: 36,
    x2: 20,
    y2: 42,
    doorX: 16,
    roof: 'roof_teal',
    wall: 'wall_pastel',
    template: 'mall',
    stampDescription: 'Lively open-air boulevard of dessert cafés and evening hangouts in Seremban 2.',
    extraProp: { label: 'Play Centrio Claw Arcade (+Serenity)', actionType: 'arcade_play' },
    npc: {
      id: 'npc_centrio',
      name: 'Chloe',
      role: 'Boutique Barista',
      hat: 'none',
      shirt: '#ec4899',
      shopId: 'gateway',
      favoriteItems: ['boba_tea', 'matcha_latte', 'pandan_cake'],
      greeting: 'Welcome to Centrio Square S2! Lovely breeze along the fountain plaza today.',
      chat: 'Mydin S2 is right next door and Masjid Hussain gleams just down the road.',
    },
  },
  {
    id: 'mydin_s2',
    name: 'Mydin Mall Seremban 2',
    subtitle: 'Wholesale Hypermarket & Community Plaza',
    district: 'Seremban 2 · Persiaran S2 B2',
    x1: 22,
    y1: 36,
    x2: 31,
    y2: 42,
    doorX: 27,
    roof: 'roof_blue',
    wall: 'wall_station',
    template: 'mart',
    stampDescription: 'Bustling Mydin Mall in Seremban 2 packed with local snacks, spices, and warm deals.',
    extraProp: { label: 'Browse Seremban 2 Community Board', actionType: 'newspaper' },
    npc: {
      id: 'npc_mydin_s2',
      name: 'Encik Azlan',
      role: 'Hypermarket Supervisor',
      hat: 'cap',
      shirt: '#0284c7',
      shopId: 'lotus_s2',
      favoriteItems: ['teh_tarik', 'pisang_goreng', 'kunyit'],
      greeting: 'Selamat datang ke Mydin Seremban 2! Fresh groceries and local treats inside.',
      chat: 'Families from S2 Heights and Sendayan drop by here every weekend.',
    },
  },
  {
    id: 'uptown_kopi',
    name: 'Uptown S2 Hailam Kopitiam',
    subtitle: 'Charcoal Roti Bakar & Nanyang Coffee',
    district: 'Seremban 2 · Uptown Avenue',
    x1: 12,
    y1: 66,
    x2: 19,
    y2: 72,
    doorX: 15,
    roof: 'roof_terracotta',
    wall: 'wall_cream',
    template: 'kopitiam',
    stampDescription: 'Modern Nanyang kopitiam in Uptown Avenue Seremban 2 famous for crisp toast and kopi.',
    extraProp: { label: 'Sit & Sip Hailam Kopi (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_uptown_kopi',
      name: 'Uncle Boon',
      role: 'Hailam Roaster',
      hat: 'none',
      shirt: '#fef3c7',
      shopId: 'kopitiam',
      favoriteItems: ['kopi_o', 'roti_bakar', 'siew_pau'],
      greeting: 'Morning! Fresh Hailam coffee and butter kaya toast ready for you!',
      chat: 'Even in modern Seremban 2, a classic marble-top kopitiam brings neighbours together.',
    },
  },
  {
    id: 's2_klinik',
    name: 'Klinik Kesihatan Seremban 2',
    subtitle: 'Public Family Health & Wellness Clinic',
    district: 'Seremban 2 · Jalan S2 A2',
    x1: 21,
    y1: 66,
    x2: 28,
    y2: 72,
    doorX: 24,
    roof: 'roof_lotus',
    wall: 'wall_station',
    template: 'clinic',
    stampDescription: 'Clean, friendly community clinic serving Seremban 2 families.',
    extraProp: { label: 'Rest & Checkup (Full Energy)', actionType: 'clinic_rest' },
    npc: {
      id: 'npc_s2_klinik',
      name: 'Dr. Farah',
      role: 'Family Physician',
      hat: 'tudung',
      shirt: '#14b8a6',
      shopId: 'wellness_cafe',
      favoriteItems: ['herbal_tea', 'mangosteen', 'bunga_raya'],
      greeting: 'Assalamualaikum! Drink plenty of water while exploring Seremban today.',
      chat: 'You can rest at our wellness bay whenever your energy runs low.',
    },
  },
  {
    id: 'balai_polis_s2',
    name: 'IPD Seremban · Balai Polis S2',
    subtitle: 'Seremban District Police Headquarters',
    district: 'Seremban 2 · Civic Hub',
    x1: 38,
    y1: 66,
    x2: 45,
    y2: 72,
    doorX: 41,
    roof: 'roof_blue',
    wall: 'wall_station',
    template: 'heritage',
    stampDescription: 'Seremban District Police complex keeping town streets peaceful and welcoming.',
    extraProp: { label: 'Check Town Traffic & Safety Notice', actionType: 'newspaper' },
    npc: {
      id: 'npc_polis_s2',
      name: 'Sarjan Razak',
      role: 'Community Liaison Officer',
      hat: 'cap',
      shirt: '#1d4ed8',
      favoriteItems: ['kopi_o', 'teh_ais', 'siew_pau'],
      greeting: 'Selamat sejahtera! Keeping every road from Seremban 2 to Paroi safe and calm.',
      chat: 'Right beside us stand the Seremban Court Complex and Fire Station.',
    },
  },
  {
    id: 'mahkamah_s2',
    name: 'Kompleks Mahkamah Seremban',
    subtitle: 'Seremban Civic Court Complex',
    district: 'Seremban 2 · Civic Hub',
    x1: 47,
    y1: 66,
    x2: 53,
    y2: 72,
    doorX: 50,
    roof: 'roof_station',
    wall: 'wall_cream',
    template: 'heritage',
    stampDescription: 'Stately civic landmark in Seremban 2’s administrative precinct.',
    extraProp: { label: 'Read Negeri Sembilan Civic Archive', actionType: 'library_read' },
    npc: {
      id: 'npc_mahkamah',
      name: 'Puan Nora',
      role: 'Civic Archivist',
      hat: 'tudung',
      shirt: '#6366f1',
      favoriteItems: ['pandan_cake', 'matcha_latte', 'bunga_raya'],
      greeting: 'Good day! Welcome to the Civic Precinct of Seremban 2.',
      chat: 'Our library shelves hold charming local histories of Sungai Ujong and Seremban.',
    },
  },
  {
    id: 'bomba_s2',
    name: 'Balai Bomba Seremban 2',
    subtitle: 'Fire & Rescue Civic Station',
    district: 'Seremban 2 · Civic Hub',
    x1: 38,
    y1: 36,
    x2: 44,
    y2: 42,
    doorX: 41,
    roof: 'roof_temple',
    wall: 'wall_station',
    template: 'workshop',
    stampDescription: 'Bright red Bomba station in Seremban 2 always ready to help the community.',
    extraProp: { label: 'Check Highway & Town Alert Feed', actionType: 'toll_pass' },
    npc: {
      id: 'npc_bomba',
      name: 'Abang Zul',
      role: 'Firefighter Captain',
      hat: 'cap',
      shirt: '#dc2626',
      favoriteItems: ['isotonic_drink', 'teh_ais', 'pisang_goreng'],
      greeting: 'Salam! Everything is calm and ready at Balai Bomba Seremban 2.',
      chat: 'The kids from nearby schools love waving at the shiny red fire engines!',
    },
  },
  {
    id: 'masjid_hussein',
    name: 'Masjid Hussain Seremban 2',
    subtitle: 'Iconic White Mosque of Seremban 2',
    district: 'Seremban 2 · Persiaran S2 B2',
    x1: 46,
    y1: 35,
    x2: 53,
    y2: 42,
    doorX: 49,
    roof: 'roof_teal',
    wall: 'wall_station',
    template: 'worship',
    stampDescription: 'Serene gleaming white mosque in Seremban 2 known for peaceful courtyard pools.',
    extraProp: { label: 'Quiet Courtyard Reflection (+Serenity)', actionType: 'incense' },
    npc: {
      id: 'npc_masjid_hussein',
      name: 'Imam Fauzi',
      role: 'Mosque Imam',
      hat: 'songkok',
      shirt: '#f8fafc',
      favoriteItems: ['bunga_raya', 'mangosteen', 'teh_tarik'],
      greeting: 'Assalamualaikum! Step into the cool shade of Masjid Hussain.',
      chat: 'Peaceful fountains and gentle breezes make this a favourite evening spot in S2.',
    },
  },
  {
    id: 'zenith_s2',
    name: 'Zenith International School',
    subtitle: 'S2 Heights Campus & Learning Hall',
    district: 'Seremban 2 · S2 Heights',
    x1: 12,
    y1: 16,
    x2: 19,
    y2: 22,
    doorX: 15,
    roof: 'roof_blue',
    wall: 'wall_cream',
    template: 'school',
    stampDescription: 'Bright campus in S2 Heights nurturing young readers and explorers.',
    extraProp: { label: 'Read Campus Library Book (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_zenith',
      name: 'Ms. Evelyn',
      role: 'Campus Librarian',
      hat: 'none',
      shirt: '#3b82f6',
      favoriteItems: ['pandan_cake', 'matcha_latte', 'bunga_raya'],
      greeting: 'Hello there! S2 Heights has such crisp morning air.',
      chat: 'Students often stroll down to S2 City Park after afternoon classes.',
    },
  },
  {
    id: 'matrix_club',
    name: 'd’Tempat Country Club',
    subtitle: 'Sendayan & S2 Heights Resort Clubhouse',
    district: 'S2 Heights · Sendayan Link',
    x1: 21,
    y1: 15,
    x2: 31,
    y2: 22,
    doorX: 26,
    roof: 'roof_minangkabau',
    wall: 'wall_cream',
    template: 'hotel',
    stampDescription: 'Spacious architectural resort clubhouse with breezy verandas and tea lounges.',
    extraProp: { label: 'Relax in Resort Lounge (Full Energy)', actionType: 'clinic_rest' },
    npc: {
      id: 'npc_matrix',
      name: 'Daniel',
      role: 'Club Concierge',
      hat: 'none',
      shirt: '#0f766e',
      shopId: 'club_lounge',
      favoriteItems: ['pandan_cake', 'kopi_o', 'sushi_set'],
      greeting: 'Welcome to d’Tempat Country Club! Feel free to unwind by our lounge.',
      chat: 'Families gather here for weekend swims, bowling, and afternoon tea.',
    },
  },
  {
    id: 'hill_park_s2',
    name: 'Hill Park S2 Clubhouse',
    subtitle: 'S2 Heights Hilltop Viewpoint Lounge',
    district: 'Seremban 2 · Hill Park',
    x1: 38,
    y1: 16,
    x2: 45,
    y2: 22,
    doorX: 41,
    roof: 'roof_green',
    wall: 'wall_pastel',
    template: 'hotel',
    stampDescription: 'Breezy hilltop clubhouse overlooking S2 Heights and distant green hills.',
    extraProp: { label: 'Admire Hilltop View & Almanac', actionType: 'bookshelf' },
    npc: {
      id: 'npc_hillpark',
      name: 'Jason',
      role: 'Resident Host',
      hat: 'none',
      shirt: '#16a34a',
      favoriteItems: ['matcha_latte', 'rambutan', 'kopi_o'],
      greeting: 'Hi neighbour! From Hill Park you can catch gorgeous golden sunsets over S2.',
      chat: 'Down the avenue lies Centrio, AEON S2, and the PLUS Highway.',
    },
  },
  {
    id: 's2_bakery',
    name: 'Artisan Roti Bakery S2',
    subtitle: 'Fresh Pandan Buns & Kampung Tarts',
    district: 'Seremban 2 · Plumeria',
    x1: 47,
    y1: 16,
    x2: 53,
    y2: 22,
    doorX: 50,
    roof: 'roof_terracotta',
    wall: 'wall_pastel',
    template: 'kopitiam',
    stampDescription: 'Warm neighbourhood bakery filling S2 Heights with pandan and butter scents.',
    extraProp: { label: 'Warm Oven Break (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_s2_bakery',
      name: 'Baker Nadia',
      role: 'Pastry Baker',
      hat: 'tudung',
      shirt: '#f59e0b',
      shopId: 'siew_pau',
      favoriteItems: ['kaya_puff', 'pandan_cake', 'teh_tarik'],
      greeting: 'Smell those warm pandan loaves and flaky kaya puffs straight from the oven!',
      chat: 'I learned half my pastry tricks from old-town bakers in Bandar Seremban.',
    },
  },
  {
    id: 's2_vet',
    name: 'Seremban 2 Vet & Pet Care',
    subtitle: 'Friendly Cats & Neighbourhood Pet Clinic',
    district: 'Seremban 2 · Uptown',
    x1: 12,
    y1: 79,
    x2: 19,
    y2: 85,
    doorX: 15,
    roof: 'roof_teal',
    wall: 'wall_cream',
    template: 'clinic',
    stampDescription: 'Cozy neighbourhood vet clinic looking after Seremban’s beloved town cats.',
    extraProp: { label: 'Read Pet Care Almanac (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_s2_vet',
      name: 'Dr. Mei Lin',
      role: 'Veterinarian',
      hat: 'none',
      shirt: '#06b6d4',
      favoriteItems: ['fish_tilapia', 'bunga_raya', 'matcha_latte'],
      greeting: 'Hello! Have you met Si Kelabu and Milo wandering outside near the malls?',
      chat: 'Giving the town cats a gentle pat always brightens your Serenity score!',
    },
  },
  {
    id: 's2_sport_hub',
    name: 'Sport Planet Seremban 2',
    subtitle: 'Indoor Futsal & Badminton Arena',
    district: 'Seremban 2 · Uptown',
    x1: 38,
    y1: 79,
    x2: 52,
    y2: 85,
    doorX: 45,
    roof: 'roof_green',
    wall: 'wall_station',
    template: 'sports',
    stampDescription: 'Airy indoor futsal and badminton complex buzzing with friendly evening games.',
    extraProp: { label: 'Play Friendly Futsal Drill (+Serenity)', actionType: 'track_lap' },
    npc: {
      id: 'npc_s2_sport',
      name: 'Coach Izwan',
      role: 'Futsal Trainer',
      hat: 'cap',
      shirt: '#10b981',
      shopId: 'paroi_hall',
      favoriteItems: ['isotonic_drink', 'pisang_goreng', 'teh_ais'],
      greeting: 'Ready for a match? Our courts stay lively right until midnight!',
      chat: 'If you love sports, visit Stadium Tuanku Abdul Rahman in Paroi too!',
    },
  },

  // =========================================================================
  // 2. SEREMBAN 2 SOUTH & RASAH KEMAYAN (8 Buildings)
  // =========================================================================
  {
    id: 'smk_seremban2',
    name: 'SMK Seremban 2',
    subtitle: 'Secondary School & Marching Band Field',
    district: 'Seremban 2 South',
    x1: 12,
    y1: 164,
    x2: 20,
    y2: 170,
    doorX: 16,
    roof: 'roof_blue',
    wall: 'wall_cream',
    template: 'school',
    stampDescription: 'Proud community secondary school at the southern heart of Seremban 2.',
    extraProp: { label: 'Browse School Heritage Library', actionType: 'library_read' },
    npc: {
      id: 'npc_smk_s2',
      name: 'Cikgu Noraini',
      role: 'History Teacher',
      hat: 'tudung',
      shirt: '#2563eb',
      favoriteItems: ['bunga_raya', 'teh_tarik', 'pandan_cake'],
      greeting: 'Selamat pagi! Welcome to SMK Seremban 2.',
      chat: 'Many of our students cycle past S2 City Park every crisp morning.',
    },
  },
  {
    id: 'sk_seremban2a',
    name: 'SK Seremban 2A',
    subtitle: 'Primary School & Garden Courtyard',
    district: 'Seremban 2 South',
    x1: 22,
    y1: 164,
    x2: 30,
    y2: 170,
    doorX: 26,
    roof: 'roof_teal',
    wall: 'wall_pastel',
    template: 'school',
    stampDescription: 'Cheerful primary school with hibiscus gardens along Persiaran S2.',
    extraProp: { label: 'Read Storybooks (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_sk_s2a',
      name: 'Cikgu Haris',
      role: 'Art Teacher',
      hat: 'songkok',
      shirt: '#0d9488',
      favoriteItems: ['kaya_puff', 'bunga_raya', 'siew_pau'],
      greeting: 'Hi! Our pupils painted murals of Taman Tasik and Pasar Besar this week.',
      chat: 'Teaching young kids to love our hometown makes every day rewarding.',
    },
  },
  {
    id: 'rk_golf',
    name: 'Rasah Kemayan Golf Club',
    subtitle: 'Leafy Fairways & Lake Veranda',
    district: 'Rasah Kemayan · S2 East',
    x1: 38,
    y1: 164,
    x2: 51,
    y2: 170,
    doorX: 44,
    roof: 'roof_green',
    wall: 'wall_cream',
    template: 'sports',
    stampDescription: 'Lush green golf pavilion nestled between Seremban 2 and Mambau.',
    extraProp: { label: 'Practice Putting Green (+Serenity)', actionType: 'track_lap' },
    npc: {
      id: 'npc_rk_golf',
      name: 'Mr. Tan',
      role: 'Club Pro',
      hat: 'straw',
      shirt: '#15803d',
      shopId: 'club_lounge',
      favoriteItems: ['isotonic_drink', 'kopi_o', 'pandan_cake'],
      greeting: 'Good day! Quiet breeze across the Rasah Kemayan fairways.',
      chat: 'Early mornings here feel just like a tropical resort.',
    },
  },
  {
    id: 's2_dimsum',
    name: 'Restoran Dim Sum S2',
    subtitle: 'Steaming Bamboo Baskets & Morning Tea',
    district: 'Seremban 2 · Garden Homes',
    x1: 12,
    y1: 184,
    x2: 19,
    y2: 190,
    doorX: 15,
    roof: 'roof_temple',
    wall: 'wall_cream',
    template: 'kopitiam',
    stampDescription: 'Popular Garden Homes breakfast house serving steaming dim sum and pu-erh tea.',
    extraProp: { label: 'Enjoy Morning Tea & Dim Sum (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_s2_dimsum',
      name: 'Chef Wong',
      role: 'Dim Sum Master',
      hat: 'cap',
      shirt: '#ef4444',
      shopId: 'siew_pau',
      favoriteItems: ['kopi_o', 'siew_pau', 'fish_tilapia'],
      greeting: 'Fresh har gow, siew mai, and Seremban Siew Pau steaming hot!',
      chat: 'Weekends at Garden Homes always start with a loud, happy yum cha breakfast.',
    },
  },
  {
    id: 's2_mamak',
    name: 'Nasi Kandar Pelita S2',
    subtitle: '24-Hour Roti Canai & Teh Tarik Corner',
    district: 'Seremban 2 · Garden Homes',
    x1: 21,
    y1: 184,
    x2: 29,
    y2: 190,
    doorX: 25,
    roof: 'roof_terracotta',
    wall: 'wall_pastel',
    template: 'kopitiam',
    stampDescription: 'Warm glowing mamak bistro loved by night-owls and highway travellers alike.',
    extraProp: { label: 'Sip Frothy Teh Tarik (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_s2_mamak',
      name: 'Abang Yusuf',
      role: 'Teh Tarik Maestro',
      hat: 'none',
      shirt: '#f97316',
      shopId: 'kopitiam',
      favoriteItems: ['teh_tarik', 'teh_ais', 'masak_lemak'],
      greeting: 'Boss, mau Teh Tarik kurang manis atau Roti Canai banjir? Duduk lah!',
      chat: 'Rain or shine, the mamak corner in Seremban 2 never sleeps.',
    },
  },
  {
    id: 's2_pharmacy',
    name: 'Alpro Pharmacy Seremban 2',
    subtitle: 'Neighbourhood Apothecary & Health Advice',
    district: 'Seremban 2 · Saujana',
    x1: 38,
    y1: 184,
    x2: 44,
    y2: 190,
    doorX: 41,
    roof: 'roof_blue',
    wall: 'wall_station',
    template: 'clinic',
    stampDescription: 'Trusted neighbourhood pharmacy stocking herbal remedies and cooling drinks.',
    extraProp: { label: 'Quick Wellness Refresh (Full Energy)', actionType: 'clinic_rest' },
    npc: {
      id: 'npc_s2_pharm',
      name: 'Pharmacist Kevin',
      role: 'Community Pharmacist',
      hat: 'none',
      shirt: '#0284c7',
      shopId: 'wellness_cafe',
      favoriteItems: ['herbal_tea', 'isotonic_drink', 'mangosteen'],
      greeting: 'Welcome to Alpro S2! Try our cooling herbal tea for hot afternoons.',
      chat: 'Healthy habits and calm walks keep Serenity high.',
    },
  },
  {
    id: 's2_petrol',
    name: 'Petronas Station S2',
    subtitle: 'Mesra Café & Mambau Highway Pitstop',
    district: 'Seremban 2 · Mambau Link',
    x1: 46,
    y1: 184,
    x2: 53,
    y2: 190,
    doorX: 49,
    roof: 'roof_teal',
    wall: 'wall_station',
    template: 'mart',
    stampDescription: 'Teal Petronas Kedai Mesra pitstop serving travellers heading toward Mambau and PD.',
    extraProp: { label: 'Check Port Dickson Highway Feed', actionType: 'toll_pass' },
    npc: {
      id: 'npc_s2_petrol',
      name: 'Firdaus',
      role: 'Mesra Attendant',
      hat: 'cap',
      shirt: '#0d9488',
      shopId: 'terminal_one',
      favoriteItems: ['isotonic_drink', 'siew_pau', 'kopi_o'],
      greeting: 'Selamat datang ke Kedai Mesra! Topping up snacks before heading down Mambau?',
      chat: 'Drive south past Plaza Tol Mambau and you’re on your way to Port Dickson beaches!',
    },
  },
  {
    id: 'mambau_tol',
    name: 'Plaza Tol Mambau (SPDH)',
    subtitle: 'Seremban – Port Dickson Highway Toll Gate',
    district: 'Mambau · Port Dickson Link',
    x1: 12,
    y1: 196,
    x2: 22,
    y2: 202,
    doorX: 17,
    roof: 'roof_blue',
    wall: 'wall_station',
    template: 'workshop',
    stampDescription: 'Southern highway gateway linking Seremban 2 to Mambau and the Port Dickson coast.',
    extraProp: { label: 'Check SPDH Highway Traffic', actionType: 'toll_pass' },
    npc: {
      id: 'npc_mambau_tol',
      name: 'Officer Aida',
      role: 'SPDH Highway Inspector',
      hat: 'tudung',
      shirt: '#2563eb',
      shopId: 'toll_booth',
      favoriteItems: ['teh_ais', 'tng_card', 'kopi_o'],
      greeting: 'Welcome to Plaza Tol Mambau! Breezy coastal wind drifting up from Port Dickson.',
      chat: 'Weekend sunset trips from Seremban to PD are only half an hour away!',
    },
  },

  // =========================================================================
  // 3. GATEWAY NORTH, LOBAK, OAKLAND & SEREMBAN 3 (14 Buildings)
  // =========================================================================
  {
    id: 'lobak_roast',
    name: 'Kedai Daging Panggang Lobak',
    subtitle: 'Famous Char-Roasted Delicacies',
    district: 'Jalan Lobak',
    x1: 76,
    y1: 18,
    x2: 82,
    y2: 24,
    doorX: 79,
    roof: 'roof_terracotta',
    wall: 'wall_brick',
    template: 'kopitiam',
    stampDescription: 'Beloved Jalan Lobak shopfront famous across Seremban for savoury glazed roasts.',
    extraProp: { label: 'Try Warm Roast & Kopi (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_lobak_roast',
      name: 'Uncle Fong',
      role: 'Master Roaster',
      hat: 'none',
      shirt: '#b91c1c',
      shopId: 'lotus_s2',
      favoriteItems: ['kopi_o', 'siew_pau', 'rambutan'],
      greeting: 'Smell that smoky glaze! Fresh out of the Lobak charcoal pit!',
      chat: 'Jalan Lobak is packed with heritage eateries loved by generations.',
    },
  },
  {
    id: 'chan_wa',
    name: 'SMJK Chan Wa Seremban',
    subtitle: 'Historic Hilltop Heritage School',
    district: 'Jalan Temiang · Lobak',
    x1: 87,
    y1: 18,
    x2: 94,
    y2: 24,
    doorX: 90,
    roof: 'roof_station',
    wall: 'wall_cream',
    template: 'school',
    stampDescription: 'Century-old Seremban school with leafy courtyards overlooking Lobak.',
    extraProp: { label: 'Read Alumni Chronicle (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_chan_wa',
      name: 'Principal Lim',
      role: 'School Principal',
      hat: 'none',
      shirt: '#475569',
      favoriteItems: ['kopi_o', 'bunga_raya', 'pandan_cake'],
      greeting: 'Welcome to SMJK Chan Wa! Generations of Seremban students walked these halls.',
      chat: 'Every morning you can smell beef noodles wafting up from Jalan Lobak.',
    },
  },
  {
    id: 'lobak_kopi',
    name: 'Restoran Yee Kee Beef Noodles',
    subtitle: 'Classic Seremban Hakka Beef Noodles',
    district: 'Taman Lobak',
    x1: 96,
    y1: 18,
    x2: 102,
    y2: 24,
    doorX: 99,
    roof: 'roof_terracotta',
    wall: 'wall_cream',
    template: 'kopitiam',
    stampDescription: 'Iconic Seremban noodle house serving rich broth and springy Hakka noodles.',
    extraProp: { label: 'Sit for Hot Kopi & Broth (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_lobak_kopi',
      name: 'Auntie Yee',
      role: 'Noodle Chef',
      hat: 'none',
      shirt: '#ca8a04',
      shopId: 'oakland',
      favoriteItems: ['kopi_o', 'cili_api', 'fish_patin'],
      greeting: 'Dry noodles with sesame oil or soup? Either way, Seremban style is unbeatable!',
      chat: 'Travellers drive straight from the PLUS Highway exit just for Seremban beef noodles.',
    },
  },
  {
    id: 'minang_seafood',
    name: 'Restoran Nelayan Seafood',
    subtitle: 'Salted Egg Crab & River Fish Dining',
    district: 'Jalan Labu · Kemayan',
    x1: 108,
    y1: 18,
    x2: 117,
    y2: 24,
    doorX: 112,
    roof: 'roof_blue',
    wall: 'wall_cream',
    template: 'kopitiam',
    stampDescription: 'Evening seafood dining hall in Kemayan loved by big Seremban family gatherings.',
    extraProp: { label: 'Admire Koi Tank & Menu (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_nelayan',
      name: 'Chef Muthu',
      role: 'Wok Chef',
      hat: 'none',
      shirt: '#ea580c',
      shopId: 'pasar_fruit',
      favoriteItems: ['fish_patin', 'fish_kelah', 'cili_api'],
      greeting: 'Vanakkam! Got fresh Patin or Tilapia from Taman Tasik? Bring it by!',
      chat: 'Our kitchen sits just north of KPJ Seremban and Palm Mall.',
    },
  },
  {
    id: 'kuil_kepayang',
    name: 'Kuil Sri Bala Thandayuthapani',
    subtitle: 'Ornate South Indian Hilltop Temple',
    district: 'Jalan Labu · Kepayang',
    x1: 76,
    y1: 36,
    x2: 82,
    y2: 42,
    doorX: 79,
    roof: 'roof_temple',
    wall: 'wall_temple',
    template: 'worship',
    stampDescription: 'Colourful gopuram shrine on Jalan Labu radiating morning bells and incense.',
    extraProp: { label: 'Light Camphor Lamp (+Serenity)', actionType: 'incense' },
    npc: {
      id: 'npc_kuil_kepayang',
      name: 'Priest Rajan',
      role: 'Temple Priest',
      hat: 'none',
      shirt: '#facc15',
      favoriteItems: ['bunga_raya', 'mangosteen', 'rambutan'],
      greeting: 'Vanakkam! May peace and light guide your footsteps through Seremban.',
      chat: 'Fresh hibiscus garlands adorn the shrine every sunrise.',
    },
  },
  {
    id: 'tokong_lobak',
    name: 'Centipede Temple (Then Sze Khoon)',
    subtitle: 'Hilltop Heritage Shrine & Giant Incense',
    district: 'Bukit Jung · Lobak North',
    x1: 87,
    y1: 36,
    x2: 94,
    y2: 42,
    doorX: 90,
    roof: 'roof_temple',
    wall: 'wall_brick',
    template: 'worship',
    stampDescription: 'Famous 1864 hilltop temple in Seremban overlooking the whole valley.',
    extraProp: { label: 'Ring Wishing Bell (+Serenity)', actionType: 'incense' },
    npc: {
      id: 'npc_tokong_lobak',
      name: 'Master Chen',
      role: 'Shrine Guardian',
      hat: 'none',
      shirt: '#dc2626',
      favoriteItems: ['mangosteen', 'bunga_raya', 'herbal_tea'],
      greeting: 'Amituofo! Climb the hilltop breeze and gaze out across Bandar Seremban.',
      chat: 'Visitors from across Malaysia climb our steps for luck and serenity.',
    },
  },
  {
    id: 'kpj_seremban',
    name: 'KPJ Seremban Specialist Hospital',
    subtitle: 'Kemayan Square Medical Centre',
    district: 'Kemayan Square',
    x1: 96,
    y1: 36,
    x2: 102,
    y2: 42,
    doorX: 99,
    roof: 'roof_lotus',
    wall: 'wall_station',
    template: 'clinic',
    stampDescription: 'Modern specialist medical tower right beside Palm Mall and Kemayan Square.',
    extraProp: { label: 'Wellness Check & Rest (Full Energy)', actionType: 'clinic_rest' },
    npc: {
      id: 'npc_kpj',
      name: 'Dr. Chong',
      role: 'Specialist Doctor',
      hat: 'none',
      shirt: '#0d9488',
      shopId: 'wellness_cafe',
      favoriteItems: ['herbal_tea', 'kopi_o', 'bunga_raya'],
      greeting: 'Good morning! Rest here anytime if exploring Palm Mall wears you out.',
      chat: 'Palm Mall is literally a one-minute stroll south from our entrance!',
    },
  },
  {
    id: 'd_sora_hotel',
    name: 'Palm Seremban Hotel',
    subtitle: 'Kemayan Square Boutique Stay',
    district: 'Kemayan Square',
    x1: 108,
    y1: 36,
    x2: 117,
    y2: 42,
    doorX: 112,
    roof: 'roof_mall',
    wall: 'wall_station',
    template: 'hotel',
    stampDescription: 'Cozy city hotel connected to Kemayan Square and Palm Mall Seremban.',
    extraProp: { label: 'Rest on Plush Lobby Sofa (Full Energy)', actionType: 'clinic_rest' },
    npc: {
      id: 'npc_palm_hotel',
      name: 'Sasha',
      role: 'Front Desk Manager',
      hat: 'none',
      shirt: '#b45309',
      shopId: 'club_lounge',
      favoriteItems: ['boba_tea', 'pandan_cake', 'siew_pau'],
      greeting: 'Welcome to Palm Seremban Hotel! Guests love walking straight into Palm Mall.',
      chat: 'From our upper windows you can see the PLUS Highway and Bukit Jung hills.',
    },
  },
  {
    id: 'oakland_toyota',
    name: 'Seremban Auto City (Oakland)',
    subtitle: 'Showroom & Express Tyre Service',
    district: 'Taman Oakland · Jalan Haruan',
    x1: 76,
    y1: 72,
    x2: 82,
    y2: 78,
    doorX: 79,
    roof: 'roof_blue',
    wall: 'wall_station',
    template: 'workshop',
    stampDescription: 'Sleek automotive hub along Taman Oakland’s Jalan Haruan commercial row.',
    extraProp: { label: 'Tune Kapcai & Cruise Mode (Shift)', actionType: 'moto_service' },
    npc: {
      id: 'npc_oakland_auto',
      name: 'Mechanic Sam',
      role: 'Service Advisor',
      hat: 'cap',
      shirt: '#2563eb',
      shopId: 'mike_man',
      favoriteItems: ['teh_ais', 'kapcai_keychain', 'isotonic_drink'],
      greeting: 'Hey there! We keep Seremban commuters rolling smoothly across the highway!',
      chat: 'Mike & Man Motor down in Rasah Jaya and us share plenty of happy riders.',
    },
  },
  {
    id: 'oakland_mart',
    name: '99 Speedmart Taman Oakland',
    subtitle: 'Everyday Groceries & Cold Drinks',
    district: 'Taman Oakland · Jalan Haruan',
    x1: 76,
    y1: 92,
    x2: 82,
    y2: 98,
    doorX: 79,
    roof: 'roof_green',
    wall: 'wall_cream',
    template: 'mart',
    stampDescription: 'Handy neighbourhood mini-market in Taman Oakland stocked with cold drinks and snacks.',
    extraProp: { label: 'Read Neighbourhood Notice Board', actionType: 'newspaper' },
    npc: {
      id: 'npc_oakland_mart',
      name: 'Ainul',
      role: 'Store Cashier',
      hat: 'tudung',
      shirt: '#16a34a',
      shopId: 'warung_koop',
      favoriteItems: ['pisang_goreng', 'teh_ais', 'kaya_puff'],
      greeting: 'Welcome to Oakland Mini-Mart! Quick snacks right before the S2 overpass!',
      chat: 'Cross the overpass south of here and you’re straight at AEON Mall Seremban 2.',
    },
  },
  {
    id: 'rasah_jaya_clinic',
    name: 'Poliklinik Rasah Jaya',
    subtitle: 'Family Clinic & Evening Pharmacy',
    district: 'Jalan Rasah Jaya',
    x1: 88,
    y1: 123,
    x2: 98,
    y2: 130,
    doorX: 93,
    roof: 'roof_teal',
    wall: 'wall_station',
    template: 'clinic',
    stampDescription: 'Warm community clinic serving Jalan Rasah Jaya and Taman Oakland South.',
    extraProp: { label: 'Quick Checkup & Rest (Full Energy)', actionType: 'clinic_rest' },
    npc: {
      id: 'npc_rj_clinic',
      name: 'Dr. Suresh',
      role: 'General Practitioner',
      hat: 'none',
      shirt: '#0d9488',
      shopId: 'wellness_cafe',
      favoriteItems: ['herbal_tea', 'kopi_o', 'mangosteen'],
      greeting: 'Good day! Take a short rest at our clinic anytime you pass Rasah Jaya.',
      chat: 'Further south lies UiTM Seremban 3 and the bustling Rasah Jaya market!',
    },
  },
  {
    id: 'seremban3_uitm',
    name: 'UiTM Kampus Seremban 3',
    subtitle: 'University Campus & Tun Abdul Razak Library',
    district: 'Seremban 3',
    x1: 87,
    y1: 179,
    x2: 95,
    y2: 188,
    doorX: 91,
    roof: 'roof_minangkabau',
    wall: 'wall_cream',
    template: 'school',
    stampDescription: 'Vibrant university campus in Seremban 3 known for student cafés and library halls.',
    extraProp: { label: 'Study at Campus Library (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_uitm',
      name: 'Prof. Kamal',
      role: 'University Lecturer',
      hat: 'songkok',
      shirt: '#7c3aed',
      favoriteItems: ['kopi_o', 'pandan_cake', 'bunga_raya'],
      greeting: 'Selamat datang to UiTM Seremban 3! Our campus is buzzing with friendly students.',
      chat: 'After lectures, everyone gathers at Kafe Siswa next door for teh ais and snacks.',
    },
  },
  {
    id: 'seremban3_kopi',
    name: 'Kafe Siswa Seremban 3',
    subtitle: 'Student Hangout, Boba & Waffles',
    district: 'Seremban 3',
    x1: 96,
    y1: 181,
    x2: 102,
    y2: 188,
    doorX: 99,
    roof: 'roof_terracotta',
    wall: 'wall_pastel',
    template: 'kopitiam',
    stampDescription: 'Lively student café beside UiTM Seremban 3 filled with acoustic music and boba.',
    extraProp: { label: 'Sip Student Special Kopi (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_s3_kopi',
      name: 'Zara',
      role: 'Student Barista',
      hat: 'tudung',
      shirt: '#a855f7',
      shopId: 'palm_mall',
      favoriteItems: ['boba_tea', 'matcha_latte', 'siew_pau'],
      greeting: 'Hey! Grab a Gula Melaka Boba or Kaya Puff at student-friendly prices!',
      chat: 'Our café looks straight onto the lively Persiaran Seremban 3 boulevard.',
    },
  },
  {
    id: 'rasah_jaya_pasar',
    name: 'Pasar Taman Rasah Jaya',
    subtitle: 'Morning Wet Market & Kuih Stalls',
    district: 'Taman Rasah Jaya',
    x1: 108,
    y1: 180,
    x2: 117,
    y2: 188,
    doorX: 112,
    roof: 'roof_green',
    wall: 'wall_brick',
    template: 'mart',
    stampDescription: 'Bustling Rasah Jaya morning market packed with fresh greens, kuih, and fruit.',
    extraProp: { label: 'Cook Kampung Spice Sample (+Serenity)', actionType: 'incense' },
    npc: {
      id: 'npc_rj_pasar',
      name: 'Mak Cik Salmah',
      role: 'Kuih Vendor',
      hat: 'tudung',
      shirt: '#16a34a',
      shopId: 'pasar_fruit',
      favoriteItems: ['rambutan', 'cili_api', 'fish_tilapia'],
      greeting: 'Assalamualaikum! Fresh rambutan, kuih lapis, and spicy cili api here!',
      chat: 'Folks from Seremban 3 and Mambau shop here every single morning.',
    },
  },

  // =========================================================================
  // 4. DOWNTOWN SEREMBAN, TEMIANG NORTH, TASIK & JALAN RASAH (19 Buildings)
  // =========================================================================
  {
    id: 'temiang_roast',
    name: 'Restoran Hakka Mee Temiang',
    subtitle: 'Jalan Temiang Heritage Breakfast House',
    district: 'Jalan Temiang · North',
    x1: 135,
    y1: 14,
    x2: 143,
    y2: 20,
    doorX: 139,
    roof: 'roof_terracotta',
    wall: 'wall_cream',
    template: 'kopitiam',
    stampDescription: 'Traditional morning noodle house along leafy Jalan Temiang.',
    extraProp: { label: 'Sit for Morning Kopi & Noodles (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_temiang',
      name: 'Ah Seng',
      role: 'Hakka Noodle Cook',
      hat: 'none',
      shirt: '#ffffff',
      shopId: 'oakland',
      favoriteItems: ['kopi_o', 'siew_pau', 'fish_tilapia'],
      greeting: 'Morning! Springy Hakka noodles tossed in aromatic lard oil and garlic!',
      chat: 'Jalan Temiang connects straight down to Jalan Tun Dr Ismail and Pasar Besar.',
    },
  },
  {
    id: 'chong_hwak',
    name: 'Sekolah Tinggi Chung Hua Seremban',
    subtitle: 'Historic Tun Dr Ismail Campus',
    district: 'Jalan Tun Dr Ismail',
    x1: 152,
    y1: 14,
    x2: 163,
    y2: 20,
    doorX: 157,
    roof: 'roof_blue',
    wall: 'wall_station',
    template: 'school',
    stampDescription: 'Prestigious century-old Seremban campus with shady rain trees.',
    extraProp: { label: 'Read Heritage School Archive (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_chhs',
      name: 'Teacher Ong',
      role: 'Literature Teacher',
      hat: 'none',
      shirt: '#0284c7',
      favoriteItems: ['bunga_raya', 'herbal_tea', 'pandan_cake'],
      greeting: 'Welcome! Our campus overlooks the rolling hills north of old-town Seremban.',
      chat: 'Students love taking evening walks by Taman Tasik Seremban.',
    },
  },
  {
    id: 'royale_chulan',
    name: 'Royale Chulan Seremban',
    subtitle: 'Lakeview Minangkabau Grand Hotel',
    district: 'Jalan Dato’ A.S. Dawood',
    x1: 202,
    y1: 14,
    x2: 213,
    y2: 20,
    doorX: 207,
    roof: 'roof_minangkabau',
    wall: 'wall_station',
    template: 'hotel',
    stampDescription: 'Grand Minangkabau-roofed luxury hotel overlooking Taman Tasik Seremban.',
    extraProp: { label: 'Unwind in Grand Suite (Full Energy)', actionType: 'clinic_rest' },
    npc: {
      id: 'npc_royale',
      name: 'Chef Azman',
      role: 'Banquet Chef',
      hat: 'cap',
      shirt: '#f8fafc',
      shopId: 'club_lounge',
      favoriteItems: ['masak_lemak', 'fish_kelah', 'durian'],
      greeting: 'Selamat datang ke Royale Chulan Seremban! Our Minangkabau horn roof is iconic!',
      chat: 'Guests visit from Kuala Lumpur just for our traditional Negeri Sembilan buffet.',
    },
  },
  {
    id: 'church_visitation',
    name: 'Church of The Visitation (1848)',
    subtitle: 'Seremban’s Oldest Heritage Gothic Church',
    district: 'Jalan Yam Tuan · Heritage',
    x1: 135,
    y1: 31,
    x2: 143,
    y2: 37,
    doorX: 139,
    roof: 'roof_station',
    wall: 'wall_cream',
    template: 'worship',
    stampDescription: 'Peaceful 1848 heritage sanctuary with stained glass along Jalan Yam Tuan.',
    extraProp: { label: 'Quiet Sanctuary Reflection (+Serenity)', actionType: 'incense' },
    npc: {
      id: 'npc_visitation',
      name: 'Father Joseph',
      role: 'Parish Priest',
      hat: 'none',
      shirt: '#1e293b',
      favoriteItems: ['bunga_raya', 'pandan_cake', 'kopi_o'],
      greeting: 'Peace be with you! This church has watched Seremban grow since 1848.',
      chat: 'Right down this historic street stand Wesley Church, Sri Maha Mariamman, and Pasar Besar.',
    },
  },
  {
    id: 'wesley_church',
    name: 'Wesley Methodist Church',
    subtitle: '1900s Heritage Hall & Bell Tower',
    district: 'Jalan Lee Sam',
    x1: 152,
    y1: 31,
    x2: 159,
    y2: 37,
    doorX: 155,
    roof: 'roof_terracotta',
    wall: 'wall_station',
    template: 'worship',
    stampDescription: 'Tranquil century-old Methodist sanctuary tucked along Jalan Lee Sam.',
    extraProp: { label: 'Pause for Quiet Reflection (+Serenity)', actionType: 'incense' },
    npc: {
      id: 'npc_wesley',
      name: 'Elder Grace',
      role: 'Choir Director',
      hat: 'none',
      shirt: '#6366f1',
      favoriteItems: ['bunga_raya', 'teh_tarik', 'kaya_puff'],
      greeting: 'Welcome! Soft organ melodies drift across Jalan Lee Sam on Sunday mornings.',
      chat: 'Notice how Seremban’s churches, temples, and mosques stand side by side in harmony.',
    },
  },
  {
    id: 'sri_mariamman',
    name: 'Kuil Sri Maha Mariamman',
    subtitle: 'Jalan Yam Tuan Historic Hindu Temple',
    district: 'Jalan Yam Tuan',
    x1: 161,
    y1: 31,
    x2: 167,
    y2: 37,
    doorX: 164,
    roof: 'roof_temple',
    wall: 'wall_temple',
    template: 'worship',
    stampDescription: 'Vibrant heritage temple near Jalan Dato’ Bandar Tunggal adorned with floral carvings.',
    extraProp: { label: 'Light Scented Incense (+Serenity)', actionType: 'incense' },
    npc: {
      id: 'npc_mariamman',
      name: 'Mr. Krishnan',
      role: 'Temple Trustee',
      hat: 'none',
      shirt: '#eab308',
      favoriteItems: ['bunga_raya', 'mangosteen', 'teh_tarik'],
      greeting: 'Vanakkam! Come admire the intricate carvings inside Kuil Sri Maha Mariamman.',
      chat: 'Our bells chime softly right beside the old-town shophouses.',
    },
  },
  {
    id: 'kgv_school',
    name: 'SMK King George V (KGV)',
    subtitle: '1928 Heritage Premier School',
    district: 'Jalan Zaaba · Hose',
    x1: 187,
    y1: 31,
    x2: 196,
    y2: 37,
    doorX: 191,
    roof: 'roof_station',
    wall: 'wall_station',
    template: 'school',
    stampDescription: 'Storied 1928 Seremban school building with sweeping green playing fields.',
    extraProp: { label: 'Read 1928 KGV Chronicle (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_kgv',
      name: 'Cikgu Rahman',
      role: 'Senior Educator',
      hat: 'songkok',
      shirt: '#991b1b',
      favoriteItems: ['kopi_o', 'siew_pau', 'bunga_raya'],
      greeting: 'Welcome to SMK King George V — Georgians since 1928!',
      chat: 'Our old white arches sit just north of Masjid Negeri and Padang MPS.',
    },
  },
  {
    id: 'galeri_diraja',
    name: 'Galeri Diraja Tuanku Ja’afar',
    subtitle: 'Negeri Sembilan Royal Heritage Gallery',
    district: 'Taman Tasik North',
    x1: 202,
    y1: 31,
    x2: 210,
    y2: 37,
    doorX: 206,
    roof: 'roof_mall',
    wall: 'wall_station',
    template: 'heritage',
    stampDescription: 'Elegant royal museum preserving Negeri Sembilan’s regal history beside Taman Tasik.',
    extraProp: { label: 'Explore Royal Archive (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_galeri',
      name: 'Curator Nadia',
      role: 'Museum Curator',
      hat: 'tudung',
      shirt: '#ca8a04',
      shopId: 'craft_shop',
      favoriteItems: ['batik_scarf', 'bunga_raya', 'pandan_cake'],
      greeting: 'Welcome to Galeri Diraja Tuanku Ja’afar! Admire the regal heritage exhibits.',
      chat: 'The Minangkabau songket textiles on display are woven with golden thread.',
    },
  },
  {
    id: 'wisma_negeri',
    name: 'Wisma Negeri Sembilan',
    subtitle: 'State Secretariat & Clock Courtyard',
    district: 'Jalan Dato’ Abdul Malek',
    x1: 212,
    y1: 31,
    x2: 221,
    y2: 37,
    doorX: 216,
    roof: 'roof_minangkabau',
    wall: 'wall_station',
    template: 'heritage',
    stampDescription: 'Grand Minangkabau-horned state administrative palace overlooking Seremban town.',
    extraProp: { label: 'Read State Heritage Plaque (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_wisma_negeri',
      name: 'Dato’ Roslan',
      role: 'Town Planner',
      hat: 'songkok',
      shirt: '#1e3a8a',
      favoriteItems: ['kopi_o', 'masak_lemak', 'batik_scarf'],
      greeting: 'Selamat datang ke Wisma Negeri! Nine districts united under one Minangkabau roof.',
      chat: 'Look down the avenue and you’ll see Taman Tasik sparkling in the sun.',
    },
  },
  {
    id: 'haji_shariff',
    name: 'Cendol Haji Shariff (1932)',
    subtitle: 'Legendary Seremban Cendol & Rojak',
    district: 'Jalan Yam Tuan',
    x1: 135,
    y1: 44,
    x2: 143,
    y2: 50,
    doorX: 139,
    roof: 'roof_green',
    wall: 'wall_cream',
    template: 'kopitiam',
    stampDescription: 'Beloved 1932 heritage stall serving icy gula melaka cendol and crispy rojak.',
    extraProp: { label: 'Sip Chilled Cendol Break (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_shariff',
      name: 'Encik Shariff',
      role: 'Cendol Heritage Master',
      hat: 'songkok',
      shirt: '#16a34a',
      shopId: 'tasik_kiosk',
      favoriteItems: ['cendol_durian', 'durian', 'teh_ais'],
      greeting: 'Since 1932! Nothing cools a warm Seremban afternoon like fresh santan cendol!',
      chat: 'Pasar Besar is just across the corner, and Padang MPS sits down Jalan Yam Tuan.',
    },
  },
  {
    id: 'seremban_prima',
    name: 'Seremban Prima Mall',
    subtitle: 'Town-Center Shopping & Cinema Atrium',
    district: 'Jalan Dato’ Bandar Tunggal West',
    x1: 121,
    y1: 84,
    x2: 128,
    y2: 91,
    doorX: 125,
    roof: 'roof_mall',
    wall: 'wall_station',
    template: 'mall',
    stampDescription: 'Downtown lifestyle mall steps from KTM Seremban and Terminal One.',
    extraProp: { label: 'Play Prima Arcade Game (+Serenity)', actionType: 'arcade_play' },
    npc: {
      id: 'npc_prima',
      name: 'Melissa',
      role: 'Mall Event Host',
      hat: 'none',
      shirt: '#f59e0b',
      shopId: 'palm_mall',
      favoriteItems: ['boba_tea', 'siew_pau', 'kaya_puff'],
      greeting: 'Welcome to Seremban Prima! Right next to Stesen Keretapi Seremban!',
      chat: 'Commuters love grabbing cold boba here before catching the evening train.',
    },
  },
  {
    id: 'library_ns',
    name: 'Perpustakaan Awam Negeri Sembilan',
    subtitle: 'State Public Library & Reading Garden',
    district: 'Jalan Yam Tuan East',
    x1: 202,
    y1: 65,
    x2: 210,
    y2: 71,
    doorX: 206,
    roof: 'roof_blue',
    wall: 'wall_pastel',
    template: 'school',
    stampDescription: 'Peaceful state library filled with Malaysian folktales and quiet study corners.',
    extraProp: { label: 'Read Negeri Sembilan History (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_lib_ns',
      name: 'Puan Mariam',
      role: 'Chief Librarian',
      hat: 'tudung',
      shirt: '#4f46e5',
      favoriteItems: ['pandan_cake', 'matcha_latte', 'bunga_raya'],
      greeting: 'Shh… welcome! Grab a sunny window seat and explore Seremban’s rich archives.',
      chat: 'Masjid Negeri is our immediate neighbour right along Jalan Dato’ Hamzah.',
    },
  },
  {
    id: 'istana_hinggap',
    name: 'Istana Hinggap Seremban',
    subtitle: 'Royal Courtyard Pavilion',
    district: 'Jalan Dato’ Hamzah',
    x1: 212,
    y1: 65,
    x2: 221,
    y2: 71,
    doorX: 216,
    roof: 'roof_minangkabau',
    wall: 'wall_cream',
    template: 'heritage',
    stampDescription: 'Regal traditional Minangkabau timber pavilion framed by angsana trees.',
    extraProp: { label: 'Strike Heritage Gong (+Serenity)', actionType: 'caklempong', payload: '1' },
    npc: {
      id: 'npc_istana_hinggap',
      name: 'Tok Penghulu Idris',
      role: 'Heritage Custodian',
      hat: 'songkok',
      shirt: '#b45309',
      shopId: 'craft_shop',
      favoriteItems: ['batik_scarf', 'bunga_raya', 'masak_lemak'],
      greeting: 'Salam sejahtera! Notice the hand-carved timber pillars and Minangkabau eaves.',
      chat: 'Our Adat Perpatih heritage lives on proudly in every wooden joint here.',
    },
  },
  {
    id: 'taman_tasik_hotel',
    name: 'Klana Resort Seremban',
    subtitle: 'Tropical Garden Resort & Tea Veranda',
    district: 'Jalan Penghulu Cantik',
    x1: 202,
    y1: 79,
    x2: 211,
    y2: 85,
    doorX: 206,
    roof: 'roof_terracotta',
    wall: 'wall_cream',
    template: 'hotel',
    stampDescription: 'Lush tropical garden hotel tucked quietly beside Taman Tasik Seremban.',
    extraProp: { label: 'Nap on Tropical Garden Bed (Full Energy)', actionType: 'clinic_rest' },
    npc: {
      id: 'npc_klana',
      name: 'Nabil',
      role: 'Resort Concierge',
      hat: 'none',
      shirt: '#d97706',
      shopId: 'club_lounge',
      favoriteItems: ['pandan_cake', 'kopi_o', 'durian'],
      greeting: 'Welcome to Klana Resort Seremban! Frangipani blossoms scent our courtyard.',
      chat: 'Your own cozy house on Lorong Tasik is just a short stroll west!',
    },
  },
  {
    id: 'seremban_golf',
    name: 'Seremban International Golf Club',
    subtitle: 'Heritage Fairways & Veranda Café',
    district: 'Tasik East · Sikamat Link',
    x1: 213,
    y1: 79,
    x2: 222,
    y2: 85,
    doorX: 217,
    roof: 'roof_green',
    wall: 'wall_pastel',
    template: 'sports',
    stampDescription: 'Classic green clubhouses bridging old-town Taman Tasik toward Paroi.',
    extraProp: { label: 'Jog Scenic Fairway Trail (+Serenity)', actionType: 'track_lap' },
    npc: {
      id: 'npc_sigc',
      name: 'Mr. Govind',
      role: 'Club Steward',
      hat: 'straw',
      shirt: '#15803d',
      shopId: 'club_lounge',
      favoriteItems: ['isotonic_drink', 'roti_bakar', 'teh_tarik'],
      greeting: 'Good morning! Cool morning mist still clings to the eastern greens.',
      chat: 'Just east across the avenue lies Paroi and Stadium Tuanku Abdul Rahman.',
    },
  },
  {
    id: 'st_paul',
    name: 'SMK St. Paul Seremban',
    subtitle: '1899 Paulian Heritage Institution',
    district: 'Jalan Sungai Ujong · Rasah',
    x1: 202,
    y1: 91,
    x2: 210,
    y2: 97,
    doorX: 206,
    roof: 'roof_blue',
    wall: 'wall_station',
    template: 'school',
    stampDescription: 'Storied Paulian school nurturing generations of Seremban scholars since 1899.',
    extraProp: { label: 'Read Paulian Heritage Book (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_stpaul',
      name: 'Mr. Bernard',
      role: 'History Master',
      hat: 'none',
      shirt: '#1d4ed8',
      favoriteItems: ['kopi_o', 'siew_pau', 'pandan_cake'],
      greeting: 'Always a Paulian! Welcome to our heritage courtyard near Sungai Linggi.',
      chat: 'Convent Seremban is right beside us along this leafy academic avenue.',
    },
  },
  {
    id: 'convent_seremban',
    name: 'SMK Puteri / Convent Seremban',
    subtitle: 'Leafy Heritage School Courtyard',
    district: 'Jalan Zaaba · South',
    x1: 212,
    y1: 91,
    x2: 221,
    y2: 97,
    doorX: 216,
    roof: 'roof_teal',
    wall: 'wall_cream',
    template: 'school',
    stampDescription: 'Graceful heritage school courtyard surrounded by angsana shade.',
    extraProp: { label: 'Browse School Choir Archive (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_convent',
      name: 'Madam Tan',
      role: 'Music Teacher',
      hat: 'none',
      shirt: '#0f766e',
      favoriteItems: ['bunga_raya', 'matcha_latte', 'pandan_cake'],
      greeting: 'Hello! Listen to the choir melodies floating across the school courtyard.',
      chat: 'Taman Tasik’s lotus pond is just a two-minute walk north from here.',
    },
  },
  {
    id: 'mawar_medical',
    name: 'Mawar Medical Centre',
    subtitle: 'Jalan Rasah Community Hospital',
    district: 'Jalan Rasah',
    x1: 149,
    y1: 96,
    x2: 157,
    y2: 102,
    doorX: 153,
    roof: 'roof_lotus',
    wall: 'wall_station',
    template: 'clinic',
    stampDescription: 'Trusted Jalan Rasah medical centre beside Hospital Tuanku Ja’afar.',
    extraProp: { label: 'Rest at Wellness Ward (Full Energy)', actionType: 'clinic_rest' },
    npc: {
      id: 'npc_mawar',
      name: 'Nurse Aishah',
      role: 'Care Coordinator',
      hat: 'tudung',
      shirt: '#f43f5e',
      shopId: 'wellness_cafe',
      favoriteItems: ['herbal_tea', 'bunga_raya', 'isotonic_drink'],
      greeting: 'Good day! Step inside Mawar Medical Centre for a refreshing breather.',
      chat: 'Cross the Sungai Linggi bridge south and you’ll reach Mike & Man Motor!',
    },
  },
  {
    id: 'siew_pau_asia',
    name: 'Asia Siew Pau Master',
    subtitle: 'Jalan Rasah Oven-Fresh Pastries',
    district: 'Jalan Rasah',
    x1: 159,
    y1: 96,
    x2: 167,
    y2: 102,
    doorX: 163,
    roof: 'roof_terracotta',
    wall: 'wall_cream',
    template: 'kopitiam',
    stampDescription: 'Iconic Jalan Rasah bakery filling giant gift boxes of crispy Siew Pau.',
    extraProp: { label: 'Warm Pastry & Kopi Break (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_asia_pau',
      name: 'Master Ng',
      role: 'Pastry Baker',
      hat: 'cap',
      shirt: '#d97706',
      shopId: 'siew_pau',
      favoriteItems: ['siew_pau', 'kaya_puff', 'kopi_o'],
      greeting: 'Fresh golden Siew Pau and egg tarts! Perfect souvenirs from Jalan Rasah!',
      chat: 'Buses and travellers stop here daily on their way along Jalan Rasah.',
    },
  },

  // =========================================================================
  // 5. TAMAN KOOP SOUTH, RAHANG & SENAWANG (12 Buildings)
  // =========================================================================
  {
    id: 'rahang_kopi',
    name: 'Restoran Rahang Seafood & Mee',
    subtitle: 'Old Jalan Tampin Morning Eatery',
    district: 'Rahang · Jalan Tampin',
    x1: 148,
    y1: 144,
    x2: 157,
    y2: 150,
    doorX: 152,
    roof: 'roof_terracotta',
    wall: 'wall_cream',
    template: 'kopitiam',
    stampDescription: 'Beloved Rahang kopitiam serving piping hot loh mee and kopitiam toast.',
    extraProp: { label: 'Sip Traditional Kopi O (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_rahang_kopi',
      name: 'Uncle Lau',
      role: 'Rahang Chef',
      hat: 'none',
      shirt: '#ffffff',
      shopId: 'kopitiam',
      favoriteItems: ['kopi_o', 'roti_bakar', 'fish_patin'],
      greeting: 'Morning boss! Rahang loh mee and roasted coffee coming right up!',
      chat: 'Rahang sits right between Taman Koop and bustling Senawang.',
    },
  },
  {
    id: 'rahang_hardware',
    name: 'Kedai Basikal & Hardware Rahang',
    subtitle: 'Vintage Bicycles & Town Repairs',
    district: 'Rahang · Jalan Tampin',
    x1: 159,
    y1: 144,
    x2: 168,
    y2: 150,
    doorX: 163,
    roof: 'roof_blue',
    wall: 'wall_brick',
    template: 'workshop',
    stampDescription: 'Classic neighbourhood bicycle and hardware shop along Rahang road.',
    extraProp: { label: 'Tune Two-Wheeler Cruise (Shift)', actionType: 'moto_service' },
    npc: {
      id: 'npc_rahang_hw',
      name: 'Abang Man',
      role: 'Cycle Mechanic',
      hat: 'cap',
      shirt: '#ef4444',
      shopId: 'mike_man',
      favoriteItems: ['teh_ais', 'kapcai_keychain', 'pisang_goreng'],
      greeting: 'Hey kawan! Need air in your tyres or a quick tune-up for your ride?',
      chat: 'Mike and I go way back fixing bikes from Rasah Jaya all the way to Rahang!',
    },
  },
  {
    id: 'taman_koop_surau',
    name: 'Surau Al-Hidayah Taman Koop',
    subtitle: 'Neighbourhood Community Prayer Hall',
    district: 'Taman Koop · Jalan Zamrud',
    x1: 182,
    y1: 144,
    x2: 190,
    y2: 150,
    doorX: 186,
    roof: 'roof_green',
    wall: 'wall_cream',
    template: 'worship',
    stampDescription: 'Warm community surau nestled amid Taman Koop’s rambutan trees.',
    extraProp: { label: 'Peaceful Garden Reflection (+Serenity)', actionType: 'incense' },
    npc: {
      id: 'npc_koop_surau',
      name: 'Pak Haji Osman',
      role: 'Taman Koop Elder',
      hat: 'songkok',
      shirt: '#10b981',
      favoriteItems: ['rambutan', 'teh_tarik', 'pisang_goreng'],
      greeting: 'Assalamualaikum! Taman Koop is always neighbourly and tranquil.',
      chat: 'When rambutan season hits Jalan Zamrud, everyone shares baskets across the fence!',
    },
  },
  {
    id: 'taman_koop_mart',
    name: 'Kedai Runcit Zamrud',
    subtitle: 'Taman Koop Sundry Shop & Snacks',
    district: 'Taman Koop · Jalan Zamrud',
    x1: 192,
    y1: 144,
    x2: 200,
    y2: 150,
    doorX: 196,
    roof: 'roof_teal',
    wall: 'wall_pastel',
    template: 'mart',
    stampDescription: 'Friendly corner sundry shop in Taman Koop stocked with snacks and kampung spices.',
    extraProp: { label: 'Read Taman Koop Community Board', actionType: 'newspaper' },
    npc: {
      id: 'npc_koop_mart',
      name: 'Kak Nina',
      role: 'Shopkeeper',
      hat: 'tudung',
      shirt: '#14b8a6',
      shopId: 'warung_koop',
      favoriteItems: ['pisang_goreng', 'rambutan', 'siew_pau'],
      greeting: 'Selamat datang! Need pisang goreng, ice pops, or spices along Jalan Zamrud?',
      chat: 'Kids from Taman Koop stop by every afternoon after school.',
    },
  },
  {
    id: 'ktm_senawang',
    name: 'Stesen KTM Senawang',
    subtitle: 'Komuter Station & Southern Rail Link',
    district: 'Senawang Rail Corridor',
    x1: 122,
    y1: 166,
    x2: 129,
    y2: 174,
    doorX: 126,
    roof: 'roof_station',
    wall: 'wall_station',
    template: 'heritage',
    stampDescription: 'Modern KTM Komuter station serving Senawang commuters on the Seremban–Tampin line.',
    extraProp: { label: 'Check KTM Komuter Schedule', actionType: 'train_board' },
    npc: {
      id: 'npc_ktm_senawang',
      name: 'Officer Zaki',
      role: 'Komuter Supervisor',
      hat: 'cap',
      shirt: '#1e3a8a',
      shopId: 'terminal_one',
      favoriteItems: ['kopi_o', 'siew_pau', 'isotonic_drink'],
      greeting: 'Next KTM Komuter train from Seremban to Senawang and Tampin arriving soon!',
      chat: 'Cross the railway crossing east and you’re right in front of Giant and Mydin Senawang!',
    },
  },
  {
    id: 'giant_senawang',
    name: 'Giant Hypermarket Senawang',
    subtitle: 'Senawang Family Shopping & Food Court',
    district: 'Persiaran Senawang 1',
    x1: 135,
    y1: 166,
    x2: 142,
    y2: 174,
    doorX: 138,
    roof: 'roof_green',
    wall: 'wall_station',
    template: 'mall',
    stampDescription: 'Classic green Senawang hypermarket bustling with local food stalls and groceries.',
    extraProp: { label: 'Play Family Zone Arcade (+Serenity)', actionType: 'arcade_play' },
    npc: {
      id: 'npc_giant_sen',
      name: 'Shafiq',
      role: 'Floor Host',
      hat: 'none',
      shirt: '#16a34a',
      shopId: 'lotus_s2',
      favoriteItems: ['lotus_roast', 'teh_ais', 'rambutan'],
      greeting: 'Welcome to Giant Senawang! Fresh groceries and hot roast chicken inside.',
      chat: 'Mydin and Dataran Senawang are right next door along Persiaran Senawang 1.',
    },
  },
  {
    id: 'mydin_senawang',
    name: 'Mydin Hypermarket Senawang',
    subtitle: 'Taman Komersil Bazaar & Wholesale',
    district: 'Taman Komersil Senawang',
    x1: 148,
    y1: 166,
    x2: 159,
    y2: 174,
    doorX: 153,
    roof: 'roof_blue',
    wall: 'wall_station',
    template: 'mart',
    stampDescription: 'Giant blue wholesale bazaar in Senawang stocked from floor to ceiling.',
    extraProp: { label: 'Browse Bazaar Flyer Board', actionType: 'newspaper' },
    npc: {
      id: 'npc_mydin_sen',
      name: 'Puan Hasnah',
      role: 'Bazaar Lead',
      hat: 'tudung',
      shirt: '#0284c7',
      shopId: 'nsk_s2',
      favoriteItems: ['nsk_durian_box', 'kunyit', 'batik_scarf'],
      greeting: 'Selamat datang ke Mydin Senawang! Great bargains on kampung produce and snacks!',
      chat: 'Weekend nights around Dataran Senawang right next door are super festive.',
    },
  },
  {
    id: 'dataran_senawang',
    name: 'Dataran Senawang Bazaar',
    subtitle: 'Evening Street Food & Family Plaza',
    district: 'Dataran Senawang',
    x1: 161,
    y1: 166,
    x2: 173,
    y2: 174,
    doorX: 167,
    roof: 'roof_mall',
    wall: 'wall_pastel',
    template: 'mall',
    stampDescription: 'Lively Dataran Senawang pavilion filled with burgers, boba, and night-market stalls.',
    extraProp: { label: 'Play Dataran Carnival Game (+Serenity)', actionType: 'arcade_play' },
    npc: {
      id: 'npc_dataran_sen',
      name: 'Dani',
      role: 'Night Market Promoter',
      hat: 'cap',
      shirt: '#f97316',
      shopId: 'palm_mall',
      favoriteItems: ['boba_tea', 'pisang_goreng', 'oakland_ckt'],
      greeting: 'Yo! Welcome to Dataran Senawang — the liveliest evening spot south of town!',
      chat: 'Grab a cup of boba and enjoy the fairy lights around the plaza.',
    },
  },
  {
    id: 'salam_senawang',
    name: 'SALAM Senawang Specialist Hospital',
    subtitle: 'Lavender Heights Medical Centre',
    district: 'Taman Lavender Heights · Senawang',
    x1: 182,
    y1: 166,
    x2: 193,
    y2: 174,
    doorX: 187,
    roof: 'roof_lotus',
    wall: 'wall_station',
    template: 'clinic',
    stampDescription: 'Caring specialist hospital serving Senawang and Lavender Heights families.',
    extraProp: { label: 'Rest & Checkup (Full Energy)', actionType: 'clinic_rest' },
    npc: {
      id: 'npc_salam_sen',
      name: 'Dr. Hanim',
      role: 'Medical Officer',
      hat: 'tudung',
      shirt: '#0d9488',
      shopId: 'wellness_cafe',
      favoriteItems: ['herbal_tea', 'pandan_cake', 'bunga_raya'],
      greeting: 'Assalamualaikum! Take a restful pause here in Lavender Heights.',
      chat: 'Keeping both body and mind rested makes every journey happier.',
    },
  },
  {
    id: 'senawang_satay',
    name: 'Restoran Sate Tulang Senawang',
    subtitle: 'Famous Charcoal Sate & Peanut Sauce',
    district: 'Senawang · Taman Komersil',
    x1: 135,
    y1: 189,
    x2: 142,
    y2: 196,
    doorX: 138,
    roof: 'roof_terracotta',
    wall: 'wall_wood',
    template: 'kopitiam',
    stampDescription: 'Legendary Senawang charcoal grill famous nationwide for smoky Sate Tulang.',
    extraProp: { label: 'Enjoy Warm Charcoal Meal (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_sate_tulang',
      name: 'Abang Din',
      role: 'Satay Grill Master',
      hat: 'songkok',
      shirt: '#dc2626',
      shopId: 'warung_koop',
      favoriteItems: ['masak_lemak', 'teh_ais', 'cili_api'],
      greeting: 'Smell that charcoal smoke! Welcome to Senawang’s legendary Sate Tulang!',
      chat: 'Visitors drive all the way from KL just to dip hot skewers in our peanut gravy.',
    },
  },
  {
    id: 'senawang_masjid',
    name: 'Masjid Taman Bandar Senawang',
    subtitle: 'Spacious Turquoise-Domed Mosque',
    district: 'Taman Bandar Senawang',
    x1: 148,
    y1: 188,
    x2: 158,
    y2: 196,
    doorX: 153,
    roof: 'roof_teal',
    wall: 'wall_station',
    template: 'worship',
    stampDescription: 'Peaceful mosque in Taman Bandar Senawang with breezy colonnades.',
    extraProp: { label: 'Quiet Prayer Hall Reflection (+Serenity)', actionType: 'incense' },
    npc: {
      id: 'npc_sen_masjid',
      name: 'Ustaz Syukri',
      role: 'Community Imam',
      hat: 'songkok',
      shirt: '#f8fafc',
      favoriteItems: ['bunga_raya', 'teh_tarik', 'mangosteen'],
      greeting: 'Assalamualaikum! Step into the calm breeze of Taman Bandar Senawang.',
      chat: 'Evenings here are tranquil with families strolling along the shady walkways.',
    },
  },
  {
    id: 'senawang_sport',
    name: 'Pusat Akuatik & Futsal Senawang',
    subtitle: 'Community Pool & Sports Complex',
    district: 'Senawang Jaya',
    x1: 182,
    y1: 189,
    x2: 194,
    y2: 196,
    doorX: 188,
    roof: 'roof_blue',
    wall: 'wall_station',
    template: 'sports',
    stampDescription: 'Refreshing community sports & aquatics complex in Senawang Jaya.',
    extraProp: { label: 'Swim & Sprint Training (+Serenity)', actionType: 'track_lap' },
    npc: {
      id: 'npc_sen_sport',
      name: 'Coach Nadia',
      role: 'Swim Instructor',
      hat: 'cap',
      shirt: '#0284c7',
      shopId: 'paroi_hall',
      favoriteItems: ['isotonic_drink', 'shuttle_pack', 'pisang_goreng'],
      greeting: 'Splash in! Nothing beats a cool swim after exploring Senawang all afternoon.',
      chat: 'Try an isotonic drink from our kiosk before your next lap!',
    },
  },

  // =========================================================================
  // 6. AMPANGAN, SIKAMAT & PAROI EAST (8 Buildings)
  // =========================================================================
  {
    id: 'utc_ampangan',
    name: 'UTC Negeri Sembilan (Ampangan)',
    subtitle: 'Urban Transformation & Community Hub',
    district: 'Ampangan · Jalan Sikamat',
    x1: 234,
    y1: 20,
    x2: 244,
    y2: 26,
    doorX: 239,
    roof: 'roof_blue',
    wall: 'wall_station',
    template: 'mall',
    stampDescription: 'Busy one-stop community centre in Ampangan serving residents late into the evening.',
    extraProp: { label: 'Check Negeri Sembilan Info Kiosk', actionType: 'newspaper' },
    npc: {
      id: 'npc_utc',
      name: 'Kak Iza',
      role: 'Community Officer',
      hat: 'tudung',
      shirt: '#2563eb',
      shopId: 'terminal_one',
      favoriteItems: ['kopi_o', 'siew_pau', 'pandan_cake'],
      greeting: 'Selamat datang ke UTC Ampangan! Everything under one welcoming roof.',
      chat: 'Pasar Ampangan is right next door for fresh morning kuih and kampung ulam.',
    },
  },
  {
    id: 'pasar_ampangan',
    name: 'Pasar Awam Ampangan',
    subtitle: 'Kampung Herbs, Salai & Tropical Fruit',
    district: 'Ampangan',
    x1: 246,
    y1: 20,
    x2: 256,
    y2: 26,
    doorX: 251,
    roof: 'roof_green',
    wall: 'wall_brick',
    template: 'mart',
    stampDescription: 'Traditional Ampangan market prized for smoked daging salai, kunyit, and durian.',
    extraProp: { label: 'Browse Spice & Fruit Almanac', actionType: 'bookshelf' },
    npc: {
      id: 'npc_pasar_amp',
      name: 'Mak Long Kiah',
      role: 'Salai & Spice Seller',
      hat: 'tudung',
      shirt: '#15803d',
      shopId: 'pasar_fruit',
      favoriteItems: ['cili_api', 'kunyit', 'masak_lemak'],
      greeting: 'Ha, masuk lah! Got fresh kunyit, cili api, and fragrant kampung durian today!',
      chat: 'Ampangan cooks swear by fresh turmeric leaf in every pot of Masak Lemak.',
    },
  },
  {
    id: 'masjid_ampangan',
    name: 'Masjid Dato’ Klana Petra',
    subtitle: 'Historic Ampangan Mosque & Courtyard',
    district: 'Ampangan',
    x1: 258,
    y1: 20,
    x2: 268,
    y2: 26,
    doorX: 263,
    roof: 'roof_minangkabau',
    wall: 'wall_station',
    template: 'worship',
    stampDescription: 'Graceful mosque on the eastern hills of Ampangan overlooking Paroi valley.',
    extraProp: { label: 'Peaceful Prayer Reflection (+Serenity)', actionType: 'incense' },
    npc: {
      id: 'npc_masjid_amp',
      name: 'Imam Wahid',
      role: 'Ampangan Imam',
      hat: 'songkok',
      shirt: '#f8fafc',
      favoriteItems: ['bunga_raya', 'mangosteen', 'teh_tarik'],
      greeting: 'Assalamualaikum! Cool breezes blow down from the Ampangan hills every dusk.',
      chat: 'South from here sits Stadium Tuanku Abdul Rahman in Paroi.',
    },
  },
  {
    id: 'pusat_dakwah',
    name: 'Pusat Dakwah Islamiah Paroi',
    subtitle: 'Paroi Cultural & Convention Hall',
    district: 'Paroi · Stadium Avenue',
    x1: 234,
    y1: 76,
    x2: 245,
    y2: 84,
    doorX: 239,
    roof: 'roof_minangkabau',
    wall: 'wall_cream',
    template: 'heritage',
    stampDescription: 'Distinctive Minangkabau hall beside Stadium Paroi hosting community gatherings.',
    extraProp: { label: 'Read Paroi Cultural Chronicle (+Serenity)', actionType: 'library_read' },
    npc: {
      id: 'npc_dakwah',
      name: 'Encik Hafizi',
      role: 'Event Coordinator',
      hat: 'songkok',
      shirt: '#0f766e',
      favoriteItems: ['pandan_cake', 'teh_tarik', 'batik_scarf'],
      greeting: 'Selamat datang ke Paroi! Right beside the grand Stadium Tuanku Abdul Rahman!',
      chat: 'On match nights, the cheers from next door echo all across Paroi!',
    },
  },
  {
    id: 'kompleks_belia',
    name: 'Kompleks Belia & Sukan Paroi',
    subtitle: 'Youth Arena, Climbing & Gym',
    district: 'Paroi · Stadium Avenue',
    x1: 263,
    y1: 76,
    x2: 273,
    y2: 84,
    doorX: 268,
    roof: 'roof_blue',
    wall: 'wall_station',
    template: 'sports',
    stampDescription: 'Energetic youth sports hub right across from Stadium Paroi’s running track.',
    extraProp: { label: 'Sprint Youth Arena Drill (+Serenity)', actionType: 'track_lap' },
    npc: {
      id: 'npc_belia',
      name: 'Coach Amirul',
      role: 'Youth Athletics Coach',
      hat: 'cap',
      shirt: '#eab308',
      shopId: 'stadium',
      favoriteItems: ['isotonic_drink', 'stadium_scarf', 'pisang_goreng'],
      greeting: 'Hobin Jang Hobin! Ready for some agility drills at Kompleks Belia Paroi?',
      chat: 'Negeri Sembilan athletes train hard right here every morning.',
    },
  },
  {
    id: 'kipmall_senawang',
    name: 'KipMall Lavender Heights',
    subtitle: 'Paroi – Senawang Community Mall',
    district: 'Paroi · Lavender Heights',
    x1: 234,
    y1: 132,
    x2: 245,
    y2: 138,
    doorX: 239,
    roof: 'roof_mall',
    wall: 'wall_station',
    template: 'mall',
    stampDescription: 'Cheerful neighbourhood mall serving Lavender Heights, Paroi, and Senawang.',
    extraProp: { label: 'Play Family Arcade Machine (+Serenity)', actionType: 'arcade_play' },
    npc: {
      id: 'npc_kipmall',
      name: 'Farahana',
      role: 'Kiosk Host',
      hat: 'tudung',
      shirt: '#ec4899',
      shopId: 'palm_mall',
      favoriteItems: ['boba_tea', 'siew_pau', 'kaya_puff'],
      greeting: 'Welcome to KipMall Lavender Heights! Stop by for snacks and cool arcade fun!',
      chat: 'Just east along Jalan Kuala Pilah you’ll find traditional salai warungs.',
    },
  },
  {
    id: 'paroi_cottage',
    name: 'Warung Salai Itik Paroi',
    subtitle: 'Smoky Masak Lemak Cili Api Heritage House',
    district: 'Jalan Kuala Pilah · Paroi',
    x1: 247,
    y1: 132,
    x2: 257,
    y2: 138,
    doorX: 252,
    roof: 'roof_minangkabau',
    wall: 'wall_wood',
    template: 'kopitiam',
    stampDescription: 'Beloved wooden roadside warung along Jalan Kuala Pilah famed for smoky salai curry.',
    extraProp: { label: 'Warm Kampung Tea Break (+Energy)', actionType: 'sip_kopi' },
    npc: {
      id: 'npc_salai_paroi',
      name: 'Kak Zah',
      role: 'Salai Kitchen Boss',
      hat: 'tudung',
      shirt: '#eab308',
      shopId: 'warung_koop',
      favoriteItems: ['masak_lemak', 'cili_api', 'kunyit'],
      greeting: 'Masuk lah! Smoky itik salai simmering in golden santan and cili api!',
      chat: 'Travelers driving back from Kuala Pilah always queue up outside our warung!',
    },
  },
  {
    id: 'paroi_golf',
    name: 'Paroi Driving Range & Café',
    subtitle: 'Breezy Evening Swings & Teh Tarik',
    district: 'Taman Paroi Jaya',
    x1: 259,
    y1: 132,
    x2: 270,
    y2: 138,
    doorX: 264,
    roof: 'roof_green',
    wall: 'wall_cream',
    template: 'sports',
    stampDescription: 'Relaxing open-air driving range café overlooking the eastern hills of Paroi.',
    extraProp: { label: 'Swing Relaxing Practice Balls (+Serenity)', actionType: 'track_lap' },
    npc: {
      id: 'npc_paroi_golf',
      name: 'Encik Rashid',
      role: 'Range Host',
      hat: 'straw',
      shirt: '#16a34a',
      shopId: 'club_lounge',
      favoriteItems: ['teh_tarik', 'isotonic_drink', 'pandan_cake'],
      greeting: 'Evening! Grab a bucket of balls or just sip Teh Tarik watching the Paroi hills!',
      chat: 'From here you’ve reached the eastern edge of Greater Seremban — what a view!',
    },
  },
  ...EXPANSION_200_SPECS,
];

export const EXTRA_BUILDING_SPECS: ExtraBuildingSpec[] = [
  ...BASE_CORE_SPECS.map((s) => ({
    ...s,
    x1: s.x1 + CORE_BX,
    y1: s.y1 + CORE_BY,
    x2: s.x2 + CORE_BX,
    y2: s.y2 + CORE_BY,
    doorX: s.doorX + CORE_BX,
  })),
  ...LUKUT_NILAI_SPECS,
];

function makeTemplateRoom(spec: ExtraBuildingSpec): {
  width: number;
  height: number;
  spawnX: number;
  spawnY: number;
  exitX: number;
  exitY: number;
  tiles: TileKind[][];
  props: InteractiveProp[];
} {
  const w = 15;
  const h = 11;
  const exitX = 7;
  const exitY = 9;
  const spawnX = 7;
  const spawnY = 8;

  let floor: TileKind = 'floor_stone';
  let wall: TileKind = 'wall_cream';

  switch (spec.template) {
    case 'kopitiam':
      floor = 'floor_mosaic';
      wall = 'wall_cream';
      break;
    case 'mall':
      floor = 'floor_mosaic';
      wall = 'wall_station';
      break;
    case 'clinic':
      floor = 'floor_stone';
      wall = 'wall_station';
      break;
    case 'worship':
      floor = 'floor_stone';
      wall = 'wall_station';
      break;
    case 'school':
      floor = 'floor_wood';
      wall = 'wall_pastel';
      break;
    case 'workshop':
      floor = 'floor_stone';
      wall = 'wall_brick';
      break;
    case 'mart':
      floor = 'floor_mosaic';
      wall = 'wall_cream';
      break;
    case 'heritage':
      floor = 'floor_wood';
      wall = 'wall_wood';
      break;
    case 'sports':
      floor = 'floor_wood';
      wall = 'wall_cream';
      break;
    case 'hotel':
      floor = 'floor_wood';
      wall = 'wall_pastel';
      break;
  }

  const g: TileKind[][] = [];
  for (let y = 0; y < h; y++) {
    const row: TileKind[] = [];
    for (let x = 0; x < w; x++) {
      row.push(y === 0 || y === h - 1 || x === 0 || x === w - 1 ? wall : floor);
    }
    g.push(row);
  }
  g[h - 1][exitX] = 'exit_mat';
  g[exitY][exitX] = floor;
  g[0][3] = 'window_wall';
  g[0][11] = 'window_wall';

  let propX = 3;
  let propY = 2;
  let stampX = 11;
  let stampY = 2;

  switch (spec.template) {
    case 'kopitiam':
      g[2][2] = 'counter';
      g[2][3] = 'stove';
      g[2][4] = 'counter';
      g[2][11] = 'display_case';
      g[5][4] = 'table';
      g[5][3] = 'chair';
      g[5][5] = 'chair';
      g[5][10] = 'table';
      g[5][9] = 'chair';
      g[5][11] = 'chair';
      propX = 4;
      propY = 5;
      stampX = 11;
      stampY = 2;
      break;

    case 'mall':
      g[2][2] = 'display_case';
      g[2][3] = 'counter';
      g[2][4] = 'counter';
      g[2][11] = 'arcade_machine';
      g[2][12] = 'arcade_machine';
      g[5][4] = 'fountain';
      g[6][4] = 'bench';
      g[5][10] = 'shelf_mart';
      g[5][11] = 'shelf_mart';
      propX = 11;
      propY = 2;
      stampX = 2;
      stampY = 2;
      break;

    case 'clinic':
      g[2][2] = 'counter';
      g[2][3] = 'counter';
      g[2][4] = 'display_case';
      g[3][11] = 'bed';
      g[4][11] = 'bed';
      g[7][3] = 'bench';
      g[7][4] = 'bench';
      propX = 11;
      propY = 3;
      stampX = 4;
      stampY = 2;
      break;

    case 'worship':
      for (let y = 3; y <= 7; y++) {
        for (let x = 4; x <= 10; x++) {
          g[y][x] = 'floor_carpet';
        }
      }
      g[2][7] = 'incense';
      g[2][2] = 'fountain';
      g[2][12] = 'bookshelf';
      g[7][2] = 'bench';
      g[7][12] = 'bench';
      propX = 7;
      propY = 2;
      stampX = 12;
      stampY = 2;
      break;

    case 'school':
      g[2][2] = 'bookshelf';
      g[2][3] = 'bookshelf';
      g[2][4] = 'bookshelf';
      g[2][10] = 'bookshelf';
      g[2][11] = 'display_case';
      g[5][4] = 'table';
      g[5][3] = 'chair';
      g[5][5] = 'chair';
      g[5][10] = 'table';
      g[5][9] = 'chair';
      g[5][11] = 'chair';
      propX = 3;
      propY = 2;
      stampX = 11;
      stampY = 2;
      break;

    case 'workshop':
      g[2][2] = 'moto_lift';
      g[2][3] = 'toolbox';
      g[2][4] = 'counter';
      g[2][11] = 'display_case';
      g[5][2] = 'moto_parked';
      g[5][11] = 'car_parked';
      g[7][3] = 'bench';
      propX = 2;
      propY = 2;
      stampX = 11;
      stampY = 2;
      break;

    case 'mart':
      g[2][2] = 'counter';
      g[2][3] = 'counter';
      g[2][11] = 'display_case';
      g[4][3] = 'fruit_crate';
      g[5][3] = 'spice_crate';
      g[4][10] = 'shelf_mart';
      g[5][10] = 'shelf_mart';
      g[4][12] = 'shelf_mart';
      g[5][12] = 'shelf_mart';
      propX = 11;
      propY = 2;
      stampX = 2;
      stampY = 2;
      break;

    case 'heritage':
      for (let y = 4; y <= 6; y++) {
        for (let x = 5; x <= 9; x++) {
          g[y][x] = 'floor_carpet';
        }
      }
      g[2][2] = 'bookshelf';
      g[2][3] = 'bookshelf';
      g[2][7] = 'gong';
      g[2][11] = 'display_case';
      g[7][3] = 'bench';
      g[7][11] = 'bench';
      propX = 7;
      propY = 2;
      stampX = 11;
      stampY = 2;
      break;

    case 'sports':
      for (let y = 3; y <= 7; y++) {
        for (let x = 4; x <= 10; x++) {
          g[y][x] = 'stadium_turf';
        }
      }
      g[2][2] = 'counter';
      g[2][3] = 'display_case';
      g[8][3] = 'bench';
      g[8][11] = 'bench';
      propX = 7;
      propY = 4;
      stampX = 3;
      stampY = 2;
      break;

    case 'hotel':
      for (let y = 4; y <= 6; y++) {
        for (let x = 5; x <= 9; x++) {
          g[y][x] = 'floor_carpet';
        }
      }
      g[2][2] = 'counter';
      g[2][3] = 'counter';
      g[2][11] = 'bed';
      g[3][11] = 'bed';
      g[5][6] = 'table';
      g[5][5] = 'chair';
      g[5][7] = 'chair';
      g[2][7] = 'display_case';
      propX = 11;
      propY = 2;
      stampX = 7;
      stampY = 2;
      break;
  }

  const descriptor = `${spec.name} ${spec.subtitle}`;
  let resolvedAction = spec.extraProp.actionType;
  let resolvedLabel = spec.extraProp.label;

  if (/\b(Badminton|Futsal|Sport|Sports|Velodrom|Gym|Arena|Stadium|Akuatik)\b/i.test(descriptor) && spec.template !== 'school') {
    resolvedAction = 'activity_badminton';
    resolvedLabel = 'Play Badminton & Sports Challenge';
  } else if (/\b(Gallery|Galeri|Seni|Art|Arts|Lukisan)\b/i.test(descriptor)) {
    resolvedAction = 'activity_gallery';
    resolvedLabel = 'Explore & Curate Art Gallery';
  } else if (/\b(Muzium|Museum|Kota Lukut)\b/i.test(descriptor)) {
    resolvedAction = 'activity_museum';
    resolvedLabel = 'Inspect Museum Artifacts & Quiz';
  } else if (
    spec.template === 'workshop' &&
    /\b(Auto|Car|Tyre|Tayar|Motor|Servis|Workshop|Bengkel|Pitstop)\b/i.test(descriptor)
  ) {
    resolvedAction = 'activity_car_repair';
    resolvedLabel = 'Open Car & Kapcai Repair Bay';
  }

  return {
    width: w,
    height: h,
    spawnX,
    spawnY,
    exitX,
    exitY,
    tiles: g,
    props: [
      {
        id: `${spec.id}_prop`,
        x: propX,
        y: propY,
        label: resolvedLabel,
        actionType: resolvedAction,
        payload: spec.extraProp.payload,
      },
      {
        id: `${spec.id}_stamp`,
        x: stampX,
        y: stampY,
        label: `Collect ${spec.name} Stamp`,
        actionType: 'stamp',
        payload: spec.id,
      },
    ],
  };
}

export function buildExtraBuildingsRecord(): Record<string, BuildingDef> {
  const out: Record<string, BuildingDef> = {};
  for (const spec of EXTRA_BUILDING_SPECS) {
    const room = makeTemplateRoom(spec);
    out[spec.id] = {
      id: spec.id,
      name: spec.name,
      subtitle: spec.subtitle,
      district: spec.district,
      outdoorDoorX: spec.doorX,
      outdoorDoorY: spec.y2,
      spawnX: room.spawnX,
      spawnY: room.spawnY,
      exitX: room.exitX,
      exitY: room.exitY,
      width: room.width,
      height: room.height,
      tiles: room.tiles,
      props: room.props,
      stampDescription: spec.stampDescription,
    };
  }
  return out;
}

export function buildExtraNPCs(): NPCDef[] {
  return EXTRA_BUILDING_SPECS.map((spec, idx) => {
    const skins = ['#f2c9a0', '#d9a074', '#c68b59', '#f5d0b5', '#8d5524'];
    const pants = ['#334155', '#1e293b', '#475569', '#0f172a'];
    return {
      id: spec.npc.id,
      name: spec.npc.name,
      role: spec.npc.role,
      locationLabel: spec.name,
      sceneId: spec.id,
      x: 7,
      y: 6,
      dir: 'down',
      wanderRadius: 1,
      appearance: {
        skin: spec.npc.skin || skins[idx % skins.length],
        hair: '#1e293b',
        shirt: spec.npc.shirt,
        pants: pants[idx % pants.length],
        hat: spec.npc.hat,
      },
      favoriteItems: spec.npc.favoriteItems,
      shopId: spec.npc.shopId,
      greetings: {
        morning: `Good morning! ${spec.npc.greeting}`,
        afternoon: spec.npc.greeting,
        evening: `Good evening! ${spec.npc.greeting}`,
      },
      chatLines: [spec.npc.chat, spec.stampDescription],
    };
  });
}
