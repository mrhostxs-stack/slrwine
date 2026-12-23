export type PageRoute =
  | 'home'
  | 'collections'
  | 'locations'
  | 'portfolio'
  | 'about'
  | 'contact'
  | 'admin'
  | 'privacy-policy'
  | 'cookie-policy'
  | 'terms'
  | 'disclaimer'
  | 'responsible-drinking'
  | 'product'
  | 'checkout'
  | 'account';

export type SpiritCategory =
  | 'ALL'
  | 'WHISKEY'
  | 'VODKA'
  | 'GIN'
  | 'TEQUILA'
  | 'RUM'
  | 'WINE'
  | 'CHAMPAGNE'
  | 'BRANDY'
  | 'LIQUEUR';

export type BottleSilhouette =
  | 'whisky'
  | 'decanter'
  | 'vodka'
  | 'gin'
  | 'tequila'
  | 'rum'
  | 'wine'
  | 'champagne'
  | 'brandy'
  | 'liqueur';

export interface ProductImageItem {
  id?: string;
  url: string;
  alt?: string;
  position: number;
  isPrimary: boolean;
}

export interface SpiritProduct {
  id: string;
  brand: string;
  name: string;
  category: Exclude<SpiritCategory, 'ALL'>;
  volume: string;
  price: number;
  abv: string;
  origin: string;
  age?: string;
  limited?: boolean;
  inStock?: boolean;
  silhouette: BottleSilhouette;
  glassTint: string;
  liquidTint: string;
  foilTint: string;
  labelTint: string;
  accentTint: string;
  imageUrl?: string;
  primaryImage?: string;
  imageCount?: number;
  description: string;
  tastingNotes: {
    nose: string;
    palate: string;
    finish: string;
  };
  availableCities: string[];
  sortOrder?: number;
}

export interface StoreLocation {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  hours: string;
  phone: string;
  lat: number;
  lng: number;
  flagship?: boolean;
  features: string[];
  directionsUrl: string;
}

export interface HeroSettings {
  eyebrow: string;
  headline: string;
  subtitle: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  heroImageUrl: string;
}

export interface ContactSettings {
  phone: string;
  whatsapp: string;
  email: string;
  domain: string;
  headquarters: string;
  hours: string;
}

export interface PrivateEvent {
  id: string;
  date: string;
  title: string;
  city: string;
  venue: string;
  seatsLeft: number;
  category: string;
  summary: string;
}

export interface ReservationRecord {
  id?: string;
  reference: string;
  productId?: string;
  productName: string;
  storeName: string;
  customerName: string;
  phone: string;
  quantity: number;
  status?: 'pending' | 'confirmed' | 'cancelled';
  userId?: string;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  paymentMode: 'cod' | 'upi';
  photoURL?: string;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  role: 'admin';
  createdAt: string;
}

export interface WishlistItem {
  productId: string;
  brand: string;
  name: string;
  volume: string;
  price: number;
  imageUrl?: string;
  addedAt?: string;
}

export const ASSETS = {
  // Opulent dark-espresso campaign imagery
  ageGateDoors: '/src/assets/images/age_gate_doors_1797923968773.jpg',
  heroTableBottles: '/src/assets/images/hero_table_bottles_1797923968957.jpg',
  curatedColumnBottles: '/src/assets/images/curated_column_bottles_1797923968248.jpg',
  rareDecanterSpotlight: '/src/assets/images/rare_decanter_spotlight_1797923968247.jpg',
  flagshipStorefront: '/src/assets/images/flagship_storefront_1797923970296.jpg',
  premiumWhiskyCollection: '/src/assets/images/premium_whisky_collection_1797923968304.jpg',
  // Unified dark-studio individual bottle portraits (3:4)
  bottleBordeauxRuby: '/src/assets/images/bottle_bordeaux_ruby_1797927012760.jpg',
  bottleSingleMaltAmber: '/src/assets/images/bottle_single_malt_amber_1797927013151.jpg',
  bottleCraftGinNoir: '/src/assets/images/bottle_craft_gin_noir_1797927013087.jpg',
  bottleChampagneGold: '/src/assets/images/bottle_champagne_gold_1797927012833.jpg',
  bottleTequilaCrystal: '/src/assets/images/bottle_tequila_crystal_1797927014389.jpg',
  bottleCognacXo: '/src/assets/images/bottle_cognac_xo_1797927013433.jpg',
  // Panoramic footer glass bottle lineup
  footerBottleLineup: '/src/assets/images/footer_bottle_lineup_1797932556646.jpg',
} as const;

