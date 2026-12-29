import panelSizes from './panel-sizes.json';

// Facts collected in December 2026. Sources are listed in data_first/README.md.
export const CHECKED = '29 Dec 2026';

// Full price in rupees for business roofs, from Kondaas, an installer in south India (May 2026).
export const BUSINESS_PRICES = [
  { kw: 25, low: 1200000, high: 1500000 },
  { kw: 50, low: 2200000, high: 2800000 },
  { kw: 100, low: 4000000, high: 5000000 },
  { kw: 200, low: 7500000, high: 9000000 },
  { kw: 500, low: 18000000, high: 22000000 },
  { kw: 1000, low: 35000000, high: 45000000 },
];

// Price of a 1 MW plant without land, from Raycal Power, Gujarat (Dec 2026): [low, high]
export const FIELD_PRICE_MW = [35000000, 45000000];

// Specs come from one datasheet per brand. watt is the power of one panel of that model.
const PANEL_MODELS = [
  {
    id: 'adani',
    name: 'Adani',
    watt: 575,
    model: 'Shine TOPCon, 575 W',
    tech: 'TOPCon',
    eff: 22.3,
    heat: 0.32,
    product: null,
    power: null,
  },
  {
    id: 'rayzon',
    name: 'Rayzon',
    watt: 590,
    model: 'TOPCon, 590 W',
    tech: 'TOPCon',
    eff: 22.86,
    heat: 0.291,
    product: 15,
    power: 30,
  },
  {
    id: 'goldi',
    name: 'Goldi',
    watt: 620,
    model: 'GS12R TOPCon, 620 W',
    tech: 'TOPCon',
    eff: 22.95,
    heat: 0.28,
    product: 12,
    power: 30,
  },
  {
    id: 'waaree',
    name: 'Waaree',
    watt: 585,
    model: 'Elite TOPCon, 585 W',
    tech: 'TOPCon',
    eff: 22.65,
    heat: null,
    product: 12,
    power: 30,
  },
  {
    id: 'tata',
    name: 'Tata Power',
    watt: 600,
    model: 'TP600 mono PERC, 600 W',
    tech: 'Mono PERC',
    eff: 21.54,
    heat: 0.37,
    product: null,
    power: null,
  },
  {
    id: 'premier',
    name: 'Premier',
    watt: 590,
    model: 'TOPCon, 590 W',
    tech: 'TOPCon',
    eff: 22.84,
    heat: 0.3,
    product: 12,
    power: 30,
  },
];

// Add the sizes and price of each brand. The price is for the panel model named above.
export const PANELS = PANEL_MODELS.map((panel) => {
  const sizes = panelSizes[panel.id];
  const { perWatt, prices } = sizes.find((size) => size.watt === panel.watt);
  return {
    ...panel,
    sizes,
    perWatt,
    price: `₹${perWatt.toFixed(1)}`,
    priceNote:
      prices === 1 ? 'With tax, one public price' : `With tax, from ${prices} public prices`,
  };
}).sort((a, b) => a.perWatt - b.perWatt);

export const INVERTERS = [
  ['Growatt', '3 kW', 18939],
  ['GoodWe', '3 kW', 18999],
  ['Waaree', '3 kW', 20999],
  ['Sungrow', '3 kW', 41999],
  ['Growatt', '5 kW', 28529],
  ['Polycab', '5 kW', 28875],
  ['Luminous', '5 kW', 41899],
  ['Sungrow', '5 kW', 49349],
];

export const STATE_SUBSIDY = {
  Gujarat: {
    short: 'Extra help for small systems',
    text: 'For systems up to 2.18 kW, the household pays only 10% of the government’s benchmark cost (5% for SC/ST homes). The state pays the rest. Above 2.18 kW there is no extra state money.',
    status: 'Official order, 22 Oct 2026',
  },
  Maharashtra: {
    short: 'For low-income homes',
    text: '₹17,500 for BPL homes, ₹15,000 for SC/ST homes and ₹10,000 for general homes. It is only for BPL homes and for weaker homes that use under 100 units a month.',
    status: 'Official order, Oct 2025. A newer order exists and is not checked yet',
  },
  Rajasthan: {
    short: 'Not confirmed',
    text: 'News sites say ₹17,000 for homes in the free-units scheme. We could not open the government page, so do not count on it yet.',
    status: 'Not confirmed',
  },
  'Uttar Pradesh': {
    short: '₹15,000 per kW, up to ₹30,000',
    text: 'Paid to homes after the central subsidy is paid.',
    status: 'Official FAQ, no date shown',
  },
  Delhi: {
    short: '₹26,000 per kW, up to ₹78,000',
    text: 'Paid to homes for the first 3 kW. It can be lower if your price minus the central subsidy is smaller.',
    status: 'Official page, read 27 Dec 2026',
  },
};

export const NEWS = [
  {
    date: '4 Jan 2027',
    place: 'India',
    title: 'PM Surya Ghar portal reopens at 4 PM',
    text: 'New applications are paused until then. The scheme closes on 31 March 2027, so keep your documents ready.',
    source: 'pmsuryaghar.gov.in',
    url: 'https://pmsuryaghar.gov.in',
  },
  {
    date: '30 Oct 2026',
    place: 'Gujarat',
    title: 'Gujarat replaces its rooftop net-metering rules',
    text: 'Homes can still use their extra units within the same bill. What is left after that is bought at ₹2.25 a unit, so a very large system earns less.',
    source: 'Gujarat Electricity Regulatory Commission',
    url: 'https://gercin.org/regulations/re_regulations',
  },
  {
    date: '22 Oct 2026',
    place: 'Gujarat',
    title: 'Gujarat adds extra help for systems up to 2.18 kW',
    text: 'Homes pay 10% of the benchmark cost, or 5% for SC/ST homes. The state covers the rest after the central subsidy.',
    source: 'Gujarat government order',
  },
  {
    date: '16 Sep 2026',
    place: 'India',
    title: 'New list of approved solar panels',
    text: 'The government updated its approved panel list (ALMM List-I). Check that your panel model is on it before you pay.',
    source: 'Ministry of New and Renewable Energy',
    url: 'https://mnre.gov.in',
  },
  {
    date: '21 Aug 2026',
    place: 'India',
    title: 'List of approved solar cells updated',
    text: 'This is List-II, for the cells inside the panels.',
    source: 'Ministry of New and Renewable Energy',
    url: 'https://mnre.gov.in',
  },
  {
    date: '25 Mar 2026',
    place: 'Maharashtra',
    title: 'New electricity rates for MSEDCL customers',
    text: 'Your saving from solar depends on the rate you pay. Look at your latest bill for the exact amount.',
    source: 'Maharashtra Electricity Regulatory Commission',
  },
];
