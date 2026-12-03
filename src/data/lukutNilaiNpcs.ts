import { Appearance, Direction, NPCDef, TrafficCar } from '../types/game';

export interface LukutNilaiSeed {
  id: string;
  name: string;
  role: string;
  locationLabel: string;
  x: number;
  y: number;
  hat: Appearance['hat'];
  shirt: string;
  shopId?: string;
  favoriteItems: string[];
  greeting: string;
  chat1: string;
  chat2: string;
}

const RAW_LN_OUTDOOR: [
  id: string,
  name: string,
  role: string,
  loc: string,
  x: number,
  y: number,
  hat: Appearance['hat'],
  shirt: string,
  fav: [string, string],
  greeting: string,
  chat1: string,
  shopId?: string,
][] = [
  // =========================================================================
  // 1. LUKUT WATERFRONT, PEKAN LUKUT, KOTA LUKUT, DATARAN SEGAR & CHUAH (65)
  // =========================================================================
  ['ln_o_001', 'Encik Halim', 'Waterfront Angler', 'Sungai Lukut Boardwalk', 14, 212, 'straw', '#0284c7', ['fish_tilapia', 'teh_ais'], 'Morning tide coming up Sungai Lukut — great fishing off the jetty!', 'Walk onto the wooden jetty at x=12 to cast your line anytime.'],
  ['ln_o_002', 'Nurliza', 'Coastal Sketcher', 'Lukut Waterfront Walk', 14, 232, 'tudung', '#ec4899', ['bunga_raya', 'matcha_latte'], 'Sketching mangrove palms beside Sungai Lukut!', 'Just east lies Kota Lukut Hill and Raja Jumaat’s 1847 stone fort.'],
  ['ln_o_003', 'Uncle Ah Seng', 'Retired Tin Miner', 'Lukut River Promenade', 14, 256, 'cap', '#eab308', ['kopi_o', 'siew_pau'], 'My grandfather remembered tin barges sailing out of Sungai Lukut!', 'Stop by Warung Nelayan nearby for hot mee udang.'],
  ['ln_o_004', 'Syahirah', 'Lotus’s Lukut Shopper', 'Lotus’s Lukut Boulevard', 44, 195, 'tudung', '#0d9488', ['lotus_roast', 'boba_tea'], 'Fresh bakery smell right outside Lotus’s Lukut!', 'This Route 53 avenue connects Port Dickson, Lukut, and Seremban.', 'lotus_s2'],
  ['ln_o_005', 'Daniel Tan', 'Waterfront Runner', 'Lukut Waterfront Plaza', 33, 195, 'none', '#3b82f6', ['isotonic_drink', 'pandan_cake'], 'Evening coastal breeze makes jogging down Lukut Waterfront effortless!', 'Check out the Lukut Bus Stop nearby for quick travel to Nilai or Seremban.'],
  ['ln_o_006', 'Pak Cik Bakar', 'Cendol Regular', 'Pekan Lukut Corner', 57, 195, 'songkok', '#16a34a', ['cendol_durian', 'pisang_goreng'], 'Nothing cools a sunny Lukut afternoon like icy Gula Melaka cendol!', 'Giant Superstore Lukut sits just across Jalan Pintasan.', 'tasik_kiosk'],
  ['ln_o_007', 'Puan Kavita', 'Dataran Segar Teacher', 'Dataran Segar Promenade', 73, 195, 'none', '#15803d', ['teh_tarik', 'kaya_puff'], 'Families gather around Dataran Segar every night for dinner!', 'You can walk straight into Giant Lukut and the Food Court across the street.'],
  ['ln_o_008', 'Azizi', 'PD–Seremban Rider', 'Dataran Segar East', 86, 195, 'cap', '#dc2626', ['teh_ais', 'siew_pau'], 'Taking a kopi break on my kapcai before riding east to Springhill!', 'Try pressing Shift on the highway — smooth ride all the way to Nilai!'],
  ['ln_o_009', 'Mei Qi', 'Seaside Tourist', 'D’Wharf Gateway Front', 97, 195, 'straw', '#0ea5e9', ['boba_tea', 'matcha_latte'], 'Checking into Lukut before exploring Muzium Kota Lukut!', 'The red-brick hilltop fort looks awesome in golden hour light.'],
  ['ln_o_010', 'Cikgu Haris', 'Heritage Guide', 'Bukit Kota Lukut Stairs', 34, 240, 'cap', '#92400e', ['kopi_o', 'batik_scarf'], 'Climb up to Raja Jumaat’s 1847 Kota Lukut Fort across the avenue!', 'The brass cannons and hilltop museum hold centuries of Negeri Sembilan tales.'],
  ['ln_o_011', 'Hajah Rokiah', 'Kota Lukut Visitor', 'Kota Lukut Footpath', 43, 240, 'tudung', '#b45309', ['bunga_raya', 'kaya_puff'], 'Catching my breath after touring Muzium & Kota Lukut!', 'Pop into Warung Kaki Bukit nearby for refreshing teh O ais limau.'],
  ['ln_o_012', 'Faris', 'Badminton Fan', 'Bandar Baru Lukut Walk', 86, 240, 'cap', '#16a34a', ['shuttle_pack', 'isotonic_drink'], 'Grabbing shuttlecocks before tonight’s match at Dewan Sukan Lukut!', 'Hotel Seri Kota Lukut across the road welcomes weekend guests.'],
  ['ln_o_013', 'Cikgu Lela', 'Raja Jumaat Librarian', 'SMK Raja Jumaat Front', 73, 240, 'tudung', '#0284c7', ['pandan_cake', 'matcha_latte'], 'Students love walking past the green slope below Kota Lukut!', 'Check out the myBAS Kota Lukut stop right down the street.'],
  ['ln_o_014', 'Aunty Choo', 'Chuah Morning Walker', 'Pekan Chuah Walk', 32, 156, 'straw', '#ea580c', ['kopi_o', 'roti_bakar'], 'Fresh toasted bread and kopi kaw every morning in Pekan Chuah!', 'Rural orchards border all the way north toward Sepang and Enstek.'],
  ['ln_o_015', 'Encik Musa', 'Fruit Orchard Trucker', 'Pasar Pagi Chuah Front', 44, 156, 'cap', '#15803d', ['rambutan', 'mangosteen'], 'Unloading crates of kampung bananas and young coconuts at Chuah!', 'Try picking fresh fruits around Seremban and Lukut parks too.', 'pasar_fruit'],
  ['ln_o_016', 'Nurse Hafizah', 'Lukut Clinic Nurse', 'Klinik Kesihatan Lukut Walk', 56, 156, 'tudung', '#14b8a6', ['herbal_tea', 'isotonic_drink'], 'Taking a peaceful shaded walk outside Klinik Kesihatan Lukut.', 'Remember to rest at any clinic bed whenever your energy dips!'],
  ['ln_o_017', 'Suresh', 'Plant Enthusiast', 'Lukut Nursery Sidewalk', 72, 156, 'none', '#16a34a', ['bunga_raya', 'kunyit'], 'Admiring crimson Bunga Raya blossoms outside Lukut Tropika Nursery!', 'The hibiscus is Malaysia’s national flower and loves coastal sunshine.'],
  ['ln_o_018', 'Kelvin Lukut', 'Seafood Dinner Guest', 'Seafood Lukut Front', 85, 156, 'cap', '#dc2626', ['fish_tilapia', 'teh_ais'], 'Waiting for spicy chili crab and steamed tilapia at Restoran Lukut!', 'Worth driving all the way from Seremban 2 just for dinner here.'],
  ['ln_o_019', 'Pak Cik Sabri', 'Surau Congregation', 'Taman Lukut Makmur', 96, 156, 'songkok', '#0d9488', ['herbal_tea', 'pandan_cake'], 'Evening prayers bring calm across Taman Lukut Makmur.', 'Southward leads straight into bustling Pekan Lukut.'],
  ['ln_o_020', 'Ah Boy', 'Pekan Lukut Rider', 'Jalan Besar Lukut Walk', 44, 176, 'cap', '#2563eb', ['teh_ais', 'pisang_goreng'], 'Got my kapcai brakes tuned cleanly at Bengkel Kapcai Lukut Jaya!', 'This avenue links north to Chuah and south toward Tanjung Gemok.'],
  ['ln_o_021', 'Hani', 'Laundry Customer', 'Dobi Ekspres Lukut Front', 56, 176, 'tudung', '#06b6d4', ['boba_tea', 'kaya_puff'], 'Waiting for warm folded blankets across from Dobi Ekspres Pekan Lukut!', 'The giant Lotus’s Lukut sits just one street south.'],
  ['ln_o_022', 'Encik Lim Bank', 'Commercial Trader', 'Maybank Pekan Lukut Walk', 72, 176, 'none', '#eab308', ['kopi_o', 'siew_pau'], 'Morning rush around Pekan Lukut’s commercial blocks!', 'Say hi to Uncle Koh or Madam Tan inside the nearby shops.'],
  ['ln_o_023', 'Izzah', 'SK Lukut Parent', 'Jalan Sekolah Walk', 96, 176, 'tudung', '#1d4ed8', ['pandan_cake', 'bunga_raya'], 'Picking up kids from historic SK Lukut Heritage School!', 'So many shade trees along Jalan Sekolah keep the sidewalk cool.'],
  ['ln_o_024', 'Jenny', '3D Gallery Visitor', 'Alive 3D Art Front', 34, 219, 'none', '#ec4899', ['boba_tea', 'matcha_latte'], 'Took hilarious trick-eye photos inside Alive 3D Art Gallery!', 'Muzium Kota Lukut sits right south up the gentle hill.'],
  ['ln_o_025', 'Faizul', 'Speedmart Regular', 'Taman Jaya Walk', 46, 219, 'cap', '#1d4ed8', ['isotonic_drink', 'siew_pau'], 'Grabbed cold isotonic drinks before climbing Kota Lukut!', 'You can see streetlights light up the whole street after 7 PM.'],
  ['ln_o_026', 'Ms. Wendy', 'Pharmacy Shopper', 'Farmasi Lukut Front', 56, 219, 'none', '#0d9488', ['herbal_tea', 'mangosteen'], 'Picking up soothing herbal tea at Farmasi Caring Lukut.', 'Dataran Segar lies just across Jalan Pintasan to the east.'],
  ['ln_o_027', 'Uncle Foo', 'Dim Sum Regular', 'Dataran Segar South', 72, 219, 'cap', '#dc2626', ['siew_pau', 'kopi_o'], 'Freshly steamed siew mai and custard pau at 7:30 AM sharp!', 'Best way to start a long drive up to Nilai 3!'],
  ['ln_o_028', 'Aiman KFC', 'Weekend Diner', 'Pintasan Lukut Walk', 85, 219, 'cap', '#b91c1c', ['pisang_goreng', 'teh_ais'], 'Meeting friends from Springhill at KFC Pekan Lukut!', 'The myBAS bus network links Lukut straight back to Terminal One.'],
  ['ln_o_029', 'Haji Salleh', 'Jamek Mosque Member', 'Masjid Jamek Lukut Walk', 96, 219, 'songkok', '#0f766e', ['bunga_raya', 'herbal_tea'], 'Peaceful afternoon breeze outside Masjid Jamek Pekan Lukut.', 'May your stroll through Negeri Sembilan bring joy and serenity.'],
  ['ln_o_030', 'Abang Mat', 'River Boatman', 'Sungai Lukut South Walk', 32, 262, 'straw', '#ea580c', ['fish_tilapia', 'kopi_o'], 'Fresh river prawns unloaded at Warung Nelayan Sungai Lukut!', 'Step out onto the coastal boardwalk anytime for fresh sea air.'],
  ['ln_o_031', 'Cheryl', 'Taman Sri Lukut Baker', 'Taman Sri Lukut Front', 44, 262, 'none', '#f43f5e', ['kaya_puff', 'pandan_cake'], 'Just picked up warm coconut buns from Roti Manis Taman Sri Lukut!', 'They smell delicious even from across the road.'],
  ['ln_o_032', 'Zulhelmi', 'Highway Commuter', 'Petronas Lukut Front', 56, 262, 'cap', '#0d9488', ['isotonic_drink', 'boba_tea'], 'Refueled and ready to cruise all the way past Seremban to Nilai!', 'Notice the roadside lampposts switch on automatically at dusk!'],
  ['ln_o_033', 'Mrs. Devi', 'Clinic Visitor', 'Taman Tun Sambanthan', 72, 262, 'none', '#0284c7', ['herbal_tea', 'mangosteen'], 'Dr. Siva’s Poliklinik Keluarga keeps everyone in southern Lukut well.', 'Walk east to see Tokong Tua Pek Kong and Kuil Sri Subramaniar.'],
  ['ln_o_034', 'Ah Kok', 'Lantern Caretaker', 'Tokong Lukut Front', 85, 262, 'none', '#dc2626', ['bunga_raya', 'mangosteen'], 'Polishing the golden incense burners for Tokong Tua Pek Kong!', 'Red temple roofs stand out proudly against Lukut’s blue sky.'],
  ['ln_o_035', 'Priya Lukut', 'Flower Garland Maker', 'Kuil Subramaniar Front', 96, 262, 'none', '#eab308', ['bunga_raya', 'teh_tarik'], 'Weaving fresh hibiscus and jasmine garlands outside the temple.', 'Everyone in Pekan Lukut welcomes neighbours warmly.'],
  ['ln_o_036', 'Kak Salbiah', 'Lukut Ria Resident', 'Taman Lukut Ria Walk', 32, 284, 'tudung', '#2563eb', ['kunyit', 'cili_api'], 'Picked up fresh turmeric and cili api at Pasar Mini Lukut Ria.', 'Planning to cook Negeri Sembilan Masak Lemak tonight!'],
  ['ln_o_037', 'Fikri', 'Satay Lover', 'Gerai Satay Lukut Walk', 44, 284, 'cap', '#ea580c', ['teh_ais', 'pisang_goreng'], 'Smoke from Gerai Satay Warisan draws everyone out by 6 PM!', 'Best peanut sauce in all of Lukut and Sunggala!'],
  ['ln_o_038', 'Danial Futsal', 'Lukut Winger', 'Arena Futsal Lukut Walk', 56, 284, 'cap', '#16a34a', ['isotonic_drink', 'siew_pau'], 'Stretching before our 8 PM futsal friendly inside Arena Futsal Lukut!', 'Sport brings all neighbourhoods from Lukut to Paroi together.'],
  ['ln_o_039', 'Nora Library', 'Student Reader', 'Perpustakaan Desa Walk', 73, 284, 'tudung', '#6366f1', ['matcha_latte', 'pandan_cake'], 'Reading historical maps inside Perpustakaan Desa Lukut!', 'Notice how the game map mirrors real Negeri Sembilan highways!'],
  ['ln_o_040', 'Jason Batik', 'Craft Collector', 'Taman Indah Jaya Walk', 96, 284, 'none', '#9333ea', ['batik_scarf', 'bunga_raya'], 'Admiring hand-painted batik scarves outside Galeri Batik Lukut!', 'Batik motifs make thoughtful gifts for townsfolk across Seremban.'],
  ['ln_o_041', 'Pak Hamid', 'Orchard Helper', 'Sunggala South Walk', 33, 304, 'straw', '#15803d', ['durian', 'mangosteen'], 'Musang King and kampung durian boxes stacked high here!', 'Nothing smells quite like ripe Negeri Sembilan durian season.', 'nsk_s2'],
  ['ln_o_042', 'Azreen Villa', 'Tanjung Gemok Guest', 'Villa Bayu Walk', 45, 304, 'tudung', '#0ea5e9', ['batik_scarf', 'bunga_raya'], 'Coastal breeze reaches right into our wooden homestay veranda.', 'Look west toward Sungai Lukut — calm sparkling water!'],
  ['ln_o_043', 'Sathish', 'Mechanic Apprentice', 'Industri Lukut Walk', 56, 304, 'cap', '#b91c1c', ['kopi_o', 'teh_ais'], 'Helping check tyre alignments at Lukut Auto & Tyre Centre.', 'Drivers cruising between PD and Seremban keep us busy!'],
  ['ln_o_044', 'Madam Yap', 'Coffee Connoisseur', 'Kilang Kopi Lukut Front', 73, 304, 'none', '#78350f', ['kopi_o', 'siew_pau'], 'Buying freshly ground butter-roasted kopi powder straight from the roastery!', 'You can smell it two blocks down Jalan Pintasan!'],
  ['ln_o_045', 'Grace', 'Chapel Choir Member', 'Taman Lukut Selatan', 87, 304, 'none', '#334155', ['pandan_cake', 'bunga_raya'], 'Shady raintrees make Chapel St. Mary so peaceful at sunset.', 'Take a calm evening walk anytime along these quiet lanes.'],
  ['ln_o_046', 'Shafiqah Eco', 'Energy Researcher', 'Jimah Hub Boulevard', 34, 352, 'tudung', '#0284c7', ['matcha_latte', 'kopi_o'], 'Touring the clean-energy showcase inside Jimah Eco Energy Hub!', 'This southern boulevard runs straight east into Sendayan TechValley!'],
  ['ln_o_047', 'Mak Cik Bedah', 'Mengkuang Weaver', 'Sungai Raya Craft Walk', 49, 352, 'tudung', '#9333ea', ['batik_scarf', 'bunga_raya'], 'Weaving pandan mats outside Bazar Kraftangan Sungai Raya.', 'Traditional handicrafts stay alive thanks to curious travellers like you.'],
  ['ln_o_048', 'Encik Zaid', 'Jimah Postman', 'Kampung Jimah Avenue', 73, 352, 'cap', '#14b8a6', ['herbal_tea', 'isotonic_drink'], 'Delivering mail along quiet Kampung Jimah and coastal lanes.', 'Stop by Mak Cik Hawa’s Nasi Lemak stall right east for breakfast!'],
  ['ln_o_049', 'Aiman Jimah', 'Nasi Lemak Fan', 'Jimah Warung Front', 88, 352, 'cap', '#16a34a', ['cili_api', 'teh_tarik'], 'Banana-leaf Nasi Lemak with fiery sambal is unbeatable!', 'Worth riding all the way down south just for a hot packet.'],
  ['ln_o_050', 'Farah Coastal', 'Boardwalk Jogger', 'Sungai Lukut Jetty 1', 14, 215, 'tudung', '#0d9488', ['isotonic_drink', 'boba_tea'], 'Fresh sea air right by the northern Sungai Lukut wooden jetty!', 'You can fish here anytime to catch Tilapia or Golden Kelah.'],
  ['ln_o_051', 'Hafiz Lukut', 'River Kayaker', 'Sungai Lukut Jetty 2', 14, 263, 'cap', '#2563eb', ['teh_ais', 'siew_pau'], 'Watching egrets glide along Sungai Lukut’s calm banks!', 'Waterfront cafés sit just a couple of streets northeast.'],
  ['ln_o_052', 'Mei Ling Coast', 'Sunset Photographer', 'Sungai Lukut Jetty 3', 14, 321, 'none', '#f43f5e', ['matcha_latte', 'pandan_cake'], 'Capturing twilight reflections across Sungai Lukut water!', 'When the sun sets, watch the town streetlamps flicker on across the bay.'],
  ['ln_o_053', 'Kamal', 'Night Market Vendor', 'Dataran Segar Walk', 78, 176, 'cap', '#f59e0b', ['pisang_goreng', 'teh_tarik'], 'Setting up colorful parasols around Dataran Segar!', 'Lukut’s night makan culture rivals Downtown Seremban!'],
  ['ln_o_054', 'Nurul', 'Lukut Pharmacist', 'Pekan Lukut North', 34, 176, 'tudung', '#10b981', ['herbal_tea', 'bunga_raya'], 'Morning stroll past historic pre-war shophouses in Pekan Lukut.', 'Have you collected the Muzium Kota Lukut passport stamp yet?'],
  ['ln_o_055', 'Ah Leong', 'Hardware Store Owner', 'Jalan Besar Lukut', 26, 200, 'cap', '#b45309', ['kopi_o', 'kaya_puff'], 'Helping contractors build new homes between Lukut and Springhill!', 'This main north-south spine stays busy all day long.'],
  ['ln_o_056', 'Rozita', 'Kindergarten Teacher', 'Taman Lukut Makmur Walk', 66, 200, 'tudung', '#ec4899', ['pandan_cake', 'bunga_raya'], 'Children waving at passing myBAS buses on Jalan Pintasan!', 'You can hop on a bus stop anytime to fast-travel across Negeri Sembilan.'],
  ['ln_o_057', 'Azhar Fisherman', 'Crab Trap Maker', 'Sungai Lukut South Bank', 14, 290, 'straw', '#0284c7', ['fish_tilapia', 'kopi_o'], 'Mending bamboo traps beside the shady palms along Sungai Lukut.', 'Life moves gently by the river — just like Taman Tasik Seremban.'],
  ['ln_o_058', 'Puan Salmah', 'Kuih Kapit Baker', 'Kampung Chuah Walk', 66, 150, 'tudung', '#ea580c', ['kaya_puff', 'teh_tarik'], 'Crispy charcoal kuih kapit packed warm in red tins!', 'Stop by Pasar Pagi Chuah westwards for fresh kampung fruit.'],
  ['ln_o_059', 'Kevin Chia', 'Cyclist Peloton', 'Lukut Coastal Loop', 26, 270, 'cap', '#22c55e', ['isotonic_drink', 'boba_tea'], 'Weekend cycling group riding from Seremban to Lukut Waterfront!', 'Flat coastal roads here make for a joyful morning spin.'],
  ['ln_o_060', 'Siti Nur', 'Kota Lukut Docent', 'Kota Lukut Ridge', 40, 224, 'tudung', '#9333ea', ['batik_scarf', 'kopi_o'], 'Standing atop Bukit Kota Lukut — Raja Jumaat’s historic watchpoint!', 'Notice the 3D stone battlements and sweeping Minangkabau museum roof.'],
  ['ln_o_061', 'Uncle Bala', 'Newspaper Reader', 'Pekan Lukut Avenue', 52, 195, 'none', '#64748b', ['kopi_o', 'roti_bakar'], 'Catching up on Negeri Sembilan news outside Lotus’s Lukut!', 'Notice the yellow-and-black myBAS shelter right along this road.'],
  ['ln_o_062', 'Aina Safia', 'Art Student', 'Dataran Segar Corner', 68, 240, 'tudung', '#ec4899', ['matcha_latte', 'pandan_cake'], 'Drawing perspective sketches of SMK Raja Jumaat & Kota Lukut!', 'Look how crisp all the shops look in Google Maps 3D mode.'],
  ['ln_o_063', 'Abang Zul PD', 'Taxi Driver', 'Lukut PD Express Curb', 92, 195, 'cap', '#eab308', ['teh_ais', 'siew_pau'], 'Ferrying beachgoers between Port Dickson, Lukut, and Seremban Terminal One!', 'Green-and-yellow taxis share the road with kapcais and Myvis.'],
  ['ln_o_064', 'Mak Cik Jamiah', 'Herb Seller', 'Lukut Jaya Market Walk', 66, 290, 'tudung', '#15803d', ['kunyit', 'cili_api'], 'Fresh lemongrass, ginger, and turmeric tied into neat bundles.', 'Every Negeri Sembilan kitchen starts with kunyit and cili api!'],
  ['ln_o_065', 'Hafizuddin', 'Photographer', 'Kota Lukut East Gate', 57, 240, 'cap', '#0284c7', ['boba_tea', 'kopi_o'], 'Evening clouds glowing over Kota Lukut Fort and Pekan Lukut!', 'Watch the rainclouds roll in off the Strait of Malacca occasionally.'],

  // =========================================================================
  // 2. BANDAR SPRINGHILL & SENDAYAN TECHVALLEY WEST (27)
  // =========================================================================
  ['ln_o_066', 'Dr. Lim Spring', 'UCSI Resident Doctor', 'UCSI Hospital Plaza', 115, 240, 'none', '#0d9488', ['herbal_tea', 'kopi_o'], 'Morning rounds at UCSI Hospital Bandar Springhill!', 'Walk east to cross into Sendayan & Seremban 2 Overpass.'],
  ['ln_o_067', 'Hannah Lim', 'UCSI School Parent', 'UCSI School Walkway', 132, 240, 'none', '#1d4ed8', ['matcha_latte', 'pandan_cake'], 'Watching swan ducks glide across Springhill’s peaceful lake!', 'Students come from Seremban, Lukut, and Nilai every morning.'],
  ['ln_o_068', 'Amirul Spring', 'Commercial Barista', 'Springhill Square Front', 114, 195, 'cap', '#f59e0b', ['boba_tea', 'siew_pau'], 'Iced Spanish lattes and snacks buzzing in Springhill Commercial Square!', 'Straight west brings you to Giant & Lotus’s Lukut.', 'palm_mall'],
  ['ln_o_069', 'Puan Hasnah', 'Mamak Breakfast Guest', 'Springhill Matcha Walk', 127, 195, 'tudung', '#0284c7', ['matcha_latte', 'kopi_o'], 'Stopping for toasted brioche and matcha before driving to Seremban!', 'The new Springhill Bus Stop connects right onto Route T54!'],
  ['ln_o_070', 'Bilal Ahmad', 'Springhill Mosque Aid', 'Masjid Springhill Front', 138, 195, 'songkok', '#f8fafc', ['herbal_tea', 'bunga_raya'], 'Cool evening breeze through Masjid Bandar Springhill’s arched corridor.', 'Look east toward X-Park and Bandar Sri Sendayan!'],
  ['ln_o_071', 'Rachel', 'Lake Club Swimmer', 'Springhill Lake Club Walk', 113, 262, 'none', '#0d9488', ['isotonic_drink', 'pandan_cake'], 'Evening laps and badminton at Springhill Lake Clubhouse!', 'UCSI Hospital’s tall modern facade rises right behind us.'],
  ['ln_o_072', 'En. Roslan', 'Springhill Grocer', '99 Speedmart Springhill', 126, 262, 'cap', '#1d4ed8', ['pisang_goreng', 'teh_ais'], 'Picking up evening snacks for our terrace neighbourhood in Springhill.', 'Traffic moves gently along Persiaran Springhill.'],
  ['ln_o_073', 'Zainal Mechanic', 'Kapcai Tuner', 'Bengkel Pro Springhill Walk', 138, 262, 'cap', '#dc2626', ['kopi_o', 'teh_ais'], 'Polishing rims for kapcais riding between Lukut and Seremban 2!', 'Remember to visit Mike & Man Motor in Rasah Jaya too.'],
  ['ln_o_074', 'Cik Alia', 'Pet Owner', 'Springhill Vet Walk', 113, 176, 'tudung', '#14b8a6', ['fish_tilapia', 'herbal_tea'], 'Taking our ginger tabby for a checkup at Springhill Vet Clinic!', 'Bandar Springhill is super pet-friendly and green.'],
  ['ln_o_075', 'Saddam', 'Roti Canai Regular', 'Al-Bistro Springhill Front', 126, 176, 'cap', '#ea580c', ['teh_tarik', 'roti_bakar'], 'Crispy roti tampal and teh tarik tarik-ed from a meter high!', 'Open late for UCSI staff and highway travellers.'],
  ['ln_o_076', 'Marcus', 'Highway Traveller', 'Springhill Suites Front', 138, 176, 'none', '#6366f1', ['matcha_latte', 'pandan_cake'], 'Staying overnight between KLIA, Nilai, and Port Dickson!', 'Springhill sits right in the golden triangle of Negeri Sembilan.'],
  ['ln_o_077', 'Engr. Afiq', 'Cleanroom Engineer', 'TechValley West Plaza', 156, 352, 'cap', '#0284c7', ['kopi_o', 'boba_tea'], 'High-tech aerospace & solar components built right here in Sendayan West!', 'The avenue east leads right to Sendayan Merchant Square.'],
  ['ln_o_078', 'Cadet Nabil', 'Flight Trainee', 'Aerospace Academy Walk', 171, 352, 'cap', '#1e3a8a', ['isotonic_drink', 'siew_pau'], 'Practicing instrument landings on our flight simulators today!', 'Clear skies over Sendayan TechValley!'],
  ['ln_o_079', 'Kak Murni Tech', 'Canteen Caterer', 'Medan Selera TechValley Walk', 155, 304, 'tudung', '#f59e0b', ['masak_lemak', 'teh_ais'], 'Smoked beef Masak Lemak Cili Api keeps TechValley engineers happy!', 'Lunchtime sees hundreds of friends chatting along this plaza.', 'warung_koop'],
  ['ln_o_080', 'Haji Kamal', 'TechValley Trustee', 'Surau TechValley Front', 168, 304, 'songkok', '#0d9488', ['herbal_tea', 'bunga_raya'], 'Quiet noon prayers amid leafy green courtyards in Sendayan West.', 'East across the bridge sits Masjid Sri Sendayan.'],
  ['ln_o_081', 'Nurse Shanti', 'Wellness Nurse', 'Klinik TechValley Walk', 180, 304, 'none', '#14b8a6', ['herbal_tea', 'isotonic_drink'], 'Taking a sunlit stretch outside Klinik Mediviron TechValley!', 'Stay hydrated during warm afternoon rides!'],
  ['ln_o_082', 'Elaine', 'Sendayan Brunch Guest', 'Merchant Square West Walk', 155, 240, 'none', '#10b981', ['matcha_latte', 'pandan_cake'], 'Waffles and iced matcha on the west avenue of Bandar Sri Sendayan!', 'Cruising from here to Lotus’s S2 takes less than a minute on a kapcai.'],
  ['ln_o_083', 'Pak Long', 'Sendayan Shopper', 'Pasar Segar Sendayan Walk', 169, 240, 'songkok', '#0d9488', ['kunyit', 'rambutan'], 'Fresh kampung veggies and yellow turmeric roots picked today.', 'Make sure to check out NSK Seremban 2 eastwards too!'],
  ['ln_o_084', 'Haziq XPark', 'Go-Kart Racer', 'X-Park Sendayan Walk', 156, 195, 'cap', '#ea580c', ['isotonic_drink', 'boba_tea'], 'Just set a personal lap record at X-Park Sendayan!', 'Across the street, Matrix Global Schools glows white in the sun.'],
  ['ln_o_085', 'Ms. Eleanor', 'Matrix Educator', 'Matrix Global Front', 171, 195, 'none', '#7c3aed', ['pandan_cake', 'matcha_latte'], 'White classical pillars greet students at Matrix Global Schools.', 'Jalan Seremban–PD runs straight past us toward Lukut and Palm Mall.'],
  ['ln_o_086', 'Ah Keong Rider', 'Touring Motorcyclist', 'Sentosa Motor Sendayan Walk', 155, 156, 'cap', '#dc2626', ['kopi_o', 'pisang_goreng'], 'Gearing up at Sentosa Motor for a scenic ride north to Labu & Nilai!', 'That road north goes straight past Enstek and Labu!'],
  ['ln_o_087', 'Cikgu Rahmah', 'Eco Resort Guest', 'Sendayan Eco Park Walk', 169, 156, 'tudung', '#16a34a', ['bunga_raya', 'herbal_tea'], 'Morning birdsong from the trees bordering Sendayan North & Labu!', 'Such a peaceful green corridor connecting Seremban West with Nilai.'],
  ['ln_o_088', 'Zarif', 'Springhill Cyclist', 'Persiaran Springhill', 106, 210, 'cap', '#0284c7', ['isotonic_drink', 'kopi_o'], 'Cycling along shady Persiaran Springhill toward UCSI Lake!', 'Watch the traffic flow smoothly past Dataran Segar and S2.'],
  ['ln_o_089', 'Nadia Tech', 'Robotics Intern', 'TechValley West Walk', 148, 325, 'tudung', '#6366f1', ['boba_tea', 'matcha_latte'], 'Testing automated warehouse bots inside Sendayan TechValley!', 'Coffee break at Merchant Square is always worth the stroll.'],
  ['ln_o_090', 'Encik Gopal', 'Highway Engineer', 'Route 53 Overlook', 106, 180, 'none', '#eab308', ['teh_tarik', 'siew_pau'], 'Inspecting crisp crosswalks and streetlamps along Springhill!', 'At night every single streetlamp glows warmly across the avenue.'],
  ['ln_o_091', 'Khadijah', 'Sendayan Jogger', 'Sendayan North Track', 180, 219, 'tudung', '#10b981', ['isotonic_drink', 'bunga_raya'], 'Morning 3 km jog linking Sendayan West into Seremban 2 Park!', 'The city parks across Seremban feel so green and restful.'],
  ['ln_o_092', 'Siva Tech', 'IT Consultant', 'TechValley North Corner', 148, 270, 'none', '#0284c7', ['kopi_o', 'pisang_goreng'], 'Heading home to Bandar Springhill after wrapping up at TechValley.', 'Love how Google Maps landmarks connect seamlessly here!'],

  // =========================================================================
  // 3. BANDAR ENSTEK, LABU & BANDAR AINSDALE (30)
  // =========================================================================
  ['ln_o_093', 'Farah Enstek', 'Mercato Shopper', 'Mercato@Enstek Front', 74, 68, 'tudung', '#0d9488', ['matcha_latte', 'boba_tea'], 'Browsing sunlit cafés at Mercato Bandar Enstek!', 'KLIA runway planes pass overhead west of Enstek!', 'gateway'],
  ['ln_o_094', 'Abang Zaki Ens', 'Zemart Delivery', 'Zemart Enstek Walk', 90, 68, 'cap', '#0284c7', ['lotus_roast', 'teh_tarik'], 'Loading fresh groceries into families’ cars outside Zemart Enstek.', 'Politeknik Nilai and Epsom College are right up north.'],
  ['ln_o_095', 'Oliver', 'Epsom Sixth Former', 'Epsom College Quad Walk', 75, 36, 'none', '#1e293b', ['kopi_o', 'pandan_cake'], 'Crimson brick towers of Epsom College Malaysia stand proud in Enstek!', 'Next door sits prestigious Kolej Tunku Kurshiah (TKC).'],
  ['ln_o_096', 'Alya TKC', 'TKC Senior Prefect', 'Kolej Tunku Kurshiah Walk', 92, 36, 'tudung', '#9333ea', ['bunga_raya', 'matcha_latte'], 'Proud TKC heritage moved right here to Bandar Enstek!', 'We love organizing cultural Caklempong performances!'],
  ['ln_o_097', 'Azim Poly', 'Horticulture Student', 'Politeknik Nilai Walk', 35, 52, 'cap', '#16a34a', ['kopi_o', 'pisang_goreng'], 'Growing organic herbs and hibiscus beside Politeknik Nilai!', 'Head east to visit Masjid Kuaters KLIA & Mercato Enstek.'],
  ['ln_o_098', 'Ustaz Rahim Ens', 'Airport Staff Imam', 'Masjid Enstek Courtyard', 52, 52, 'songkok', '#f8fafc', ['herbal_tea', 'bunga_raya'], 'Calm golden dome reflecting morning sunlight at Masjid Kuaters KLIA!', 'So peaceful amid the green groves of Bandar Enstek.'],
  ['ln_o_099', 'Dr. Syafiq Bio', 'Biotech Chemist', 'Enstek Halal Hub Walk', 74, 100, 'none', '#0d9488', ['kunyit', 'masak_lemak'], 'Testing pure Negeri Sembilan turmeric extracts at Enstek Bio Hub!', 'Drive south from here straight into Sendayan and Lukut.'],
  ['ln_o_100', 'Nurul Huda', 'Enstek Pharmacist', 'Klinik Mediviron Enstek', 90, 100, 'tudung', '#0284c7', ['herbal_tea', 'isotonic_drink'], 'Evening stroll past Bandar Enstek’s clean medical precinct.', 'A quick bus stop trip links Bandar Enstek to Nilai and Seremban!'],
  ['ln_o_101', 'Pak Long Labu', 'Old Railway Buff', 'Pekan Labu Timber Row', 113, 84, 'songkok', '#78350f', ['kopi_o', 'roti_bakar'], 'Listening for the distant KTM Komuter horn across Pekan Labu!', 'Order hot kopi O inside Pak Cik Hamzah’s wooden kopitiam.', 'kopitiam'],
  ['ln_o_102', 'Nurse Aisyah', 'Labu Clinic Nurse', 'Klinik Kesihatan Labu', 127, 84, 'tudung', '#14b8a6', ['herbal_tea', 'mangosteen'], 'Peaceful green shade along Jalan Labu Batu 8!', 'Rest anytime if your energy runs low on long road trips.'],
  ['ln_o_103', 'Imam Hashim', 'Labu Mosque Elder', 'Masjid Kariah Labu Walk', 138, 84, 'songkok', '#f8fafc', ['bunga_raya', 'teh_tarik'], 'Our Minangkabau-style village mosque welcomes neighbours from Enstek & Seremban.', 'Enjoy the calm pace of Kampung Labu!'],
  ['ln_o_104', 'Kak Timah Labu', 'Orchard Basket Seller', 'Batu 9 Labu Fruit Walk', 114, 100, 'tudung', '#16a34a', ['mangosteen', 'rambutan'], 'Fresh purple mangosteens and sweet rambutan bunches!', 'Take some back as gifts for friends in Seremban or Nilai!', 'pasar_fruit'],
  ['ln_o_105', 'Hafiz Student', 'Labu School Cyclist', 'SMK Dato’ Shahardin Walk', 129, 100, 'cap', '#2563eb', ['pandan_cake', 'kopi_o'], 'Cycling home through Batu 9 Labu under breezy palms!', 'Look east across the road — modern Bandar Ainsdale sparkles in the sun!'],
  ['ln_o_106', 'Abang Man Labu', 'Sambal Blender', 'Kilang Cili Api Labu Walk', 114, 116, 'cap', '#dc2626', ['cili_api', 'kunyit'], 'Nothing wakes up your taste buds like Batu 10 Labu Cili Api!', 'A staple in every Negeri Sembilan kitchen from Lukut to Mantin.'],
  ['ln_o_107', 'Puan Zulaikha', 'Labu Homestay Host', 'Inap Desa Sungai Labu', 130, 116, 'tudung', '#b45309', ['batik_scarf', 'teh_tarik'], 'Timber veranda looking toward green Seremban 2 hills southwards!', 'Evening crickets sing softly beside Sungai Labu.'],
  ['ln_o_108', 'Chloe Ain', 'Ainsdale Lake Jogger', 'Bandar Ainsdale Galleria', 157, 100, 'none', '#0d9488', ['matcha_latte', 'boba_tea'], 'Morning jog around Bandar Ainsdale’s sparkling lakefront park!', 'Plus Exit 217 is right east for quick highway hops to Nilai!'],
  ['ln_o_109', 'Afiq Barista', 'Coffee Regular', 'Ainsdale Kopi Row', 173, 100, 'cap', '#f97316', ['kopi_o', 'roti_bakar'], 'Grabbed toast and iced coffee before merging onto PLUS Highway!', 'S2 Centrio & Mydin sit directly south past the green valley.'],
  ['ln_o_110', 'Auntie Mei Ain', 'Ainsdale Grocer', 'Ainsdale Fresh Walk', 188, 100, 'none', '#16a34a', ['lotus_roast', 'mangosteen'], 'Picking up fresh produce for tonight’s family dinner in Ainsdale!', 'New neighbourhoods like Ainsdale feel bright and neighbourly.'],
  ['ln_o_111', 'Mr. Vincent', 'Klinik Ainsdale Patient', 'Jalan Ainsdale Walk', 203, 100, 'none', '#14b8a6', ['herbal_tea', 'isotonic_drink'], 'Dr. Azhar’s clinic looks after our whole Bandar Ainsdale crescent.', 'Stay hydrated under the sunny afternoon sky!'],
  ['ln_o_112', 'Officer Faiz', 'PLUS Exit 217 Patrol', 'Plaza Tol Ainsdale Front', 225, 116, 'cap', '#2563eb', ['teh_ais', 'siew_pau'], 'Exit 217 connects Labu and Bandar Ainsdale cleanly to PLUS Expressway!', 'Watch cars and express buses glide up and down the highway lanes!'],
  ['ln_o_113', 'Ustaz Faris', 'Ainsdale Mosque Walk', 'Surau Al-Amin Ainsdale', 157, 116, 'songkok', '#f8fafc', ['herbal_tea', 'bunga_raya'], 'Tranquil evening courtyard at Surau Al-Amin Bandar Ainsdale.', 'Streetlamps glow along Persiaran Ainsdale as dusk falls.'],
  ['ln_o_114', 'Syazwan', 'Ainsdale Badminton Ace', 'Ainsdale Sports Walk', 174, 116, 'cap', '#0d9488', ['shuttle_pack', 'isotonic_drink'], 'Heading in for doubles badminton after work!', 'Visit Coach Faridah inside for a rallying warm-up!'],
  ['ln_o_115', 'Encik Latif', 'Enstek Runner', 'Enstek Central Avenue', 66, 75, 'cap', '#059669', ['isotonic_drink', 'teh_tarik'], 'Morning run along shady Jalan Enstek connecting Mercato and Labu.', 'Notice the myBAS bus shelter ready for fast travel!'],
  ['ln_o_116', 'Kak Ros Labu', 'Kampung Baker', 'Jalan Labu Promenade', 106, 90, 'tudung', '#f59e0b', ['kaya_puff', 'pandan_cake'], 'Steaming kuih lapis and kuih talam for Labu morning market!', 'Say hi to neighbours chatting under the mango trees.'],
  ['ln_o_117', 'Taufik', 'Ainsdale Commuter', 'Persiaran Ainsdale North', 216, 81, 'cap', '#1d4ed8', ['kopi_o', 'siew_pau'], 'Waiting for carpool friends heading north to AEON Nilai & Putrajaya!', 'Ainsdale’s tree-lined boulevards make morning waits pleasant.'],
  ['ln_o_118', 'Meera', 'Yoga Enthusiast', 'Bandar Enstek Park', 44, 84, 'none', '#10b981', ['herbal_tea', 'matcha_latte'], 'Gentle morning stretches amidst Bandar Enstek’s clean air!', 'Seremban to Enstek feels like an endless green garden!'],
  ['ln_o_119', 'Pak Cik Din Labu', 'Dusun Gardener', 'Kampung Labu East', 148, 88, 'straw', '#15803d', ['rambutan', 'durian'], 'Trimming rambutan branches along the quiet Labu–Ainsdale link.', 'Fresh local fruits ripen all across this valley!'],
  ['ln_o_120', 'Azlina', 'Nilai–Labu Bus Rider', 'Labu Bus Curb', 112, 68, 'tudung', '#06b6d4', ['boba_tea', 'teh_ais'], 'Taking myBAS straight from Labu to Terminal One Seremban!', 'Public buses make crossing from Lukut to Mantin effortless.'],
  ['ln_o_121', 'Haziq Poly', 'Sports Student', 'Enstek West Trail', 26, 70, 'cap', '#3b82f6', ['isotonic_drink', 'pisang_goreng'], 'Running intervals down Enstek West Avenue!', 'Notice how quiet and breezy the western edge of the map feels.'],
  ['ln_o_122', 'Sarah Ain', 'Weekend Cyclist', 'Ainsdale East Bridge', 233, 84, 'tudung', '#f43f5e', ['matcha_latte', 'siew_pau'], 'Crossing the PLUS overpass between Bandar Ainsdale and Nilai South!', 'Cars whizz smoothly underneath along the North-South Expressway.'],

  // =========================================================================
  // 4. BANDAR BARU NILAI, AEON NILAI, MESAMALL, USIM, INTI & KTM NILAI (38)
  // =========================================================================
  ['ln_o_123', 'Aisyah AEON', 'AEON Nilai Shopper', 'AEON Mall Nilai Plaza', 298, 68, 'tudung', '#ec4899', ['boba_tea', 'sushi_set'], 'AEON Mall Nilai is huge — full of food halls, arcades, and boutiques!', 'MesaMall sits right west across the road and Giant Nilai is just south!', 'aeon_s2'],
  ['ln_o_124', 'Kenji', 'Bowling League Player', 'MesaMall Nilai Front', 274, 68, 'cap', '#2563eb', ['boba_tea', 'siew_pau'], 'Rolling strikes with INTI classmates at MesaMall Nilai!', 'Try the cinema and arcade cabinets inside MesaMall too!', 'palm_mall'],
  ['ln_o_125', 'Nurse Shikin', 'NCI Hospital Nurse', 'Nilai Medical Centre Front', 274, 52, 'tudung', '#0d9488', ['herbal_tea', 'isotonic_drink'], 'Dedicated medical care right at Nilai Medical Centre (NCI)!', 'Lotus’s Nilai sits directly east across Persiaran Ilmu.'],
  ['ln_o_126', 'Azlan Giant', 'Giant Hypermarket Fan', 'Giant Nilai Walkway', 298, 84, 'cap', '#16a34a', ['lotus_roast', 'durian'], 'Stocking up on weekly snacks at Giant Superstore Nilai!', 'Velodrom Nasional Malaysia shines just southwest across the boulevard.', 'lotus_s2'],
  ['ln_o_127', 'Mei Shan Lotus', 'Bakery Fan', 'Putra Point Lotus’s Walk', 298, 52, 'none', '#14b8a6', ['lotus_roast', 'teh_tarik'], 'Warm roasted bread and chilled desserts out of Lotus’s Nilai!', 'KTM Nilai Station is just a quick stroll east!'],
  ['ln_o_128', 'Brandon', 'INTI Robotics Student', 'INTI University Gate', 298, 36, 'none', '#dc2626', ['kopi_o', 'matcha_latte'], 'Heading out from INTI International University for lunch at Putra Point!', 'Nilai University stands right next door across the avenue.'],
  ['ln_o_129', 'Kavitha Uni', 'Nilai Uni Senior', 'Persiaran Universiti', 274, 36, 'none', '#1d4ed8', ['pandan_cake', 'kopi_o'], 'Admiring Nilai University’s lakeside lawn and clocktower!', 'Nilai Springs Golf Resort borders our campus to the west.'],
  ['ln_o_130', 'Dato’ Azmi', 'Nilai Springs Golfer', 'Nilai Springs Fairway Gate', 253, 36, 'straw', '#059669', ['matcha_latte', 'bunga_raya'], 'Lovely green hills and crisp morning air at Nilai Springs!', 'Rest at our resort lounge anytime for a full Energy boost.'],
  ['ln_o_131', 'Inspector Zaki', 'PLUS Nilai Highway', 'Plaza Tol Nilai Walk', 253, 68, 'cap', '#2563eb', ['kopi_o', 'teh_ais'], 'PLUS Exit 214 is Negeri Sembilan’s busy northern gateway!', 'Head south along E2 straight down to Seremban Gateway and Senawang!'],
  ['ln_o_132', 'Faiz Cyclist', 'Track Sprinter', 'Velodrom Nasional Plaza', 253, 84, 'cap', '#eab308', ['isotonic_drink', 'pisang_goreng'], 'National track cyclists train inside Malaysia’s Velodrom Nasional right here!', 'Check out that golden-crowned stadium roof in 3D!'],
  ['ln_o_133', 'Wai Kit', 'Putra Point Regular', 'Putra Point Kopitiam Walk', 274, 84, 'none', '#ea580c', ['kopi_o', 'roti_bakar'], 'Extra crispy chili pan mee & iced kopi at Putra Point Nilai!', 'University students pack every table by noon.', 'kopitiam'],
  ['ln_o_134', 'Abang Rosli', 'Komuter Daily Rider', 'KTM Nilai Platform Walk', 320, 52, 'cap', '#1e3a8a', ['siew_pau', 'teh_tarik'], 'Catching the KTM Komuter from Nilai straight down to Seremban Station!', 'Watch the blue-and-yellow KTM train glide down the track at x=311!'],
  ['ln_o_135', 'Kakak Salmah', 'Labu Rail Commuter', 'KTM Batang Benar Walk', 320, 100, 'tudung', '#0284c7', ['kopi_o', 'pisang_goreng'], 'Quiet Komuter station between Bandar Baru Nilai and Seremban!', 'Great spot for trainspotters watching the hourly train pass.'],
  ['ln_o_136', 'Pak Cik Bakar N', 'Wet Market Regular', 'Pasar Awam Nilai Walk', 320, 84, 'songkok', '#16a34a', ['rambutan', 'fish_tilapia'], 'Fresh fish, spices, and warm kuih every morning at Pekan Nilai Market!', 'Old Town Pekan Nilai has kept its charm alongside Bandar Baru Nilai.', 'pasar_fruit'],
  ['ln_o_137', 'Siew Mei', 'Yik Mun Pau Lover', 'Jalan Besar Nilai Walk', 320, 68, 'none', '#f59e0b', ['siew_pau', 'kaya_puff'], 'Steaming hot kaya pau and coffee across from Pekan Nilai square!', 'Cross the railway tracks west and you hit AEON Mall Nilai!', 'siew_pau'],
  ['ln_o_138', 'Hafiz USIM', 'USIM Syariah Student', 'USIM Canselori Plaza', 338, 68, 'songkok', '#0d9488', ['matcha_latte', 'pandan_cake'], 'Evening discussions beneath the palm colonnades of USIM Bandar Baru Nilai!', 'Masjid USIM and Stadium USIM stretch up and down this grand boulevard.'],
  ['ln_o_139', 'Ustazah Nurul', 'USIM Campus Lecturer', 'Kompleks Islam USIM', 338, 52, 'tudung', '#0f766e', ['herbal_tea', 'bunga_raya'], 'Look at the glowing Islamic domes at Masjid USIM!', 'Step inside anytime for quiet reflection and +Serenity.'],
  ['ln_o_140', 'Syafiq USIM', 'Varsity Sprinter', 'Stadium USIM Track Gate', 338, 84, 'cap', '#16a34a', ['isotonic_drink', 'shuttle_pack'], 'Morning track warm-ups at Kompleks Sukan USIM!', 'Run a quick lap inside to raise your Serenity score.'],
  ['ln_o_141', 'Nadia USIM', 'Thesis Researcher', 'Perpustakaan USIM Walk', 338, 36, 'tudung', '#0284c7', ['matcha_latte', 'bunga_raya'], 'Quiet reading lounges inside USIM Library keep everyone focused!', 'Dataran Nilai lies just one block east.'],
  ['ln_o_142', 'Irfan Nilai', 'Kite Flyer', 'Dataran Nilai Lawn', 358, 68, 'cap', '#b45309', ['teh_tarik', 'siew_pau'], 'Families bring glowing kites out onto Dataran Nilai at dusk!', 'Just east lies the wholesale giant Nilai 3!'],
  ['ln_o_143', 'Puan Liza Hotel', 'Convention Guest', 'Hotel Seri Nilai Walk', 371, 68, 'tudung', '#6366f1', ['boba_tea', 'pandan_cake'], 'Staying near Dataran Nilai makes shopping at AEON & Nilai 3 a breeze!', 'Check out the cozy rest suite upstairs inside the hotel.'],
  ['ln_o_144', 'Shafiq Art', 'Pottery & Matcha Fan', 'Laman Seni Nilai Walk', 357, 52, 'none', '#ec4899', ['matcha_latte', 'bunga_raya'], 'Sipping ceremonial matcha outside Laman Seni & Kafe Nilai!', 'Look north — you can see all the university hills framing Nilai.'],
  ['ln_o_145', 'Abang Razif', 'Fire Safety Officer', 'Balai Bomba Nilai Walk', 370, 52, 'cap', '#dc2626', ['kopi_o', 'isotonic_drink'], 'Proudly serving Bandar Baru Nilai, USIM, and Nilai 3 from here!', 'Wave anytime as you cruise past on your kapcai or Myvi.'],
  ['ln_o_146', 'Dr. Amira', 'Nilai GP', 'Desa Cempaka Walk', 357, 84, 'tudung', '#14b8a6', ['herbal_tea', 'mangosteen'], 'Breezy walk outside Klinik Kesihatan Nilai!', 'FamilyMart across the corner has warm oden every night.'],
  ['ln_o_147', 'Khai', 'FamilyMart Supporter', 'BBN FamilyMart Walk', 370, 84, 'cap', '#0ea5e9', ['boba_tea', 'sushi_set'], 'Midnight oden runs after USIM study groups — classic Nilai life!', 'Try grabbing snacks from shops inside too.', 'palm_mall'],
  ['ln_o_148', 'Haji Ismail', 'Putra Mosque Elder', 'Masjid Putra Nilai Walk', 358, 100, 'songkok', '#f8fafc', ['bunga_raya', 'herbal_tea'], 'Peaceful courtyard outside Masjid Putra Nilai as twilight settles.', 'Head south past Labu to reach Seremban’s Temiang quarter.'],
  ['ln_o_149', 'Cikgu Faridah', 'Taman Semarak Teacher', 'SMK Taman Semarak Walk', 371, 100, 'tudung', '#2563eb', ['bunga_raya', 'pandan_cake'], 'Students grow tropical orchids and hibiscus in our courtyard garden!', 'Nilai 3 textile malls are right next door to the east.'],
  ['ln_o_150', 'Mr. Selvam', 'Pekan Nilai Elder', 'Kuil Mariamman Nilai Walk', 320, 36, 'none', '#eab308', ['bunga_raya', 'teh_tarik'], 'Chimes and fragrant jasmine outside Kuil Sri Maha Mariamman Nilai!', 'Old Pekan Nilai holds over a century of Negeri Sembilan heritage.'],
  ['ln_o_151', 'Auntie Ho', 'Hilltop Devotee', 'Tokong Guan Yin Nilai Walk', 338, 20, 'none', '#dc2626', ['mangosteen', 'herbal_tea'], 'High above Nilai with cool breezes and glowing red temple eaves!', 'Light peaceful incense inside anytime.'],
  ['ln_o_152', 'Fadli', 'Supper Regular', 'Desaria Corner Nilai Walk', 338, 116, 'cap', '#ea580c', ['teh_ais', 'cili_api'], 'Hot seafood tomyam & crispy keropok lekor right at Desaria Corner!', 'Southern avenue links straight toward Temiang and Downtown Seremban.'],
  ['ln_o_153', 'Amirah Kasia', 'INTI Dorm Resident', 'Desa Kasia Walk', 298, 100, 'tudung', '#1d4ed8', ['siew_pau', 'isotonic_drink'], 'Quick drink run at 99 Speedmart Desa Kasia!', 'AEON Nilai’s lights shimmer two avenues north.'],
  ['ln_o_154', 'Arjun', 'MILA Design Student', 'MILA University Walk', 274, 100, 'none', '#0d9488', ['kopi_o', 'matcha_latte'], 'Sketches of Putra Nilai’s hillside campuses fill my portfolio!', 'Cross west for Nilai Spring Villa Hotel.'],
  ['ln_o_155', 'Vanessa', 'Resort Visitor', 'Nilai Spring Villa Walk', 253, 100, 'none', '#9333ea', ['bunga_raya', 'pandan_cake'], 'Watching PLUS highway headlights trail south toward Seremban!', 'Great spot for peaceful evening breezes.'],
  ['ln_o_156', 'Nurse Dewi', 'Putra Klinik Nurse', 'Jalan BBN 1 Walk', 363, 116, 'tudung', '#14b8a6', ['herbal_tea', 'isotonic_drink'], 'Evening shift outside Poliklinik Putra Nilai — take care on the roads!', 'A myBAS shuttle from Nilai reaches Seremban in minutes.'],
  ['ln_o_157', 'Hakimi', 'Nilai 3 Border Rider', 'Nilai–Nilai 3 Link', 378, 65, 'cap', '#f97316', ['teh_tarik', 'pisang_goreng'], 'Cruising from Dataran Nilai straight into Nilai 3 Wholesale Centre!', 'Look east — colourful bazaar awnings stretch for blocks!'],
  ['ln_o_158', 'Zulkarnaen', 'USIM Cyclist', 'Persiaran USIM', 330, 84, 'cap', '#16a34a', ['isotonic_drink', 'boba_tea'], 'Morning cycle around USIM Stadium & Masjid Kompleks Islam!', 'So many shady trees line these campus avenues.'],
  ['ln_o_159', 'Wei Ling', 'Putra Nilai Jogger', 'Persiaran Putra Nilai', 286, 52, 'none', '#ec4899', ['matcha_latte', 'isotonic_drink'], 'Jogging past AEON Nilai, Lotus’s, and INTI University!', 'The northern expansion really brings Nilai to life!'],
  ['ln_o_160', 'Encik Nazri', 'Bus Commuter', 'AEON & USIM Bus Curb', 310, 68, 'songkok', '#06b6d4', ['kopi_o', 'siew_pau'], 'Catching the myBAS T70 express right outside AEON & USIM Nilai!', 'Bus travel connects Nilai, Labu, Lukut, and Seremban effortlessly!'],

  // =========================================================================
  // 5. NILAI 3 WHOLESALE, PAJAM, KTJ & PEKAN MANTIN (20)
  // =========================================================================
  ['ln_o_161', 'Kakak Zura', 'Carpet Shopper', 'Nilai 3 Karpet Prima Walk', 395, 68, 'tudung', '#dc2626', ['teh_tarik', 'batik_scarf'], 'Bargain-hunting for lush Persian carpets & curtains inside Nilai 3!', 'Step inside Nilai 3 Karpet Prima or Street Mall for wholesale treasures!', 'craft_shop'],
  ['ln_o_162', 'Hajah Melati', 'Bridal Buyer', 'Nilai 3 Street Mall Walk', 395, 52, 'tudung', '#ec4899', ['batik_scarf', 'bunga_raya'], 'Buying songket gifts and pastel pelamin decor at Nilai 3 Street Mall!', 'Tourists pack these wholesale alleys every weekend!'],
  ['ln_o_163', 'Abang Man N3', 'Cendol Regular', 'Medan Selera Nilai 3 Walk', 395, 84, 'cap', '#ea580c', ['cendol_durian', 'teh_ais'], 'Refueling on iced cendol durian after hours of shopping at Nilai 3!', 'Don’t forget to check out the Nilai 3 Wholesale Bus Stop nearby.', 'tasik_kiosk'],
  ['ln_o_164', 'Ustaz Karim N3', 'Surau Custodian', 'Surau Al-Mustaqim Walk', 395, 100, 'songkok', '#0d9488', ['herbal_tea', 'bunga_raya'], 'Calm oasis amid busy Nilai 3 wholesale warehouses.', 'South leads directly down toward Ampangan and Paroi!'],
  ['ln_o_165', 'Aiman N3', 'Hotel Check-In Guest', 'Nilai 3 Hotel Front', 395, 36, 'cap', '#0284c7', ['kopi_o', 'siew_pau'], 'Checked into Nilai 3 Hotel so we can shop early tomorrow morning!', 'LEKAS Highway sits right east connecting Pajam and Mantin.'],
  ['ln_o_166', 'Suhaimi Van', 'Delivery Driver', 'Nilai 3 Selatan Walk', 395, 116, 'cap', '#b91c1c', ['kopi_o', 'pisang_goreng'], 'Loading woven rugs and textiles bound for Seremban and KL!', 'Everything stays moving smoothly along Jalan Nilai 3.'],
  ['ln_o_167', 'Nadia Pajam', 'Citra Hill Resident', 'Pajam Citra Hill Walk', 423, 68, 'tudung', '#0d9488', ['boba_tea', 'matcha_latte'], 'Lovely breezes blowing off Setul forest hills into Pajam Citra Hill!', 'Right east sits classic Pekan Lama Pajam and Kolej Tuanku Ja’afar.'],
  ['ln_o_168', 'Uncle Tan Pajam', 'Railway Historian', 'Pekan Pajam Shophouses', 444, 68, 'none', '#f59e0b', ['kopi_o', 'roti_bakar'], 'Wooden shopfronts along Pekan Pajam look straight out of the 1950s!', 'Try old-school charcoal kopi inside Uncle Lim’s shop.', 'kopitiam'],
  ['ln_o_169', 'James', 'KTJ Sixth Form Student', 'Kolej Tuanku Ja’afar Gate', 424, 52, 'none', '#1e3a8a', ['pandan_cake', 'kopi_o'], 'Walking past KTJ’s green rugby pitches between Pajam and Mantin!', 'Hills wrap around our campus like a cozy green bowl.'],
  ['ln_o_170', 'Nurse Devi Pajam', 'Clinic Nurse', 'Klinik Mediviron Pajam Walk', 445, 52, 'none', '#14b8a6', ['herbal_tea', 'isotonic_drink'], 'Sunny mornings outside Klinik Mediviron Pajam!', 'Rest inside anytime before hiking the Mantin ridge.'],
  ['ln_o_171', 'Imam Razak', 'Kampung Gebok Elder', 'Masjid Pajam Walk', 423, 84, 'songkok', '#f8fafc', ['herbal_tea', 'bunga_raya'], 'Assalamualaikum! Gentle breeze from Kampung Gebok durian hills.', 'Follow this road south and you reach Coral Heights & Sikamat!'],
  ['ln_o_172', 'Pak Cik Ali Durian', 'Orchard Harvester', 'Pasar Buah Pajam Walk', 444, 84, 'straw', '#15803d', ['durian', 'rambutan'], 'Musang King, Tekka & kampung cempedak stacked fresh in baskets!', 'Customers from Nilai 3 and Mantin always stop here for fruit.', 'nsk_s2'],
  ['ln_o_173', 'Mei Yee Golf', 'Staffield Visitor', 'Staffield Resort Walk', 424, 36, 'straw', '#16a34a', ['matcha_latte', 'pandan_cake'], 'Tea on the terrace overlooking Staffield fairways near Mantin!', 'Hills here stay cool well into late morning.'],
  ['ln_o_174', 'Rizal Sports', 'Setul Shuttle Player', 'Dewan Pajam–Mantin Walk', 445, 36, 'cap', '#0d9488', ['shuttle_pack', 'isotonic_drink'], 'Friendly badminton rally wrapping up in Setul–Pajam!', 'Onwards east into Pekan Mantin next!'],
  ['ln_o_175', 'Uncle Wong YTF', 'Hakka Foodie', 'Pekan Mantin Jalan Besar', 470, 68, 'none', '#dc2626', ['kopi_o', 'siew_pau'], 'Pekan Mantin is famous across Malaysia for Hakka Yong Tau Foo!', 'Order hot stuffed tofu & iced kopi inside Auntie Ah Mei’s shop.', 'kopitiam'],
  ['ln_o_176', 'Kakak Aminah Man', 'Mantin Market Shopper', 'Pasar Awam Mantin Walk', 494, 68, 'tudung', '#0284c7', ['kunyit', 'mangosteen'], 'Fresh hillside petai, mangosteens, and ginger at Pasar Mantin!', 'Busy morning banter fills old Pekan Mantin.', 'pasar_fruit'],
  ['ln_o_177', 'Siti Arch', 'Architecture Student', 'Linton Uni Mantin Walk', 508, 68, 'tudung', '#7c3aed', ['matcha_latte', 'kopi_o'], 'Sketching Mantin’s colonial tin-mining streetscapes for studio!', 'Broga Hill hiking trailhead lies just beyond the northeastern hills!'],
  ['ln_o_178', 'Auntie Chew Man', 'Temple Pilgrim', 'Tokong Tan Gong Mantin Walk', 470, 52, 'none', '#dc2626', ['bunga_raya', 'mangosteen'], 'Centuries-old lanterns glowing outside Tokong Tan Gong Mantin!', 'Such calm hillside energy here.'],
  ['ln_o_179', 'Syamil Mantin', 'Broga Rider', 'Petronas Mantin Walk', 509, 52, 'cap', '#0d9488', ['isotonic_drink', 'boba_tea'], 'Gearing up at Petronas Mantin for the winding hill road south to Sikamat!', 'Notice the Mantin & KTJ bus stop right along the main road.'],
  ['ln_o_180', 'Kak Lina Dusun', 'Highland Villa Guest', 'Dusun Mantin Walk', 501, 84, 'tudung', '#16a34a', ['durian', 'herbal_tea'], 'Mist drifting through durian orchards above Pekan Mantin!', 'From Lukut Waterfront to Mantin Highlands — what a grand Seremban world!'],
];

