import fs from 'fs/promises';
import path from 'path';
import type {
  Category,
  HeroBanner,
  Order,
  PayPlusTransactionLog,
  Product,
  PromoBanner,
} from '../src/types.ts';

export interface ServerSettings {
  storeName: string;
  domain: string;
  hotline: string;
  email: string;
  announcementText: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  payplusEnv: 'sandbox' | 'live';
  payplusMerchantId: string;
  payplusApplicationKey: string;
  payplusSecretKey: string;
  payplusDomain: string;
}

export interface AdminAuthRecord {
  passwordHash: string;
  passwordSalt: string;
  claimedAt: string;
}

export interface ContactInquiry {
  id: string;
  ticketId: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface DatabaseSchema {
  settings: ServerSettings;
  adminAuth: AdminAuthRecord | null;
  categories: Category[];
  products: Product[];
  heroBanners: HeroBanner[];
  promoBanners: PromoBanner[];
  orders: Order[];
  payplusLogs: PayPlusTransactionLog[];
  contactInquiries?: ContactInquiry[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function daysAgoIso(daysAgo: number, hour = 14): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  d.setUTCHours(hour, 15, 0, 0);
  return d.toISOString();
}

function createInitialSeed(): DatabaseSchema {
  const categories: Category[] = [
    { id: 'cat-appliances', name: 'Home Appliances', slug: 'home-appliances', iconKey: 'blender', accentColor: '#e11d48', sortOrder: 1 },
    { id: 'cat-hardware', name: 'Hardware & Vehicle', slug: 'hardware-vehicle', iconKey: 'wrench', accentColor: '#ea580c', sortOrder: 2 },
    { id: 'cat-luggage', name: 'Luggage & Bags', slug: 'luggage-bags', iconKey: 'briefcase', accentColor: '#0284c7', sortOrder: 3 },
    { id: 'cat-electronics', name: 'Consumer Electronics', slug: 'consumer-electronics', iconKey: 'cpu', accentColor: '#2563eb', sortOrder: 4 },
    { id: 'cat-apparel', name: 'Apparel & Accessories', slug: 'apparel-accessories', iconKey: 'shirt', accentColor: '#9333ea', sortOrder: 5 },
    { id: 'cat-beauty', name: 'Health & Beauty', slug: 'health-beauty', iconKey: 'sparkles', accentColor: '#db2777', sortOrder: 6 },
    { id: 'cat-sports', name: 'Sports & Outdoor', slug: 'sports-outdoor', iconKey: 'trophy', accentColor: '#16a34a', sortOrder: 7 },
    { id: 'cat-watches', name: 'Watches & Accessories', slug: 'watches-accessories', iconKey: 'watch', accentColor: '#334155', sortOrder: 8 },
    { id: 'cat-groceries', name: 'Groceries & Pets', slug: 'groceries-pets', iconKey: 'shopping-basket', accentColor: '#0d9488', sortOrder: 9 },
    { id: 'cat-toys', name: 'Toys, Babies & Kids', slug: 'toys-kids', iconKey: 'baby', accentColor: '#f59e0b', sortOrder: 10 },
    { id: 'cat-decor', name: 'Home Decor & Living', slug: 'home-decor', iconKey: 'lamp', accentColor: '#4f46e5', sortOrder: 11 },
    { id: 'cat-solar', name: 'Solar & Lighting', slug: 'solar-lighting', iconKey: 'sun', accentColor: '#ca8a04', sortOrder: 12 },
  ];

  const products: Product[] = [
    {
      id: 'prod-01',
      title: '2pcs Multipurpose Cleaning Spray Kit',
      sku: 'TNG-CLN-201',
      categoryId: 'cat-appliances',
      categoryName: 'Home Appliances',
      price: 1990,
      originalPrice: 2990,
      discountPercent: 33,
      stock: 48,
      section: 'trending',
      graphicKey: 'spray-kit',
      description: 'Heavy-duty streak-free multipurpose foam & mist spray bottles (2x 500ml) safe for kitchen counters, glass, ceramic tiles, and car interiors.',
      variants: ['Lemon Fresh (2 Pack)', 'Ocean Breeze (2 Pack)'],
      featured: true,
      createdAt: daysAgoIso(12),
    },
    {
      id: 'prod-02',
      title: '5M Silicone Door Bottom Seal Strip',
      sku: 'TNG-HW-502',
      categoryId: 'cat-hardware',
      categoryName: 'Hardware & Vehicle',
      price: 1990,
      originalPrice: 3490,
      discountPercent: 43,
      stock: 85,
      section: 'trending',
      graphicKey: 'door-seal',
      description: 'Self-adhesive 5-meter flexible silicone weather stripping to block dust, insects, rain drafts, and air-conditioning leaks.',
      variants: ['Transparent 35mm', 'Brown 35mm', 'White 35mm'],
      featured: true,
      createdAt: daysAgoIso(11),
    },
    {
      id: 'prod-03',
      title: 'Hygienic V-Comb Head Lice Filter System',
      sku: 'TNG-HB-303',
      categoryId: 'cat-beauty',
      categoryName: 'Health & Beauty',
      price: 2500,
      originalPrice: 3500,
      discountPercent: 29,
      stock: 32,
      section: 'trending',
      graphicKey: 'vcomb',
      description: 'Chemical-free electric suction comb with rounded stainless steel teeth and disposable hygienic capture filters for safe home care.',
      variants: ['Device + 4 Filters', 'Device + 8 Filters'],
      createdAt: daysAgoIso(10),
    },
    {
      id: 'prod-04',
      title: 'UV Cooling Sports Arm Sleeves — 2 Pairs',
      sku: 'TNG-SP-104',
      categoryId: 'cat-sports',
      categoryName: 'Sports & Outdoor',
      price: 1650,
      originalPrice: 3800,
      discountPercent: 57,
      stock: 110,
      section: 'trending',
      graphicKey: 'arm-sleeves',
      description: 'Breathable ice-silk compression sleeves with UPF 50+ sun protection for cricket, cycling, running, and daily riding.',
      variants: ['Black + White (2 Pairs)', 'All Black (2 Pairs)'],
      createdAt: daysAgoIso(9),
    },
    {
      id: 'prod-05',
      title: 'Natural Camphor & Mint Repellent Balls (20pcs)',
      sku: 'TNG-GR-205',
      categoryId: 'cat-groceries',
      categoryName: 'Groceries & Pets',
      price: 1990,
      originalPrice: 2990,
      discountPercent: 33,
      stock: 64,
      section: 'trending',
      graphicKey: 'repellent-balls',
      description: 'Plant-derived aromatic repellent spheres for garages, storerooms, kitchens, and vehicle engine bays. Long-lasting 60-day protection.',
      variants: ['20 Balls Jar'],
      createdAt: daysAgoIso(8),
    },
    {
      id: 'prod-06',
      title: 'Non-Slip Silicone Car Dashboard Anti-Slip Mat',
      sku: 'TNG-HW-901',
      categoryId: 'cat-hardware',
      categoryName: 'Hardware & Vehicle',
      price: 950,
      originalPrice: 1735,
      discountPercent: 45,
      stock: 92,
      section: 'deals999',
      graphicKey: 'car-mat',
      description: 'Heat-resistant washable silicone dashboard pad holds phones, keys, sunglasses, and toll cards securely without adhesives.',
      variants: ['Matte Black', 'Carbon Trim'],
      createdAt: daysAgoIso(8),
    },
    {
      id: 'prod-07',
      title: 'Unisex Digital LED Sports Wrist Watch',
      sku: 'TNG-WT-902',
      categoryId: 'cat-watches',
      categoryName: 'Watches & Accessories',
      price: 862,
      originalPrice: 1440,
      discountPercent: 40,
      stock: 74,
      section: 'deals999',
      graphicKey: 'sports-watch',
      description: 'Lightweight water-resistant LED digital watch with soft skin-friendly silicone strap, stopwatch, and date display.',
      variants: ['Mint Green', 'Matte Black', 'Blush Pink'],
      createdAt: daysAgoIso(7),
    },
    {
      id: 'prod-08',
      title: '3Pcs Collectible Action Desk Figurines Set',
      sku: 'TNG-TY-903',
      categoryId: 'cat-toys',
      categoryName: 'Toys, Babies & Kids',
      price: 946,
      originalPrice: 1676,
      discountPercent: 44,
      stock: 41,
      section: 'deals999',
      graphicKey: 'figurines',
      description: 'Detailed PVC display figurines for gaming setups, shelves, and kids bedrooms. Crisp paint finish with stable stands.',
      variants: ['Set of 3'],
      createdAt: daysAgoIso(7),
    },
    {
      id: 'prod-09',
      title: 'Rattan Plastic Dish Drainer Rack with Drip Tray',
      sku: 'TNG-HM-904',
      categoryId: 'cat-decor',
      categoryName: 'Home Decor & Living',
      price: 1990,
      originalPrice: 2790,
      discountPercent: 29,
      stock: 36,
      section: 'deals999',
      graphicKey: 'dish-rack',
      description: 'Ventilated countertop dish organizer with cutlery slots and removable water drain tray to keep kitchen sinks dry.',
      variants: ['Sage Grey', 'Warm Ivory'],
      createdAt: daysAgoIso(6),
    },
    {
      id: 'prod-10',
      title: 'Spiral Vegetable & Noodle Cutter Slicer',
      sku: 'TNG-HM-905',
      categoryId: 'cat-appliances',
      categoryName: 'Home Appliances',
      price: 1599,
      originalPrice: 2400,
      discountPercent: 33,
      stock: 52,
      section: 'deals999',
      graphicKey: 'spiral-cutter',
      description: 'Stainless-steel dual-blade handheld spiralizer for instant zucchini noodles, carrot ribbons, and salad prep.',
      variants: ['Green & White'],
      createdAt: daysAgoIso(6),
    },
    {
      id: 'prod-11',
      title: 'BML Solar Street Light 400W Waterproof IP67',
      sku: 'TNG-SL-400',
      categoryId: 'cat-solar',
      categoryName: 'Solar & Lighting',
      price: 10600,
      originalPrice: 12000,
      discountPercent: 12,
      stock: 25,
      section: 'bml',
      graphicKey: 'solar-light-400',
      description: 'High-lumen SMD LED solar street lamp with dusk-to-dawn radar motion sensor, mounting bracket, and wireless remote.',
      variants: ['400W Cool White'],
      createdAt: daysAgoIso(5),
    },
    {
      id: 'prod-12',
      title: 'BML Solar Street Light 800W Heavy Duty',
      sku: 'TNG-SL-800',
      categoryId: 'cat-solar',
      categoryName: 'Solar & Lighting',
      price: 13000,
      originalPrice: 15000,
      discountPercent: 13,
      stock: 19,
      section: 'bml',
      graphicKey: 'solar-light-800',
      description: 'Commercial-grade 800W polycrystalline solar flood & street light with 14-hour lithium battery backup and IP67 aluminum housing.',
      variants: ['800W Pro + Pole Arm'],
      createdAt: daysAgoIso(5),
    },
    {
      id: 'prod-13',
      title: 'BML Solar Street Light 300W Garden & Gate',
      sku: 'TNG-SL-300',
      categoryId: 'cat-solar',
      categoryName: 'Solar & Lighting',
      price: 9000,
      originalPrice: 11000,
      discountPercent: 18,
      stock: 30,
      section: 'bml',
      graphicKey: 'solar-light-300',
      description: 'Compact 300W solar security fixture designed for driveways, perimeter walls, and garden pathways.',
      variants: ['300W Standard'],
      createdAt: daysAgoIso(4),
    },
    {
      id: 'prod-14',
      title: 'Rechargeable Solar Megaphone with LED Beacon',
      sku: 'TNG-EL-399',
      categoryId: 'cat-electronics',
      categoryName: 'Consumer Electronics',
      price: 3990,
      originalPrice: 5500,
      discountPercent: 27,
      stock: 22,
      section: 'bml',
      graphicKey: 'megaphone',
      description: 'Portable bullhorn speaker with built-in solar top panel, siren alert mode, USB recording, and bright emergency torch.',
      variants: ['White & Grey'],
      createdAt: daysAgoIso(4),
    },
    {
      id: 'prod-15',
      title: '80mm Bluetooth POS Thermal Receipt Printer',
      sku: 'TNG-EL-801',
      categoryId: 'cat-electronics',
      categoryName: 'Consumer Electronics',
      price: 12800,
      originalPrice: 20000,
      discountPercent: 36,
      stock: 18,
      section: 'just_for_you',
      graphicKey: 'thermal-printer',
      description: 'High-speed 80mm wireless thermal receipt printer compatible with Android, iOS, and Windows POS billing software via Bluetooth and USB.',
      variants: ['USB + Bluetooth'],
      featured: true,
      createdAt: daysAgoIso(3),
    },
    {
      id: 'prod-16',
      title: 'SilverCrest 6-Liter Digital Air Fryer 1800W',
      sku: 'TNG-AP-602',
      categoryId: 'cat-appliances',
      categoryName: 'Home Appliances',
      price: 10925,
      originalPrice: 12990,
      discountPercent: 16,
      stock: 27,
      section: 'just_for_you',
      graphicKey: 'air-fryer',
      description: 'Family-size 6L non-stick air fryer with rapid 360° hot-air circulation, digital touch presets, and detachable dishwasher-safe basket.',
      variants: ['Matte Black 6L'],
      featured: true,
      createdAt: daysAgoIso(3),
    },
    {
      id: 'prod-17',
      title: 'Kids City Road Play Mat Carpet (130x100cm)',
      sku: 'TNG-TY-403',
      categoryId: 'cat-toys',
      categoryName: 'Toys, Babies & Kids',
      price: 2250,
      originalPrice: 2780,
      discountPercent: 19,
      stock: 42,
      section: 'just_for_you',
      graphicKey: 'play-mat',
      description: 'Soft non-slip nursery play rug printed with colorful roads, schools, and parks for toy cars and imaginative play.',
      variants: ['130x100cm City Map'],
      createdAt: daysAgoIso(2),
    },
    {
      id: 'prod-18',
      title: 'Manual Herb, Coriander & Garlic Mill Grinder',
      sku: 'TNG-AP-404',
      categoryId: 'cat-appliances',
      categoryName: 'Home Appliances',
      price: 1099,
      originalPrice: 1679,
      discountPercent: 35,
      stock: 60,
      section: 'just_for_you',
      graphicKey: 'herb-grinder',
      description: 'Twist-action kitchen herb mill with stainless micro-blades for fresh parsley, mint, cilantro, and spices.',
      variants: ['Green & White'],
      createdAt: daysAgoIso(2),
    },
    {
      id: 'prod-19',
      title: 'Premium Black Edition Chronograph Quartz Watch',
      sku: 'TNG-WT-505',
      categoryId: 'cat-watches',
      categoryName: 'Watches & Accessories',
      price: 1880,
      originalPrice: 2900,
      discountPercent: 35,
      stock: 34,
      section: 'just_for_you',
      graphicKey: 'black-watch',
      description: 'Minimalist matte-black stainless steel mesh strap timepiece with scratch-resistant mineral crystal dial.',
      variants: ['All Black Mesh'],
      createdAt: daysAgoIso(2),
    },
    {
      id: 'prod-20',
      title: '48V Cordless Mini Electric Pruning Chainsaw',
      sku: 'TNG-HW-606',
      categoryId: 'cat-hardware',
      categoryName: 'Hardware & Vehicle',
      price: 4990,
      originalPrice: 9450,
      discountPercent: 47,
      stock: 29,
      section: 'just_for_you',
      graphicKey: 'mini-chainsaw',
      description: 'Compact one-handed 48V lithium cordless wood trimmer with safety baffle, 2 rechargeable batteries, and hard carry case.',
      variants: ['2 Batteries + Case'],
      featured: true,
      createdAt: daysAgoIso(1),
    },
    {
      id: 'prod-21',
      title: 'Automatic Ceramic Spin Hair Curler',
      sku: 'TNG-HB-707',
      categoryId: 'cat-beauty',
      categoryName: 'Health & Beauty',
      price: 3590,
      originalPrice: 4200,
      discountPercent: 15,
      stock: 37,
      section: 'just_for_you',
      graphicKey: 'hair-curler',
      description: 'Anti-scald tourmaline ceramic auto-curler with 3 temperature settings and fast 30-second heat-up for salon waves.',
      variants: ['Rose Pearl', 'Midnight Violet'],
      createdAt: daysAgoIso(1),
    },
    {
      id: 'prod-22',
      title: 'RFID Blocking Genuine Leather Slim Wallet',
      sku: 'TNG-LG-808',
      categoryId: 'cat-luggage',
      categoryName: 'Luggage & Bags',
      price: 1750,
      originalPrice: 2200,
      discountPercent: 20,
      stock: 54,
      section: 'just_for_you',
      graphicKey: 'leather-wallet',
      description: 'Slim bifold men’s wallet featuring 8 card slots, ID window, dual note compartments, and RFID card-skim protection.',
      variants: ['Espresso Black', 'Chestnut Brown'],
      createdAt: daysAgoIso(1),
    },
    {
      id: 'prod-23',
      title: 'Smart PIR Motion Sensor E27 Light Bulb Holder',
      sku: 'TNG-EL-809',
      categoryId: 'cat-electronics',
      categoryName: 'Consumer Electronics',
      price: 1890,
      originalPrice: 2550,
      discountPercent: 26,
      stock: 72,
      section: 'just_for_you',
      graphicKey: 'motion-holder',
      description: 'Automatic 360° infrared motion-sensing E27 socket adapter with adjustable delay timer for hallways, stairs, and porches.',
      variants: ['E27 Screw Base'],
      createdAt: daysAgoIso(1),
    },
    {
      id: 'prod-24',
      title: 'Inflatable Velvet Air Lounge Sofa with Footrest',
      sku: 'TNG-HM-810',
      categoryId: 'cat-decor',
      categoryName: 'Home Decor & Living',
      price: 4200,
      originalPrice: 5990,
      discountPercent: 30,
      stock: 21,
      section: 'just_for_you',
      graphicKey: 'air-sofa',
      description: 'Ergonomic flocked-velvet lounge chair and matching ottoman footrest. Inflates in minutes for living rooms, balconies, and camping.',
      variants: ['Slate Grey + Ottoman'],
      createdAt: daysAgoIso(0),
    },
  ];

  const heroBanners: HeroBanner[] = [
    {
      id: 'hero-1',
      eyebrow: 'Islandwide Express Delivery',
      title: 'Fuel Your Game, Gear Up Like a Pro',
      subtitle: 'Sports essentials, smart electronics, and daily home gear with Cash on Delivery & PayPlus instant checkout.',
      ctaText: 'Shop Sports & Outdoor',
      targetCategory: 'cat-sports',
      themeGradient: 'from-amber-400 via-orange-500 to-rose-600',
      accentColor: '#d9142b',
      graphicKey: 'hero-sports',
    },
    {
      id: 'hero-2',
      eyebrow: 'Up to 47% Off Home & Hardware',
      title: 'Smart Living & Cordless Workshop Tools',
      subtitle: 'Upgrade your kitchen and workshop with 6L digital air fryers, solar lighting, and 48V cordless tools.',
      ctaText: 'Explore Appliances',
      targetCategory: 'cat-appliances',
      themeGradient: 'from-slate-900 via-slate-800 to-rose-900',
      accentColor: '#d9142b',
      graphicKey: 'hero-tech',
    },
    {
      id: 'hero-3',
      eyebrow: 'Value Picks Under LKR 2,000',
      title: 'Daily Essentials & 999 Super Savers',
      subtitle: 'Curated household problem-solvers delivered straight to your doorstep across all 25 districts in Sri Lanka.',
      ctaText: 'View 999 Deals',
      targetCategory: 'deals999',
      themeGradient: 'from-emerald-600 via-teal-600 to-cyan-700',
      accentColor: '#0f766e',
      graphicKey: 'hero-value',
    },
  ];

  const promoBanners: PromoBanner[] = [
    {
      id: 'promo-1',
      title: 'Smart Tech & Gadgets',
      subtitle: '15% – 36% Off Electronics',
      ctaText: 'Shop Tech',
      targetCategory: 'cat-electronics',
      bgGradient: 'from-sky-500 to-blue-700',
      graphicKey: 'promo-tech',
    },
    {
      id: 'promo-2',
      title: 'Solar & Outdoor Power',
      subtitle: 'IP67 Waterproof Floodlights',
      ctaText: 'Shop Solar',
      targetCategory: 'cat-solar',
      bgGradient: 'from-amber-500 to-orange-600',
      graphicKey: 'promo-solar',
    },
    {
      id: 'promo-3',
      title: 'Hot Flash Deals',
      subtitle: 'Up to 57% Off Everyday Gear',
      ctaText: 'Grab Deals',
      targetCategory: 'deals999',
      bgGradient: 'from-rose-600 to-red-700',
      graphicKey: 'promo-deals',
    },
  ];

  const orders: Order[] = [
    {
      id: 'ord-seed-1001',
      orderNumber: 'TNG-261201',
      customer: {
        firstname: 'Kasun',
        lastname: 'Perera',
        email: 'kasun.perera@example.lk',
        phoneNumber: '771234567',
        dialCode: '+94',
        nic: '199412301122',
        address: '42 Galle Road, Dehiwala',
        city: 'Colombo',
        postalCode: '10350',
      },
      items: [
        { productId: 'prod-16', title: 'SilverCrest 6-Liter Digital Air Fryer 1800W', sku: 'TNG-AP-602', variant: 'Matte Black 6L', unitPrice: 10925, quantity: 1, lineTotal: 10925 },
        { productId: 'prod-01', title: '2pcs Multipurpose Cleaning Spray Kit', sku: 'TNG-CLN-201', variant: 'Lemon Fresh (2 Pack)', unitPrice: 1990, quantity: 1, lineTotal: 1990 },
      ],
      subtotal: 12915,
      deliveryFee: 0,
      totalAmount: 12915,
      paymentMethod: 'PAYPLUS_UAT',
      paymentStatus: 'PAID',
      orderStatus: 'DELIVERED',
      payplusReference: 'PP-UAT-908412',
      createdAt: daysAgoIso(5, 10),
      updatedAt: daysAgoIso(4, 16),
    },
    {
      id: 'ord-seed-1002',
      orderNumber: 'TNG-261202',
      customer: {
        firstname: 'Nethmi',
        lastname: 'Fernando',
        email: 'nethmi.f@example.lk',
        phoneNumber: '714567890',
        dialCode: '+94',
        nic: '199756702345',
        address: '18 Peradeniya Road',
        city: 'Kandy',
        postalCode: '20000',
      },
      items: [
        { productId: 'prod-12', title: 'BML Solar Street Light 800W Heavy Duty', sku: 'TNG-SL-800', variant: '800W Pro + Pole Arm', unitPrice: 13000, quantity: 1, lineTotal: 13000 },
      ],
      subtotal: 13000,
      deliveryFee: 0,
      totalAmount: 13000,
      paymentMethod: 'PAYPLUS_UAT',
      paymentStatus: 'PAID',
      orderStatus: 'SHIPPED',
      payplusReference: 'PP-UAT-908477',
      createdAt: daysAgoIso(4, 11),
      updatedAt: daysAgoIso(3, 15),
    },
    {
      id: 'ord-seed-1003',
      orderNumber: 'TNG-261203',
      customer: {
        firstname: 'Dilshan',
        lastname: 'Jayawardena',
        email: 'dilshan.j@example.lk',
        phoneNumber: '768899112',
        dialCode: '+94',
        nic: '199123405678',
        address: '105 Wakwella Road',
        city: 'Galle',
        postalCode: '80000',
      },
      items: [
        { productId: 'prod-20', title: '48V Cordless Mini Electric Pruning Chainsaw', sku: 'TNG-HW-606', variant: '2 Batteries + Case', unitPrice: 4990, quantity: 1, lineTotal: 4990 },
        { productId: 'prod-02', title: '5M Silicone Door Bottom Seal Strip', sku: 'TNG-HW-502', variant: 'Brown 35mm', unitPrice: 1990, quantity: 2, lineTotal: 3980 },
      ],
      subtotal: 8970,
      deliveryFee: 0,
      totalAmount: 8970,
      paymentMethod: 'COD',
      paymentStatus: 'COD_PENDING',
      orderStatus: 'CONFIRMED',
      createdAt: daysAgoIso(3, 15),
      updatedAt: daysAgoIso(3, 16),
    },
    {
      id: 'ord-seed-1004',
      orderNumber: 'TNG-261204',
      customer: {
        firstname: 'Sanduni',
        lastname: 'Wickramasinghe',
        email: 'sanduni.w@example.lk',
        phoneNumber: '779922334',
        dialCode: '+94',
        nic: '200067801234',
        address: '77 Negombo Road',
        city: 'Wattala',
        postalCode: '11300',
      },
      items: [
        { productId: 'prod-15', title: '80mm Bluetooth POS Thermal Receipt Printer', sku: 'TNG-EL-801', variant: 'USB + Bluetooth', unitPrice: 12800, quantity: 1, lineTotal: 12800 },
      ],
      subtotal: 12800,
      deliveryFee: 0,
      totalAmount: 12800,
      paymentMethod: 'PAYPLUS_UAT',
      paymentStatus: 'PAID',
      orderStatus: 'PACKED',
      payplusReference: 'PP-UAT-908519',
      createdAt: daysAgoIso(2, 13),
      updatedAt: daysAgoIso(2, 14),
    },
    {
      id: 'ord-seed-1005',
      orderNumber: 'TNG-261205',
      customer: {
        firstname: 'Tharindu',
        lastname: 'Silva',
        email: 'tharindu.s@example.lk',
        phoneNumber: '752233445',
        dialCode: '+94',
        nic: '199534509876',
        address: '29 High Level Road',
        city: 'Nugegoda',
        postalCode: '10250',
      },
      items: [
        { productId: 'prod-21', title: 'Automatic Ceramic Spin Hair Curler', sku: 'TNG-HB-707', variant: 'Rose Pearl', unitPrice: 3590, quantity: 1, lineTotal: 3590 },
        { productId: 'prod-07', title: 'Unisex Digital LED Sports Wrist Watch', sku: 'TNG-WT-902', variant: 'Matte Black', unitPrice: 862, quantity: 1, lineTotal: 862 },
      ],
      subtotal: 4452,
      deliveryFee: 350,
      totalAmount: 4802,
      paymentMethod: 'PAYPLUS_UAT',
      paymentStatus: 'PAID',
      orderStatus: 'CONFIRMED',
      payplusReference: 'PP-UAT-908602',
      createdAt: daysAgoIso(1, 17),
      updatedAt: daysAgoIso(1, 17),
    },
    {
      id: 'ord-seed-1006',
      orderNumber: 'TNG-261206',
      customer: {
        firstname: 'Amaya',
        lastname: 'Ratnayake',
        email: 'amaya.r@example.lk',
        phoneNumber: '774455667',
        dialCode: '+94',
        nic: '199878904321',
        address: '12 Lake Drive',
        city: 'Kurunegala',
        postalCode: '60000',
      },
      items: [
        { productId: 'prod-24', title: 'Inflatable Velvet Air Lounge Sofa with Footrest', sku: 'TNG-HM-810', variant: 'Slate Grey + Ottoman', unitPrice: 4200, quantity: 1, lineTotal: 4200 },
      ],
      subtotal: 4200,
      deliveryFee: 350,
      totalAmount: 4550,
      paymentMethod: 'COD',
      paymentStatus: 'COD_PENDING',
      orderStatus: 'PENDING',
      createdAt: daysAgoIso(0, 9),
      updatedAt: daysAgoIso(0, 9),
    },
  ];

  const payplusLogs: PayPlusTransactionLog[] = [
    {
      id: 'pp-log-1',
      orderId: 'TNG-261201',
      environment: 'sandbox',
      mode: 'UAT_SIMULATOR',
      endpoint: 'https://gateway-sandbox-api-uat.payplus.lk/api/payment-session/create',
      status: 'PAID',
      gatewayReference: 'PP-UAT-908412',
      requestSummary: {
        merchantId: 'TAPNGRAB_UAT',
        domain: 'tapngrab.lk',
        amount: 12915,
        currency: 'LKR',
        platformType: 'WEB',
        source: 'NODE_JS',
      },
      rawCallback: { orderId: 'TNG-261201', status: 'SUCCESS', referenceNo: 'PP-UAT-908412', amount: 12915, currency: 'LKR' },
      createdAt: daysAgoIso(5, 10),
      updatedAt: daysAgoIso(5, 10),
    },
    {
      id: 'pp-log-2',
      orderId: 'TNG-261202',
      environment: 'sandbox',
      mode: 'UAT_SIMULATOR',
      endpoint: 'https://gateway-sandbox-api-uat.payplus.lk/api/payment-session/create',
      status: 'PAID',
      gatewayReference: 'PP-UAT-908477',
      requestSummary: {
        merchantId: 'TAPNGRAB_UAT',
        domain: 'tapngrab.lk',
        amount: 13000,
        currency: 'LKR',
        platformType: 'WEB',
        source: 'NODE_JS',
      },
      rawCallback: { orderId: 'TNG-261202', status: 'SUCCESS', referenceNo: 'PP-UAT-908477', amount: 13000, currency: 'LKR' },
      createdAt: daysAgoIso(4, 11),
      updatedAt: daysAgoIso(4, 11),
    },
    {
      id: 'pp-log-3',
      orderId: 'TNG-261204',
      environment: 'sandbox',
      mode: 'UAT_SIMULATOR',
      endpoint: 'https://gateway-sandbox-api-uat.payplus.lk/api/payment-session/create',
      status: 'PAID',
      gatewayReference: 'PP-UAT-908519',
      requestSummary: {
        merchantId: 'TAPNGRAB_UAT',
        domain: 'tapngrab.lk',
        amount: 12800,
        currency: 'LKR',
        platformType: 'WEB',
        source: 'NODE_JS',
      },
      rawCallback: { orderId: 'TNG-261204', status: 'SUCCESS', referenceNo: 'PP-UAT-908519', amount: 12800, currency: 'LKR' },
      createdAt: daysAgoIso(2, 13),
      updatedAt: daysAgoIso(2, 13),
    },
    {
      id: 'pp-log-4',
      orderId: 'TNG-261205',
      environment: 'sandbox',
      mode: 'UAT_SIMULATOR',
      endpoint: 'https://gateway-sandbox-api-uat.payplus.lk/api/payment-session/create',
      status: 'PAID',
      gatewayReference: 'PP-UAT-908602',
      requestSummary: {
        merchantId: 'TAPNGRAB_UAT',
        domain: 'tapngrab.lk',
        amount: 4802,
        currency: 'LKR',
        platformType: 'WEB',
        source: 'NODE_JS',
      },
      rawCallback: { orderId: 'TNG-261205', status: 'SUCCESS', referenceNo: 'PP-UAT-908602', amount: 4802, currency: 'LKR' },
      createdAt: daysAgoIso(1, 17),
      updatedAt: daysAgoIso(1, 17),
    },
  ];

  return {
    settings: {
      storeName: 'TapNGrab',
      domain: 'tapngrab.lk',
      hotline: '(+94) 77 123 4567',
      email: 'info@tapngrab.lk',
      announcementText: 'Islandwide Express Delivery · Free Shipping on Orders Above LKR 5,000',
      deliveryFee: 350,
      freeDeliveryThreshold: 5000,
      payplusEnv: (process.env.PAYPLUS_ENV === 'live' ? 'live' : 'sandbox'),
      payplusMerchantId: process.env.PAYPLUS_MERCHANT_ID || '',
      payplusApplicationKey: process.env.PAYPLUS_APPLICATION_KEY || '',
      payplusSecretKey: process.env.PAYPLUS_SECRET_KEY || '',
      payplusDomain: process.env.PAYPLUS_DOMAIN || 'tapngrab.lk',
    },
    adminAuth: null,
    categories,
    products,
    heroBanners,
    promoBanners,
    orders,
    payplusLogs,
    contactInquiries: [],
  };
}

let cachedDb: DatabaseSchema | null = null;
let writeQueue: Promise<void> = Promise.resolve();

export async function getDb(): Promise<DatabaseSchema> {
  if (cachedDb) return cachedDb;
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    if (!parsed.products || !parsed.categories || !parsed.settings) {
      throw new Error('Incomplete database file');
    }
    cachedDb = parsed;
    return cachedDb;
  } catch {
    const seed = createInitialSeed();
    await persistDb(seed);
    cachedDb = seed;
    return cachedDb;
  }
}

export async function updateDb<T>(mutator: (db: DatabaseSchema) => T | Promise<T>): Promise<T> {
  let result!: T;
  writeQueue = writeQueue.then(async () => {
    const db = await getDb();
    result = await mutator(db);
    await persistDb(db);
  });
  await writeQueue;
  return result;
}

async function persistDb(db: DatabaseSchema): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${DB_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(db, null, 2), 'utf8');
  await fs.rename(tempPath, DB_FILE);
}
