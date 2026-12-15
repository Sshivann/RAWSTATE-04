export const VAULT_CODE = 'RAW04';
export const SHIPPING_THRESHOLD = 300;
export const BAG_STORAGE_KEY = 'rawstate_04_bag_v1';
export const VAULT_STORAGE_KEY = 'rawstate_04_vault_v1';
export const WISHLIST_STORAGE_KEY = 'rawstate_04_wishlist_v1';
export const NEWSLETTER_STORAGE_KEY = 'rawstate_04_newsletter_v1';
export const INTRO_SKIP_STORAGE_KEY = 'rawstate_04_intro_skipped_v1';

const CURRENCY_CONFIG = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  JPY: { symbol: '¥', rate: 152 },
};

/**
 * Format a USD base price into USD, EUR, or JPY for region switching.
 */
export function formatPrice(usdAmount, currency = 'USD') {
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.USD;
  const converted = Math.round((Number(usdAmount) || 0) * cfg.rate);
  return `${cfg.symbol}${converted.toLocaleString('en-US')}`;
}

export const CAPSULE_PRODUCTS = [
  {
    id: 'rs04-hoodie',
    sku: 'RS-04-HD',
    category: 'fleece',
    title: 'RS-04 HEAVY BOX HOODIE',
    price: 240,
    specs: '580GSM DOUBLE-JERSEY · CNC CORD LOCKS',
    description:
      'Architectural dropped-shoulder silhouette cut from enzyme-washed heavyweight fleece with matte anodized hardware.',
    image: '/images/hoodie-01.png',
    sizes: ['S', 'M', 'L', 'XL'],
    initialStock: 34,
    totalEdition: 150,
    colorway: 'OBSIDIAN WASH',
    fitSpecs: {
      silhouette: 'BOXY DROP SHOULDER',
      chestOrWaist: '132 CM / 52.0 IN (SIZE L)',
      length: '69 CM / 27.2 IN',
      hardware: 'ANODIZED TITANIUM TIPS',
    },
  },
  {
    id: 'rs04-shell',
    sku: 'RS-04-SH',
    category: 'outerwear',
    title: 'RS-04 TACTICAL SHELL JACKET',
    price: 420,
    specs: '3L RIPSTOP MEMBRANE · AQUAGUARD ZIPS',
    description:
      'Seam-sealed weatherproof outer shell engineered with articulated storm cuffs, high collar baffle, and signal pulls.',
    image: '/images/shell-02.png',
    sizes: ['S', 'M', 'L', 'XL'],
    initialStock: 18,
    totalEdition: 80,
    colorway: 'MATTE STORM',
    fitSpecs: {
      silhouette: 'ARTICULATED TECH LAYER',
      chestOrWaist: '128 CM / 50.4 IN (SIZE L)',
      length: '74 CM / 29.1 IN',
      hardware: 'YKK AQUAGUARD + VERMILION TABS',
    },
  },
  {
    id: 'rs04-tee',
    sku: 'RS-04-TE',
    category: 'fleece',
    title: 'RS-04 CHROME DISTRESSED TEE',
    price: 115,
    specs: '320GSM FADED JERSEY · PUFF SCHEMATIC',
    description:
      'Box-fit raw-hem jersey treated in mineral wash with high-density metallic schematic back print and ribbed collar.',
    image: '/images/tee-03.png',
    sizes: ['S', 'M', 'L', 'XL'],
    initialStock: 52,
    totalEdition: 200,
    colorway: 'CHARCOAL FADED',
    fitSpecs: {
      silhouette: 'CROPPED BOXY FIT',
      chestOrWaist: '126 CM / 49.6 IN (SIZE L)',
      length: '71 CM / 28.0 IN',
      hardware: 'HIGH-DENSITY CHROME RELIEF',
    },
  },
  {
    id: 'rs04-cargo',
    sku: 'RS-04-CG',
    category: 'outerwear',
    title: 'RS-04 KINETIC CARGO PANT',
    price: 310,
    specs: 'BALLISTIC NYLON · FIDLOCK V-BUCKLE',
    description:
      'Articulated knee-pleat trousers crafted from abrasion-resistant weave with magnetic waist cinch and zippered gussets.',
    image: '/images/cargo-04.png',
    sizes: ['S', 'M', 'L', 'XL'],
    initialStock: 27,
    totalEdition: 120,
    colorway: 'CARBON BLACK',
    fitSpecs: {
      silhouette: 'WIDE ARTICULATED DRAPE',
      chestOrWaist: '86 CM WAIST / 33.8 IN (SIZE L)',
      length: '108 CM OUTSEAM',
      hardware: 'MAGNETIC FIDLOCK V-BUCKLE',
    },
  },
];