export const HERO_PRESETS = [
  { label: 'Dark Bottle Table', url: ASSETS.heroTableBottles },
  { label: 'Fluted Walnut Column', url: ASSETS.curatedColumnBottles },
  { label: 'Rare Decanter Vault', url: ASSETS.rareDecanterSpotlight },
  { label: 'Flagship Night Storefront', url: ASSETS.flagshipStorefront },
  { label: 'Obsidian Whisky Set', url: ASSETS.premiumWhiskyCollection },
  { label: 'Carved Brass Doors', url: ASSETS.ageGateDoors },
  { label: 'Bordeaux Ruby Bottle', url: ASSETS.bottleBordeauxRuby },
  { label: 'Glencairn 18 YO Malt', url: ASSETS.bottleSingleMaltAmber },
  { label: 'Jodhpur Reserve Gin', url: ASSETS.bottleCraftGinNoir },
  { label: 'Cuvée d’Or Champagne', url: ASSETS.bottleChampagneGold },
  { label: 'Crystal Añejo Decanter', url: ASSETS.bottleTequilaCrystal },
  { label: 'Teardrop XO Cognac', url: ASSETS.bottleCognacXo },
] as const;

export const DEFAULT_HERO: HeroSettings = {
  eyebrow: 'House of SLR Spirits',
  headline: 'Indulge in Luxury.',
  subtitle:
    'Explore an exceptional collection of rare single malts, grand cru wines, artisanal gins and collector decanters — curated for the discerning palate.',
  primaryCtaLabel: 'Explore Collection',
  secondaryCtaLabel: 'Find a Store',
  heroImageUrl: ASSETS.heroTableBottles,
};

export const DEFAULT_CONTACT: ContactSettings = {
  phone: '+91 98100 33333',
  whatsapp: '+91 98100 33333',
  email: 'concierge@slrspirits.com',
  domain: 'slrspirits.com',
  headquarters: 'Bristol Plaza, MG Road, Gurugram, Haryana 122002',
  hours: 'Daily · 10:00 AM – 11:30 PM',
};

export const CATEGORIES: { id: SpiritCategory; label: string }[] = [
  { id: 'ALL', label: 'All Spirits' },
  { id: 'WHISKEY', label: 'Whiskey' },
  { id: 'WINE', label: 'Wine' },
  { id: 'CHAMPAGNE', label: 'Champagne' },
  { id: 'GIN', label: 'Gin' },
  { id: 'TEQUILA', label: 'Tequila' },
  { id: 'BRANDY', label: 'Cognac' },
  { id: 'VODKA', label: 'Vodka' },
  { id: 'RUM', label: 'Rum' },
  { id: 'LIQUEUR', label: 'Liqueur' },
];