export function buildLukutNilaiOutdoorNPCs(): NPCDef[] {
  const skins = ['#f2c9a0', '#d9a074', '#c68b59', '#f5d0b5', '#8d5524'];
  const pants = ['#334155', '#1e293b', '#475569', '#0f172a'];
  const dirs: Direction[] = ['down', 'left', 'right', 'up'];

  return RAW_LN_OUTDOOR.map((r, idx) => ({
    id: r[0],
    name: r[1],
    role: r[2],
    locationLabel: r[3],
    sceneId: 'outdoor',
    x: r[4],
    y: r[5],
    dir: dirs[idx % dirs.length],
    wanderRadius: 2,
    appearance: {
      skin: skins[idx % skins.length],
      hair: '#1e293b',
      shirt: r[7],
      pants: pants[idx % pants.length],
      hat: r[6],
    },
    favoriteItems: r[8],
    shopId: r[11],
    greetings: {
      morning: `Selamat pagi! ${r[9]}`,
      afternoon: r[9],
      evening: `Selamat petang! ${r[9]}`,
    },
    chatLines: [r[10], 'Open your Map (M) or hop on a myBAS stop to tour from Lukut to Nilai!'],
  }));
}

export const LUKUT_NILAI_TRAFFIC: TrafficCar[] = [
  // 1. PLUS Expressway Northern Section (x=236..242, y=4..134 — meets core PLUS lanes cleanly!)
  { id: 'car_ln_plus_1', axis: 'y', lanePos: 237, pos: 35, min: 4, max: 145, speed: 13.0, dir: 'down', color: '#3b82f6', kind: 'myvi' },
  { id: 'car_ln_plus_2', axis: 'y', lanePos: 238, pos: 95, min: 4, max: 145, speed: 11.2, dir: 'down', color: '#f59e0b', kind: 'bus' },
  { id: 'car_ln_plus_3', axis: 'y', lanePos: 241, pos: 110, min: 4, max: 145, speed: 12.8, dir: 'up', color: '#f8fafc', kind: 'saga' },
  { id: 'car_ln_plus_4', axis: 'y', lanePos: 240, pos: 45, min: 4, max: 145, speed: 11.0, dir: 'up', color: '#dc2626', kind: 'bus' },
  { id: 'moto_ln_plus_1', axis: 'y', lanePos: 236, pos: 72, min: 4, max: 145, speed: 14.5, dir: 'down', color: '#0ea5e9', kind: 'kapcai' },
  { id: 'moto_ln_plus_2', axis: 'y', lanePos: 242, pos: 28, min: 4, max: 145, speed: 14.2, dir: 'up', color: '#ef4444', kind: 'kapcai' },

  // 2. Jalan Seremban–Port Dickson Main West Artery (y=193..194, x=16..190) -> Lukut Waterfront to Palm Mall!
  { id: 'car_lukut_53_1', axis: 'x', lanePos: 193, pos: 142, min: 16, max: 190, speed: 8.4, dir: 'left', color: '#ef4444', kind: 'myvi' },
  { id: 'car_lukut_53_2', axis: 'x', lanePos: 193, pos: 58, min: 16, max: 190, speed: 7.8, dir: 'left', color: '#eab308', kind: 'taxi' },
  { id: 'car_lukut_53_3', axis: 'x', lanePos: 194, pos: 38, min: 16, max: 190, speed: 7.5, dir: 'right', color: '#2563eb', kind: 'bus' },
  { id: 'car_lukut_53_4', axis: 'x', lanePos: 194, pos: 118, min: 16, max: 190, speed: 8.1, dir: 'right', color: '#f8fafc', kind: 'saga' },
  { id: 'moto_lukut_53_1', axis: 'x', lanePos: 193, pos: 96, min: 16, max: 190, speed: 9.8, dir: 'left', color: '#dc2626', kind: 'kapcai' },
  { id: 'moto_lukut_53_2', axis: 'x', lanePos: 194, pos: 165, min: 16, max: 190, speed: 9.5, dir: 'right', color: '#0284c7', kind: 'kapcai' },

  // 3. Springhill–Kota Lukut–S2 West Corridor (y=238..239, x=16..190) & Sendayan South (y=350..351)
  { id: 'car_spr_ew_1', axis: 'x', lanePos: 238, pos: 152, min: 16, max: 190, speed: 7.6, dir: 'left', color: '#10b981', kind: 'myvi' },
  { id: 'car_spr_ew_2', axis: 'x', lanePos: 239, pos: 46, min: 16, max: 190, speed: 7.9, dir: 'right', color: '#f97316', kind: 'saga' },
  { id: 'moto_spr_ew_1', axis: 'x', lanePos: 238, pos: 84, min: 16, max: 190, speed: 9.2, dir: 'left', color: '#eab308', kind: 'kapcai' },
  { id: 'car_luk_s_1', axis: 'x', lanePos: 350, pos: 92, min: 16, max: 190, speed: 7.3, dir: 'right', color: '#3b82f6', kind: 'myvi' },
  { id: 'moto_luk_s_1', axis: 'x', lanePos: 351, pos: 156, min: 16, max: 190, speed: 9.1, dir: 'left', color: '#ef4444', kind: 'kapcai' },

  // 4. Lukut, Pintasan, Springhill & TechValley North-South Roads (x=24..25, 64..65, 104..105, 146..147, y=16..380)
  { id: 'car_luk_ns_1', axis: 'y', lanePos: 24, pos: 265, min: 16, max: 380, speed: 7.8, dir: 'up', color: '#f8fafc', kind: 'myvi' },
  { id: 'moto_luk_ns_1', axis: 'y', lanePos: 25, pos: 198, min: 16, max: 380, speed: 9.4, dir: 'down', color: '#dc2626', kind: 'kapcai' },
  { id: 'car_pin_ns_1', axis: 'y', lanePos: 64, pos: 112, min: 16, max: 380, speed: 7.5, dir: 'up', color: '#0d9488', kind: 'saga' },
  { id: 'moto_pin_ns_1', axis: 'y', lanePos: 65, pos: 292, min: 16, max: 380, speed: 9.6, dir: 'down', color: '#0284c7', kind: 'kapcai' },
  { id: 'car_spr_ns_1', axis: 'y', lanePos: 104, pos: 222, min: 16, max: 380, speed: 8.0, dir: 'up', color: '#eab308', kind: 'taxi' },
  { id: 'moto_spr_ns_1', axis: 'y', lanePos: 105, pos: 74, min: 16, max: 380, speed: 9.3, dir: 'down', color: '#16a34a', kind: 'kapcai' },
  { id: 'car_labu_ns_1', axis: 'y', lanePos: 146, pos: 142, min: 16, max: 380, speed: 7.6, dir: 'up', color: '#2563eb', kind: 'bus' },
  { id: 'moto_labu_ns_1', axis: 'y', lanePos: 147, pos: 318, min: 16, max: 380, speed: 9.5, dir: 'down', color: '#f97316', kind: 'kapcai' },

  // 5. Enstek, Labu, Ainsdale, Bandar Baru Nilai, AEON, USIM, Nilai 3 & Mantin East-West Spine (y=50..51, y=66..67, y=82..83, y=98..99)
  { id: 'car_nil_ew_1', axis: 'x', lanePos: 66, pos: 320, min: 18, max: 530, speed: 8.6, dir: 'left', color: '#ec4899', kind: 'myvi' },
  { id: 'car_nil_ew_2', axis: 'x', lanePos: 67, pos: 180, min: 18, max: 530, speed: 8.2, dir: 'right', color: '#2563eb', kind: 'bus' },
  { id: 'car_nil_ew_3', axis: 'x', lanePos: 66, pos: 468, min: 18, max: 530, speed: 7.9, dir: 'left', color: '#eab308', kind: 'taxi' },
  { id: 'moto_nil_ew_1', axis: 'x', lanePos: 67, pos: 392, min: 18, max: 530, speed: 10.1, dir: 'right', color: '#dc2626', kind: 'kapcai' },
  { id: 'car_nil_n_1', axis: 'x', lanePos: 50, pos: 295, min: 18, max: 530, speed: 7.8, dir: 'left', color: '#f8fafc', kind: 'saga' },
  { id: 'moto_nil_n_1', axis: 'x', lanePos: 51, pos: 430, min: 18, max: 530, speed: 9.7, dir: 'right', color: '#0ea5e9', kind: 'kapcai' },
  { id: 'car_nil_s_1', axis: 'x', lanePos: 82, pos: 345, min: 18, max: 530, speed: 7.5, dir: 'right', color: '#10b981', kind: 'myvi' },
  { id: 'moto_nil_s_1', axis: 'x', lanePos: 98, pos: 185, min: 18, max: 530, speed: 9.4, dir: 'left', color: '#a855f7', kind: 'kapcai' },

  // 6. Bandar Baru Nilai, Nilai 3 & Mantin North-South Boulevards (x=284..285, 328..329, 410..411, 484..485, y=16..140)
  { id: 'car_bbn_ns_1', axis: 'y', lanePos: 284, pos: 72, min: 16, max: 140, speed: 7.4, dir: 'up', color: '#ef4444', kind: 'myvi' },
  { id: 'car_n3_ns_1', axis: 'y', lanePos: 410, pos: 54, min: 16, max: 140, speed: 7.2, dir: 'down', color: '#0284c7', kind: 'bus' },
  { id: 'moto_man_ns_1', axis: 'y', lanePos: 484, pos: 88, min: 16, max: 140, speed: 9.2, dir: 'up', color: '#16a34a', kind: 'kapcai' },
];
