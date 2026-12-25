export type ProductCategory = 'all' | 'headphones' | 'earbuds' | 'speakers';
export type Model3DId = 'headphones' | 'earbuds' | 'speaker';
export type CameraPreset = 'hero' | 'front' | 'side' | 'top';

export interface FinishOption {
  id: string;
  name: string;
  hex: string;
  metalHex: string;
  accentHex: string;
  cushionHex: string;
  grilleHex: string;
  metalness: number;
  roughness: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'all'>;
  price: number;
  image: string;
  model3D?: Model3DId;
  availability: string;
  defaultFinishId: string;
  description: string;
  highlights: string[];
  specs: ProductSpec[];
}

export interface CartItem {
  key: string;
  productId: string;
  finishId: string;
  quantity: number;
}

export const FINISH_OPTIONS: FinishOption[] = [
  {
    id: 'graphite',
    name: 'Graphite Gray',
    hex: '#2E3138',
    metalHex: '#6F7580',
    accentHex: '#A66334',
    cushionHex: '#23262B',
    grilleHex: '#434851',
    metalness: 0.42,
    roughness: 0.44,
  },
  {
    id: 'titanium',
    name: 'Titanium Gray',
    hex: '#767D88',
    metalHex: '#A8AFB9',
    accentHex: '#A96B3D',
    cushionHex: '#33373E',
    grilleHex: '#5A606A',
    metalness: 0.72,
    roughness: 0.30,
  },
  {
    id: 'silver',
    name: 'Brushed Silver',
    hex: '#C6CBD2',
    metalHex: '#D8DCE2',
    accentHex: '#9E6236',
    cushionHex: '#3A3E46',
    grilleHex: '#676E78',
    metalness: 0.85,
    roughness: 0.24,
  },
  {
    id: 'stone',
    name: 'Architectural Stone',
    hex: '#A7A49E',
    metalHex: '#8E8B85',
    accentHex: '#95613B',
    cushionHex: '#454340',
    grilleHex: '#6B6964',
    metalness: 0.22,
    roughness: 0.56,
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'kf-h1',
    name: 'Aura3D H1',
    subtitle: 'Active Noise-Canceling Over-Ear Headphones',
    category: 'headphones',
    price: 24990,
    image: '/src/assets/images/product_headphones_graphite_1798198288795.jpg',
    model3D: 'headphones',
    availability: 'In stock · Ships in 24 hrs',
    defaultFinishId: 'graphite',
    description:
      'CNC-machined anodized aluminum yokes frame 40 mm custom dynamic drivers with copper acoustic rings and slow-rebound memory foam cushions.',
    highlights: [
      '40 mm beryllium-coated dynamic drivers',
      'Hybrid adaptive ANC up to 44 dB reduction',
      'Up to 42 hours playback with quick USB-C charge',
      'Multipoint Bluetooth 5.4 with aptX Lossless',
    ],
    specs: [
      { label: 'Driver Size', value: '40 mm Dynamic' },
      { label: 'Frequency Response', value: '10 Hz – 40 kHz' },
      { label: 'Noise Cancellation', value: 'Hybrid ANC (44 dB)' },
      { label: 'Battery Life', value: '42 hrs (ANC on)' },
      { label: 'Weight', value: '278 g' },
      { label: 'Connectivity', value: 'Bluetooth 5.4 / USB-C / 3.5 mm' },
    ],
  },
  {
    id: 'kf-e2',
    name: 'Aura3D E2',
    subtitle: 'True Wireless Earbuds with Aluminum Case',
    category: 'earbuds',
    price: 14490,
    image: '/src/assets/images/product_earbuds_titanium_1798198286699.jpg',
    model3D: 'earbuds',
    availability: 'In stock · Ships in 24 hrs',
    defaultFinishId: 'titanium',
    description:
      'Balanced dual-driver earbuds housed inside a bead-blasted aluminum charging case with a damped steel hinge and precision pogo dock.',
    highlights: [
      '10.2 mm woofer + balanced armature tweeter',
      'Three-mic beamforming array for clear calls',
      '32 hours total playback with charging case',
      'IP54 dust and sweat resistance',
    ],
    specs: [
      { label: 'Driver Architecture', value: 'Dual Hybrid (10.2 mm + BA)' },
      { label: 'Frequency Response', value: '15 Hz – 35 kHz' },
      { label: 'Noise Cancellation', value: 'Adaptive ANC (38 dB)' },
      { label: 'Battery Life', value: '8 hrs / 32 hrs with case' },
      { label: 'Weight', value: '5.1 g per earbud' },
      { label: 'Protection', value: 'IP54' },
    ],
  },
  {
    id: 'kf-s3',
    name: 'Aura3D S3',
    subtitle: 'Wireless Reference Bookshelf Speaker',
    category: 'speakers',
    price: 32990,
    image: '/src/assets/images/product_speaker_silver_1798198290228.jpg',
    model3D: 'speaker',
    availability: 'In stock · Ships in 48 hrs',
    defaultFinishId: 'silver',
    description:
      'Architectural aluminum enclosure wrapped in woven acoustic fabric with a top-mounted knurled volume dial and dual-driver active amplification.',
    highlights: [
      '120 W Class-D bi-amplified acoustic output',
      '5.25" copper-cone woofer + 1" titanium tweeter',
      'Wi-Fi lossless streaming, AirPlay 2 & Bluetooth 5.4',
      'Stereo pairing for wide studio soundstage',
    ],
    specs: [
      { label: 'Amplification', value: '120 W Class-D Bi-Amp' },
      { label: 'Frequency Response', value: '42 Hz – 28 kHz' },
      { label: 'Woofer / Tweeter', value: '5.25 in / 1 in Dome' },
      { label: 'Enclosure', value: 'Anodized Aluminum + Fabric' },
      { label: 'Weight', value: '4.1 kg' },
      { label: 'Inputs', value: 'Wi-Fi / BT 5.4 / Optical / AUX' },
    ],
  },
  {
    id: 'kf-h4',
    name: 'Aura3D H4 Open',
    subtitle: 'Open-Back Reference Studio Headphones',
    category: 'headphones',
    price: 38990,
    image: '/src/assets/images/product_openback_aluminum_1798198290000.jpg',
    availability: 'Limited run · 6 units left',
    defaultFinishId: 'silver',
    description:
      'Precision-milled hexagonal acoustic grilles eliminate internal reflections for an airy, neutral mastering soundstage with braided detachable cables.',
    highlights: [
      '50 mm ultra-thin diaphragm planar-hybrid driver',
      'Hexagonal CNC open-back aluminum grille',
      'Stitched leather suspended tension headband',
      'Dual balanced 4.4 mm and 6.35 mm braided cables',
    ],
    specs: [
      { label: 'Driver Size', value: '50 mm Open-Back' },
      { label: 'Frequency Response', value: '8 Hz – 48 kHz' },
      { label: 'Impedance', value: '150 Ohm' },
      { label: 'Sensitivity', value: '101 dB/mW' },
      { label: 'Weight', value: '342 g' },
      { label: 'Cable', value: 'Dual-entry 1.8 m Braided' },
    ],
  },
  {
    id: 'kf-m1',
    name: 'Aura3D M1',
    subtitle: 'Portable 360° Cylindrical Speaker',
    category: 'speakers',
    price: 11990,
    image: '/src/assets/images/product_minispeaker_slate_1798198289545.jpg',
    availability: 'In stock · Ships in 24 hrs',
    defaultFinishId: 'graphite',
    description:
      'A pocketable anodized aluminum cylinder with micro-perforated 360-degree dispersion, woven carry strap, and 18-hour endurance for travel.',
    highlights: [
      '360-degree omnidirectional acoustic diffuser',
      'IP67 weather-sealed aluminum shell',
      '18 hours playback with USB-C fast charging',
      'Built-in speakerphone with noise suppression',
    ],
    specs: [
      { label: 'Amplification', value: '28 W Full-Range' },
      { label: 'Frequency Response', value: '62 Hz – 20 kHz' },
      { label: 'Battery Life', value: '18 hrs' },
      { label: 'Protection', value: 'IP67 Waterproof' },
      { label: 'Weight', value: '540 g' },
      { label: 'Connectivity', value: 'Bluetooth 5.3 / USB-C' },
    ],
  },
  {
    id: 'kf-b2',
    name: 'Aura3D B2 Bar',
    subtitle: 'Architectural Desktop Monitor Soundbar',
    category: 'speakers',
    price: 27490,
    image: '/src/assets/images/product_soundbar_gray_1798198289027.jpg',
    availability: 'In stock · Ships in 48 hrs',
    defaultFinishId: 'titanium',
    description:
      'Low-profile gunmetal aluminum desktop bar engineered for near-field clarity, complete with a solid machined brass rotary attenuator.',
    highlights: [
      'Four-driver stereo array with dual passive radiators',
      'Single-cable USB-C DAC (24-bit / 96 kHz)',
      'Knurled solid brass end-cap volume control',
      'Optical and HDMI ARC ready for minimalist desks',
    ],
    specs: [
      { label: 'Amplification', value: '80 W Quad-Driver' },
      { label: 'Frequency Response', value: '50 Hz – 26 kHz' },
      { label: 'DAC Resolution', value: '24-bit / 96 kHz' },
      { label: 'Dimensions', value: '540 × 68 × 72 mm' },
      { label: 'Weight', value: '1.85 kg' },
      { label: 'Inputs', value: 'USB-C / HDMI ARC / Optical' },
    ],
  },
];