export const CATALOG: SpiritProduct[] = [
  {
    id: 'slr-glencairn-18',
    brand: 'GLENCAIRN DISTILLERY',
    name: 'Highland Single Malt Scotch 18 YO',
    category: 'WHISKEY',
    volume: '700ml',
    price: 28500,
    abv: '46.0%',
    origin: 'Highlands, Scotland',
    age: '18 Years',
    limited: true,
    inStock: true,
    silhouette: 'whisky',
    glassTint: '#2B1F16',
    liquidTint: '#B9641B',
    foilTint: '#C9A25B',
    labelTint: '#1A120C',
    accentTint: '#C9A25B',
    imageUrl: ASSETS.bottleSingleMaltAmber,
    primaryImage: ASSETS.bottleSingleMaltAmber,
    description:
      'Founded in 1898, Glencairn matures this flagship 18-year Highland malt in Oloroso sherry butts and refill American oak for glowing molten amber depth.',
    tastingNotes: {
      nose: 'Dried figs, polished cedar, heather honey, and toasted walnut.',
      palate: 'Velvet dark chocolate, Seville orange peel, warm clove, and sweet oak.',
      finish: 'Long, spiced amber warmth with lingering orchard fruit.',
    },
    availableCities: ['Gurugram', 'New Delhi', 'Mumbai'],
  },
  {
    id: 'slr-haut-medoc-2018',
    brand: 'CHÂTEAU HAUT-MÉDOC',
    name: 'Grand Cru Classé Bordeaux 2018',
    category: 'WINE',
    volume: '750ml',
    price: 12400,
    abv: '13.5%',
    origin: 'Margaux, Bordeaux',
    age: '2018 Vintage',
    limited: true,
    inStock: true,
    silhouette: 'wine',
    glassTint: '#2C1216',
    liquidTint: '#6E1423',
    foilTint: '#6E1423',
    labelTint: '#F5EFE6',
    accentTint: '#C9A25B',
    imageUrl: ASSETS.bottleBordeauxRuby,
    primaryImage: ASSETS.bottleBordeauxRuby,
    description:
      'Estate-bottled Grand Cru Classé from the celebrated 2018 harvest, aged eighteen months in new French oak barriques for profound ruby depth and velvety structure.',
    tastingNotes: {
      nose: 'Blackcurrant cassis, crushed violet, graphite, and cedar cigar box.',
      palate: 'Full-bodied ruby richness with dark plum, wild blackberry, and mocha.',
      finish: 'Silky, regal tannins echoing dark cherry and warm spice.',
    },
    availableCities: ['Gurugram', 'New Delhi', 'Mumbai'],
  },
  {
    id: 'slr-jodhpur-reserve',
    brand: 'JODHPUR RESERVE',
    name: 'Artisanal Small Batch Craft Gin',
    category: 'GIN',
    volume: '700ml',
    price: 4950,
    abv: '43.0%',
    origin: 'Rajasthan, India',
    inStock: true,
    silhouette: 'gin',
    glassTint: '#161412',
    liquidTint: '#D8D2C5',
    foilTint: '#C9A25B',
    labelTint: '#1A120C',
    accentTint: '#C9A25B',
    imageUrl: ASSETS.bottleCraftGinNoir,
    primaryImage: ASSETS.bottleCraftGinNoir,
    description:
      'Presented in matte obsidian glass, this royal Rajasthan small-batch gin blends wild juniper berries, Darjeeling green tea, coriander seed, and sweet orange peel.',
    tastingNotes: {
      nose: 'Crushed juniper, bitter citrus blossom, white pepper, and cardamom.',
      palate: 'Silky dry botanical poise framed by lemongrass and earthy angelica.',
      finish: 'Crisp, enduring spiced-citrus glow designed for classic martinis.',
    },
    availableCities: ['Gurugram', 'New Delhi', 'Faridabad', 'Sonipat', 'Mumbai'],
  },
  {
    id: 'slr-cuvee-dor-1996',
    brand: 'CUVÉE D’OR',
    name: 'Prestige Vintage 1996 Grand Cru',
    category: 'CHAMPAGNE',
    volume: '750ml',
    price: 68500,
    abv: '12.5%',
    origin: 'Côte des Blancs, France',
    age: '1996 Vintage',
    limited: true,
    inStock: true,
    silhouette: 'champagne',
    glassTint: '#1E241A',
    liquidTint: '#E3C180',
    foilTint: '#C9A25B',
    labelTint: '#1A120C',
    accentTint: '#C9A25B',
    imageUrl: ASSETS.bottleChampagneGold,
    primaryImage: ASSETS.bottleChampagneGold,
    description:
      'Rare Blanc de Blancs Grand Cru Champagne disgorged from deep chalk cellars, uniting razor-sharp minerality with decadent toasted brioche and gold honey.',
    tastingNotes: {
      nose: 'Toasted brioche, roasted hazelnut, candied lemon peel, and white truffle.',
      palate: 'Whisper-fine mousse unfolding baked quince, chalk, and golden almond.',
      finish: 'Remarkably poised, shimmering, and cellar-worthy.',
    },
    availableCities: ['Gurugram', 'New Delhi', 'Mumbai'],
  },
  {
    id: 'slr-casa-reyes-anejo',
    brand: 'CASA REYES',
    name: 'Extra Añejo Crystal Decanter Tequila',
    category: 'TEQUILA',
    volume: '750ml',
    price: 24800,
    abv: '40.0%',
    origin: 'Los Altos, Jalisco',
    age: '36 Months',
    limited: true,
    inStock: true,
    silhouette: 'tequila',
    glassTint: '#3B2817',
    liquidTint: '#C86D1F',
    foilTint: '#C9A25B',
    labelTint: '#1A120C',
    accentTint: '#C9A25B',
    imageUrl: ASSETS.bottleTequilaCrystal,
    primaryImage: ASSETS.bottleTequilaCrystal,
    description:
      'Slow-roasted highland Blue Weber agave rested thirty-six months in charred French oak, bottled in hand-cut crystal topped with hammered antique bronze.',
    tastingNotes: {
      nose: 'Roasted agave, warm butterscotch, dark cacao, and cinnamon bark.',
      palate: 'Luxurious dried apricot, espresso bean, vanilla pod, and gentle spice.',
      finish: 'Velvety, mahogany-warm echo with mineral precision.',
    },
    availableCities: ['Gurugram', 'New Delhi', 'Mumbai'],
  },
  {
    id: 'slr-maison-valeur-xo',
    brand: 'MAISON VALEUR',
    name: 'XO Grande Champagne Crystal Cognac',
    category: 'BRANDY',
    volume: '700ml',
    price: 42500,
    abv: '40.0%',
    origin: 'Cognac, France',
    age: 'Up to 35 Years',
    limited: true,
    inStock: true,
    silhouette: 'brandy',
    glassTint: '#36190C',
    liquidTint: '#8F2418',
    foilTint: '#C9A25B',
    labelTint: '#1A120C',
    accentTint: '#C9A25B',
    imageUrl: ASSETS.bottleCognacXo,
    primaryImage: ASSETS.bottleCognacXo,
    description:
      'An opulent teardrop decanter housing over one hundred eaux-de-vie from Grande Champagne crus, glowing deep ruby-mahogany after decades in Limousin oak.',
    tastingNotes: {
      nose: 'Black pepper, candied plum, dark cocoa nib, and saddle leather.',
      palate: 'Opulent dark fruit compote, saffron threads, and roasted chestnut.',
      finish: 'Enduring, silken rancio warmth crafted for late-evening contemplation.',
    },
    availableCities: ['Gurugram', 'New Delhi', 'Mumbai'],
  },
  {
    id: 'slr-obsidian-crown-30',
    brand: 'OBSIDIAN CROWN',
    name: '30 YO Faceted Collector Edition',
    category: 'WHISKEY',
    volume: '700ml',
    price: 295000,
    abv: '48.2%',
    origin: 'Speyside, Scotland',
    age: '30 Years',
    limited: true,
    inStock: true,
    silhouette: 'decanter',
    glassTint: '#14100D',
    liquidTint: '#8E3E12',
    foilTint: '#C9A25B',
    labelTint: '#1A120C',
    accentTint: '#C9A25B',
    imageUrl: ASSETS.premiumWhiskyCollection,
    primaryImage: ASSETS.premiumWhiskyCollection,
    description:
      'Housed inside an architectural obsidian decanter and octagonal presentation chest, this single-cask 30-year Highland release is strictly allocated.',
    tastingNotes: {
      nose: 'Candied blood orange, toasted saffron, beeswax, and aged oak.',
      palate: 'Dense toffee, espresso crema, stewed fig, and black cardamom.',
      finish: 'Exceptionally long, noble amber-smoke finale.',
    },
    availableCities: ['Gurugram', 'New Delhi'],
  },
  {
    id: 'slr-aurelia-65',
    brand: 'HOUSE OF AURELIA',
    name: '65 YO Sculpted Walnut Vault Decanter',
    category: 'WHISKEY',
    volume: '700ml',
    price: 1850000,
    abv: '44.6%',
    origin: 'Speyside, Scotland',
    age: '65 Years',
    limited: true,
    inStock: true,
    silhouette: 'decanter',
    glassTint: '#26140A',
    liquidTint: '#6E1423',
    foilTint: '#C9A25B',
    labelTint: '#1A120C',
    accentTint: '#C9A25B',
    imageUrl: ASSETS.rareDecanterSpotlight,
    primaryImage: ASSETS.rareDecanterSpotlight,
    description:
      'Our crown jewel vault allocation: a teardrop hand-blown crystal vessel suspended in carved walnut wood, containing sixty-five-year-old liquid history.',
    tastingNotes: {
      nose: 'Antique mahogany, bitter cocoa, dried black fig, and rose petal incense.',
      palate: 'Sublime spiced honey, aged sherry reduction, polished sandalwood.',
      finish: 'Infinite velvet crescendo reserved for private collectors.',
    },
    availableCities: ['Gurugram', 'New Delhi'],
  },
  {
    id: 'slr-nordic-06',
    brand: 'ATELIER 06',
    name: '06 Small Batch Quartz Vodka',
    category: 'VODKA',
    volume: '700ml',
    price: 5300,
    abv: '40.0%',
    origin: 'Cognac, France',
    inStock: true,
    silhouette: 'vodka',
    glassTint: '#DDD4C8',
    liquidTint: '#EFE4D8',
    foilTint: '#C9A25B',
    labelTint: '#1A120C',
    accentTint: '#C9A25B',
    description:
      'Winter wheat spirit distilled in copper alembic stills and softly filtered through rose quartz for velvety clarity.',
    tastingNotes: {
      nose: 'White flower, subtle pear, and crisp mineral air.',
      palate: 'Creamy texture with delicate grain sweetness.',
      finish: 'Spotless, cool, and silky.',
    },
    availableCities: ['Gurugram', 'New Delhi', 'Faridabad', 'Mumbai'],
  },
  {
    id: 'slr-ron-cartagena',
    brand: 'ISLA OBSCURA',
    name: 'Solera 23 Year Spiced Amber Rum',
    category: 'RUM',
    volume: '700ml',
    price: 9200,
    abv: '40.0%',
    origin: 'Guatemala',
    age: '23 Years Solera',
    inStock: true,
    silhouette: 'rum',
    glassTint: '#2E1A10',
    liquidTint: '#8C3512',
    foilTint: '#C9A25B',
    labelTint: '#F5EFE6',
    accentTint: '#C9A25B',
    description:
      'Crafted from virgin sugar cane honey and aged at high altitude across alternating bourbon and sherry barrels.',
    tastingNotes: {
      nose: 'Muscovado sugar, roasted hazelnut, dried mango, and sweet clove.',
      palate: 'Velvet dark toffee, espresso, nutmeg, and candied cherry.',
      finish: 'Warming, refined molasses depth.',
    },
    availableCities: ['Gurugram', 'New Delhi', 'Faridabad', 'Mumbai'],
  },
  {
    id: 'slr-chablis-blanc',
    brand: 'DOMAINE PATRIARCHE',
    name: 'Chablis Premier Cru Blanc 2021',
    category: 'WINE',
    volume: '750ml',
    price: 6800,
    abv: '13.0%',
    origin: 'Burgundy, France',
    age: '2021 Vintage',
    inStock: true,
    silhouette: 'wine',
    glassTint: '#4A4E2F',
    liquidTint: '#D5C97B',
    foilTint: '#C9A25B',
    labelTint: '#F5EFE6',
    accentTint: '#9F7B39',
    description:
      'Unoaked limestone Chardonnay offering luminous tension, crisp green apple, and clean saline minerality.',
    tastingNotes: {
      nose: 'Green apple, lemon curd, wet flint, and acacia flower.',
      palate: 'Electric freshness framed by white peach and chalk.',
      finish: 'Mouth-watering saline citrus echo.',
    },
    availableCities: ['Gurugram', 'New Delhi', 'Mumbai'],
  },
  {
    id: 'slr-velvet-amaro',
    brand: 'BOTANICA DORO',
    name: 'Saffron & Bitter Orange Aperitivo',
    category: 'LIQUEUR',
    volume: '700ml',
    price: 4100,
    abv: '28.0%',
    origin: 'Turin, Italy',
    inStock: true,
    silhouette: 'liqueur',
    glassTint: '#3A150E',
    liquidTint: '#7F192B',
    foilTint: '#C9A25B',
    labelTint: '#F5EFE6',
    accentTint: '#C9A25B',
    description:
      'Small-batch aperitivo infused with Calabrian bitter orange, Kashmiri saffron threads, gentian root, and warm spices.',
    tastingNotes: {
      nose: 'Zesty blood orange, cardamom, alpine herbs, and honey.',
      palate: 'Bittersweet citrus balanced by velvet caramel.',
      finish: 'Bright, aromatic herbal snap built for classic Negronis.',
    },
    availableCities: ['Gurugram', 'New Delhi', 'Faridabad'],
  },
];

