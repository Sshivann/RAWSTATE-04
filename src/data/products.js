export const VAULT_CODE = 'RAW04';
export const SHIPPING_THRESHOLD = 300;
export const BAG_STORAGE_KEY = 'rawstate_04_bag_v1';
export const VAULT_STORAGE_KEY = 'rawstate_04_vault_v1';

export const CAPSULE_PRODUCTS = [
  {
    id: 'rs04-hoodie',
    sku: 'RS-04-HD',
    title: 'RS-04 HEAVY BOX HOODIE',
    price: 240,
    specs: '580GSM DOUBLE-JERSEY · CNC CORD LOCKS',
    description:
      'Architectural dropped-shoulder silhouette cut from enzyme-washed heavyweight fleece with matte anodized hardware.',
    image: '/images/hoodie-01.png',
    sizes: ['S', 'M', 'L', 'XL'],
    colorway: 'OBSIDIAN WASH',
  },
  {
    id: 'rs04-shell',
    sku: 'RS-04-SH',
    title: 'RS-04 TACTICAL SHELL JACKET',
    price: 420,
    specs: '3L RIPSTOP MEMBRANE · AQUAGUARD ZIPS',
    description:
      'Seam-sealed weatherproof outer shell engineered with articulated storm cuffs, high collar baffle, and signal pulls.',
    image: '/images/shell-02.png',
    sizes: ['S', 'M', 'L', 'XL'],
    colorway: 'MATTE STORM',
  },
  {
    id: 'rs04-tee',
    sku: 'RS-04-TE',
    title: 'RS-04 CHROME DISTRESSED TEE',
    price: 115,
    specs: '320GSM FADED JERSEY · PUFF SCHEMATIC',
    description:
      'Box-fit raw-hem jersey treated in mineral wash with high-density metallic schematic back print and ribbed collar.',
    image: '/images/tee-03.png',
    sizes: ['S', 'M', 'L', 'XL'],
    colorway: 'CHARCOAL FADED',
  },
  {
    id: 'rs04-cargo',
    sku: 'RS-04-CG',
    title: 'RS-04 KINETIC CARGO PANT',
    price: 310,
    specs: 'BALLISTIC NYLON · FIDLOCK V-BUCKLE',
    description:
      'Articulated knee-pleat trousers crafted from abrasion-resistant weave with magnetic waist cinch and zippered gussets.',
    image: '/images/cargo-04.png',
    sizes: ['S', 'M', 'L', 'XL'],
    colorway: 'CARBON BLACK',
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
    specTitle: 'BALLISTIC CORE CHASSIS',
    specDetail: 'Forged 6061-T6 core slab with Type-04 datum reliefs and micro-bead obsidian anodizing.',
  },
  {
    id: 'ring',
    index: '02',
    label: '02 RING',
    partKey: 'gimbalRing',
    specTitle: 'CNC TITANIUM GIMBAL',
    specDetail: 'Dual-bevel Grade 5 collar anchored by 8 instanced Torx fasteners for zero-play torque.',
  },
  {
    id: 'seal',
    index: '03',
    label: '03 SEAL',
    partKey: 'shieldArc',
    specTitle: 'THERMAL PRISM SEAL',
    specDetail: 'Hydrophobic optical polycarbonate shield engineered for 3-layer storm membrane integration.',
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