export const MATERIAL_PRESETS = {
  obsidian: {
    id: 'obsidian',
    label: 'OBSIDIAN MATTE',
    code: 'MAT // 01',
    coreColor: '#16161b',
    ringColor: '#777a86',
    shieldColor: '#232630',
    metalness: 0.45,
    roughness: 0.52,
    clearcoat: 0.25,
    iridescence: 0.15,
    accentHex: '#ff5a36',
  },
  chrome: {
    id: 'chrome',
    label: 'RAW CHROME',
    code: 'MAT // 02',
    coreColor: '#d8dae0',
    ringColor: '#f4f2ee',
    shieldColor: '#a6b1c2',
    metalness: 0.96,
    roughness: 0.09,
    clearcoat: 0.9,
    iridescence: 0.12,
    accentHex: '#f4f2ee',
  },
  vermilion: {
    id: 'vermilion',
    label: 'SIGNAL VERMILION',
    code: 'MAT // 03',
    coreColor: '#ff5a36',
    ringColor: '#1f1f26',
    shieldColor: '#ff7d5e',
    metalness: 0.72,
    roughness: 0.24,
    clearcoat: 0.85,
    iridescence: 0.2,
    accentHex: '#ff5a36',
  },
  holo: {
    id: 'holo',
    label: 'HOLOGRAPHIC VOID',
    code: 'MAT // 04',
    coreColor: '#1e2230',
    ringColor: '#9fb4d8',
    shieldColor: '#6ee7ff',
    metalness: 0.85,
    roughness: 0.14,
    clearcoat: 1.0,
    iridescence: 1.0,
    accentHex: '#7de2ff',
  },
};

export const HOTSPOTS = [
  {
    id: 'core',
    index: '01',
    label: '01 CORE',
    partKey: 'corePlate',
    specTitle: 'CNC CARAPACE CORE',
    specDetail: 'Forged 6061-T6 tactical buckle chassis with hazard stencil reliefs and matte anodizing.',
  },
  {
    id: 'ring',
    index: '02',
    label: '02 RING',
    partKey: 'gimbalRing',
    specTitle: 'GRADE-5 TITANIUM COLLAR',
    specDetail: 'Stepped CNC gimbal collar anchored by 8 instanced Torx fasteners for zero-play torque.',
  },
  {
    id: 'seal',
    index: '03',
    label: '03 SEAL',
    partKey: 'shieldArc',
    specTitle: 'BALLISTIC VISOR ARC',
    specDetail: 'Hydrophobic smoked polycarbonate blade engineered for 3-layer storm shell integration.',
  },
];

export const STOCKISTS = [
  {
    city: 'TOKYO // SHIBUYA',
    address: '1-23-8 JINNAN, SHIBUYA-KU',
    hours: '11:00 – 20:00 JST',
    status: 'LIVE ALLOCATION',
    coords: '35.6620° N · 139.6987° E',
  },
  {
    city: 'LONDON // SOHO',
    address: '14 BREWER ST, W1F 0SH',
    hours: '11:00 – 19:00 GMT',
    status: 'DROP 04 IN-STORE',
    coords: '51.5122° N · 0.1345° W',
  },
  {
    city: 'NEW YORK // MERCER',
    address: '96 MERCER ST, SOHO NY 10012',
    hours: '11:00 – 19:00 EST',
    status: 'LIMITED RUNS',
    coords: '40.7235° N · 73.9994° W',
  },
  {
    city: 'SEOUL // SEONGSU',
    address: '42 YEONMUJANG-GIL, SEONGDONG',
    hours: '12:00 – 20:30 KST',
    status: 'POP-UP ARCHIVE',
    coords: '37.5446° N · 127.0560° E',
  },
];

export const LOOKBOOK_FRAMES = [
  {
    id: 'lb-01',
    code: 'LOOKBOOK // 01',
    caption: 'RS-04 SHELL & CARGO — CONCRETE COURTYARD TEST',
    image: '/images/lookbook-01.png',
    alt: 'Editorial brutalist concrete lookbook showcasing RAWSTATE 04 shell jacket and cargo trousers',
  },
  {
    id: 'lb-02',
    code: 'LOOKBOOK // 02',
    caption: '580GSM FLEECE & CNC HARDWARE DETAIL STUDY',
    image: '/images/lookbook-02.png',
    alt: 'Dark studio macro editorial shot of RAWSTATE 04 heavyweight garment weave and metal hardware',
  },
];

export const DISPATCH_MESSAGES = [
  'FREE EXPRESS DISPATCH OVER $300 // CAPSULE DROP 04 LIVE',
  'ENTER VAULT CODE "RAW04" TO STAMP PRIORITY DISPATCH',
  'ISSUE 04 HARDWARE: GRADE-5 TITANIUM & 580GSM OBSIDIAN FLEECE',
];