export const STORES: StoreLocation[] = [
  {
    id: 'slr-bristol-mg',
    name: 'SLR Spirits L-1, Bristol Plaza',
    city: 'Gurugram',
    state: 'Haryana',
    address: 'Adjacent to Bristol Hotel, Near Sikanderpur Metro, MG Road',
    hours: '10:00 AM – 11:30 PM',
    phone: '+91 98100 33331',
    lat: 28.4816,
    lng: 77.0956,
    flagship: true,
    features: ['Private Tasting Vault', 'Rare Whisky Wall', 'Valet Parking'],
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=28.4816,77.0956',
  },
  {
    id: 'slr-cyber-hub',
    name: 'SLR Spirits Golf Course Road',
    city: 'Gurugram',
    state: 'Haryana',
    address: 'Sector 42, Near One Horizon Center, Golf Course Road',
    hours: '10:00 AM – 12:00 AM',
    phone: '+91 98100 33332',
    lat: 28.4595,
    lng: 77.0968,
    flagship: true,
    features: ['Walk-in Wine Cellar', 'Sommelier Desk', 'Express Curbside'],
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=28.4595,77.0968',
  },
  {
    id: 'slr-chanakyapuri',
    name: 'SLR Spirits Diplomatic Reserve',
    city: 'New Delhi',
    state: 'Delhi',
    address: 'Chanakya Mall Promenade, Chanakyapuri, New Delhi',
    hours: '10:30 AM – 10:30 PM',
    phone: '+91 98100 33335',
    lat: 28.5841,
    lng: 77.1912,
    flagship: true,
    features: ['Champagne Salon', 'Corporate Gifting', 'Concierge Lounge'],
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=28.5841,77.1912',
  },
  {
    id: 'slr-faridabad',
    name: 'SLR Spirits Sector 15 Gallery',
    city: 'Faridabad',
    state: 'Haryana',
    address: 'Crown Interiorz Link Road, Sector 15, Faridabad',
    hours: '10:00 AM – 11:00 PM',
    phone: '+91 98100 33337',
    lat: 28.3948,
    lng: 77.3198,
    features: ['Fine Wine Room', 'Event Concierge', 'Valet Available'],
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=28.3948,77.3198',
  },
  {
    id: 'slr-sonipat',
    name: 'SLR Spirits GT Karnal Highway',
    city: 'Sonipat',
    state: 'Haryana',
    address: 'Near Murthal Crossing, GT Karnal Road, Sonipat',
    hours: '10:00 AM – 11:30 PM',
    phone: '+91 98100 33338',
    lat: 29.0268,
    lng: 77.0672,
    features: ['Highway Flagship', '24x7 Security', 'Traveler Packaging'],
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=29.0268,77.0672',
  },
  {
    id: 'slr-bandra',
    name: 'SLR Spirits Bandra West Cellar',
    city: 'Mumbai',
    state: 'Maharashtra',
    address: 'Pali Hill Corner, Off Carter Road, Bandra West',
    hours: '11:00 AM – 11:00 PM',
    phone: '+91 98100 33339',
    lat: 19.0607,
    lng: 72.8286,
    flagship: true,
    features: ['Collector Vault', 'Artisanal Spirits', 'Private Delivery'],
    directionsUrl: 'https://www.google.com/maps/search/?api=1&query=19.0607,72.8286',
  },
];