export const ENGINEERING_COMPARISON = [
  {
    model: 'Aura3D H1',
    type: 'Over-Ear Wireless',
    driver: '40 mm Dynamic',
    anc: '44 dB Hybrid',
    battery: '42 hrs',
    weight: '278 g',
  },
  {
    model: 'Aura3D E2',
    type: 'True Wireless',
    driver: '10.2 mm + BA',
    anc: '38 dB Adaptive',
    battery: '32 hrs (case)',
    weight: '5.1 g × 2',
  },
  {
    model: 'Aura3D S3',
    type: 'Bookshelf Speaker',
    driver: '5.25 in + 1 in',
    anc: 'Room EQ DSP',
    battery: 'Mains AC',
    weight: '4.1 kg',
  },
  {
    model: 'Aura3D H4 Open',
    type: 'Open-Back Studio',
    driver: '50 mm Reference',
    anc: 'Open Acoustic',
    battery: 'Passive Wired',
    weight: '342 g',
  },
];

export const formatINR = (amount: number): string =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

export const getFinishById = (id: string): FinishOption =>
  FINISH_OPTIONS.find((f) => f.id === id) ?? FINISH_OPTIONS[0];

export const getProductById = (id: string): Product | undefined =>
  PRODUCTS.find((p) => p.id === id);

export const getProductByModel3D = (model: Model3DId): Product =>
  PRODUCTS.find((p) => p.model3D === model) ?? PRODUCTS[0];