export const EDITORIAL_SPLITS = [
  {
    id: 'split-outerwear',
    tag: 'SYSTEM // 01',
    title: '3-LAYER STORM ARCHITECTURE',
    cta: 'FILTER OUTERWEAR',
    filterKey: 'outerwear',
    image: '/images/lookbook-01.png',
    alt: 'Model wearing RAWSTATE 3-layer storm shell jacket and articulated cargo trousers in concrete courtyard',
  },
  {
    id: 'split-fleece',
    tag: 'SYSTEM // 02',
    title: '580GSM FLEECE & CNC HARDWARE',
    cta: 'FILTER JERSEY + FLEECE',
    filterKey: 'fleece',
    image: '/images/lookbook-02.png',
    alt: 'Macro study of heavyweight charcoal fleece paired with brushed titanium hardware ring and buckle',
  },
];

export const MANIFESTO_SLIDES = [
  {
    id: 'slide-01',
    code: 'ARCHIVE // 01 OF 03',
    title: 'MONOLITH COURTYARD FIELD TEST',
    caption: 'Abrasion-resistant 3L storm membrane paired with wide-leg ballistic cargo geometry.',
    image: '/images/lookbook-01.png',
    alt: 'Nocturnal brutalist concrete courtyard lookbook frame',
  },
  {
    id: 'slide-02',
    code: 'ARCHIVE // 02 OF 03',
    title: 'CNC HARDWARE & HEAVY WEAVE STUDY',
    caption: 'Grade-5 brushed titanium collars bolted with Torx pins directly onto 580GSM cotton.',
    image: '/images/lookbook-02.png',
    alt: 'Close-up hardware and cotton fleece fabrication frame',
  },
  {
    id: 'slide-03',
    code: 'ARCHIVE // 03 OF 03',
    title: 'TYPE-04 CYBER-CREST CHASSIS',
    caption: 'Real-time studio AgX optics modeling every custom fastener and optical visor seal.',
    image: '/images/hero-poster.png',
    alt: 'RAWSTATE Type-04 cyber-sigil hardware sculpture render',
  },
];

export const FIT_PROFILES = [
  {
    profile: 'BOXY DROP (HOODIE & TEE)',
    measurements: {
      S: { cm: 'Chest 120 · Length 65', in: 'Chest 47.2 · Length 25.6' },
      M: { cm: 'Chest 126 · Length 67', in: 'Chest 49.6 · Length 26.4' },
      L: { cm: 'Chest 132 · Length 69', in: 'Chest 52.0 · Length 27.2' },
      XL: { cm: 'Chest 138 · Length 72', in: 'Chest 54.3 · Length 28.3' },
    },
  },
  {
    profile: 'SHELL LAYER (OUTERWEAR)',
    measurements: {
      S: { cm: 'Chest 116 · Length 70', in: 'Chest 45.7 · Length 27.6' },
      M: { cm: 'Chest 122 · Length 72', in: 'Chest 48.0 · Length 28.3' },
      L: { cm: 'Chest 128 · Length 74', in: 'Chest 50.4 · Length 29.1' },
      XL: { cm: 'Chest 134 · Length 76', in: 'Chest 52.8 · Length 29.9' },
    },
  },
  {
    profile: 'WIDE ARTICULATED (CARGO)',
    measurements: {
      S: { cm: 'Waist 78 · Outseam 104', in: 'Waist 30.7 · Outseam 40.9' },
      M: { cm: 'Waist 82 · Outseam 106', in: 'Waist 32.3 · Outseam 41.7' },
      L: { cm: 'Waist 86 · Outseam 108', in: 'Waist 33.8 · Outseam 42.5' },
      XL: { cm: 'Waist 92 · Outseam 110', in: 'Waist 36.2 · Outseam 43.3' },
    },
  },
];

const SERIAL_PATTERN = /^RS04-(\d{3,4})$/i;

/**
 * Validate a RAWSTATE Issue 04 garment serial tag (e.g. RS04-042).
 */
export function verifySerialCode(rawCode) {
  if (typeof rawCode !== 'string') return null;
  const trimmed = rawCode.trim().toUpperCase();
  const match = trimmed.match(SERIAL_PATTERN);
  if (!match) return null;

  const num = parseInt(match[1], 10);
  if (!Number.isFinite(num) || num <= 0) return null;
  const product = CAPSULE_PRODUCTS[num % CAPSULE_PRODUCTS.length];

  return {
    serial: trimmed,
    status: 'AUTHENTICATED',
    garment: product.title,
    batch: `BATCH // 04-${String((num % 9) + 1).padStart(2, '0')}`,
    nfc: 'ENCRYPTED HARDWARE TAG VERIFIED',
  };
}