export const PRIVATE_EVENTS: PrivateEvent[] = [
  {
    id: 'evt-speyside',
    date: 'Jan 18, 2027',
    title: 'Candlelit Speyside & Rare Cask Tasting',
    city: 'Gurugram',
    venue: 'SLR Bristol Plaza Vault',
    seatsLeft: 6,
    category: 'Whisky Evening',
    summary:
      'Guided five-dram vertical spanning 18-year sherry malts to the Obsidian Crown 30 YO release alongside aged cheese pairings.',
  },
  {
    id: 'evt-bordeaux',
    date: 'Feb 04, 2027',
    title: 'Left Bank Grand Cru Bordeaux Showcase',
    city: 'New Delhi',
    venue: 'Diplomatic Reserve Salon',
    seatsLeft: 9,
    category: 'Wine Dinner',
    summary:
      'Explore celebrated Château Haut-Médoc and Burgundy vintages with our head sommelier and curated five-course cellar dinner.',
  },
  {
    id: 'evt-botanical',
    date: 'Feb 22, 2027',
    title: 'Crystal Decanter Agave & XO Cognac Lab',
    city: 'Mumbai',
    venue: 'Bandra West Cellar',
    seatsLeft: 12,
    category: 'Masterclass',
    summary:
      'An intimate tasting tracing Extra Añejo highland tequilas and Grande Champagne XO eaux-de-vie poured straight from crystal.',
  },
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugifyId(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return base || `item-${Date.now()}`;
}
