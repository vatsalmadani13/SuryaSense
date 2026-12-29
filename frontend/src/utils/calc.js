// All the maths of the website is in this file.
import districts from '../data/districts.json';
import modelUnits from '../data/model-units.json';
import systemPrices from '../data/system-prices.json';
import { BUSINESS_PRICES, FIELD_PRICE_MW, PANELS } from '../data/content';

export const STATES = Object.keys(systemPrices.states);
export const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const DAYS = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const SUMMER = [3, 4, 5, 6, 7, 8]; // April to September, when the AC runs

export const GUJARAT_BUYBACK = 2.25; // rupees for each left-over unit

const sum = (list) => list.reduce((a, b) => a + b, 0);

// ---------- Showing numbers ----------
export const rupees = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
export const number = (n, digits = 0) =>
  n.toLocaleString('en-IN', { minimumFractionDigits: digits, maximumFractionDigits: digits });

// Large amounts in lakh and crore: 4500000 becomes ₹45 lakh
export function lakhs(n) {
  const [value, word] = n >= 9950000 ? [n / 10000000, 'crore'] : [n / 100000, 'lakh'];
  const text = value.toLocaleString('en-IN', { maximumFractionDigits: value < 10 ? 2 : 1 });
  return `₹${text} ${word}`;
}

// ---------- Places ----------
export const districtsOf = (state) => Object.keys(districts[state]);
export const getPlace = (state, district) =>
  districts[state][district] || Object.values(districts[state])[0];

const FIRST_DISTRICT = {
  Gujarat: 'Ahmedabad',
  Maharashtra: 'Pune',
  Rajasthan: 'Jaipur',
  'Uttar Pradesh': 'Lucknow',
  Delhi: 'New Delhi',
};
export const moveTo = (state) => ({ state, district: FIRST_DISTRICT[state] });

// Cleaner spellings for a few names in the source data
const NICE_NAMES = {
  MORBI: 'Morbi',
  'Gandhi Nagar': 'Gandhinagar',
  'Surendra Nagar': 'Surendranagar',
  Mahesana: 'Mehsana',
  'Raigarh(MH)': 'Raigad',
  Jhujhunu: 'Jhunjhunu',
  'Ahmed Nagar': 'Ahmednagar',
  'Jyotiba Phule Nagar': 'Amroha',
  'Sant Ravidas Nagar': 'Bhadohi',
};
export const niceName = (district) => NICE_NAMES[district] || district;

// ---------- Price and subsidy ----------
// The middle price of many public price lists, for 1, 2, 3, 5 and 10 kW in each state.
// A size in between lies on a straight line. Example: 2.7 kW is between 2 kW and 3 kW.
export function systemPrice(state, kw) {
  const { sizes, low, high, states } = systemPrices;
  const prices = states[state];
  const next = sizes.findIndex((size) => size >= kw);
  const i = next === -1 ? sizes.length - 1 : Math.max(1, next); // above 10 kW, continue the last line
  const part = (kw - sizes[i - 1]) / (sizes[i] - sizes[i - 1]);
  const typical = prices[i - 1] + part * (prices[i] - prices[i - 1]);
  const round = (n) => Math.round(n / 1000) * 1000;
  return { low: round(typical * low), typical: round(typical), high: round(typical * high) };
}

// Rs 30,000 for each of the first 2 kW, and Rs 18,000 for the third
// Part sizes count too. The official example: 2.5 kW gets 60,000 + 0.5 x 18,000 = Rs 69,000.
export const centralSubsidy = (kw) =>
  Math.round(Math.min(kw, 2) * 30000 + Math.min(Math.max(kw - 2, 0), 1) * 18000);

export function stateSubsidy(state, kw, price) {
  if (state === 'Delhi') {
    return Math.max(0, Math.min(Math.round(Math.min(kw, 3) * 26000), price - centralSubsidy(kw)));
  }
  if (state === 'Uttar Pradesh') return Math.round(Math.min(kw, 2) * 15000);
  return 0; // the other states are explained on the Subsidy page
}

// ---------- Units ----------
// What 1 kW makes on a usual day of each month. Our trained model worked it out
// from five years of weather in each district (ml/7_for_website.py saves the file).
export const unitsADay = (state, district) =>
  modelUnits[state][district] || Object.values(modelUnits[state])[0];

export const unitsMade = (state, district, kw) =>
  unitsADay(state, district).map((units, month) => units * DAYS[month] * kw);

// A 1.5 ton AC uses about 1 unit an hour. Other sizes use more or less in the same ratio.
export const AC_TONS = [0.8, 1, 1.5, 2];
export const acUnitsAnHour = (tons) => tons / 1.5;

// acs holds how many ACs of each size, for example { 1: 1, 1.5: 2 }
export const acCount = (acs) => sum(AC_TONS.map((tons) => acs[tons] ?? 0));
const allAcsAnHour = (acs) => sum(AC_TONS.map((tons) => (acs[tons] ?? 0) * acUnitsAnHour(tons)));

export const unitsUsed = ({ units, acs, acHours }) => {
  const acUnits = allAcsAnHour(acs) * acHours * 30; // in one hot month
  return MONTHS.map((_, month) => units + (SUMMER.includes(month) ? acUnits : 0));
};

// ---------- Size ----------
export const MIN_KW = 1;
export const MAX_KW = 15;

// What you pay in the end, after both subsidies
export function priceAfterSubsidy(state, kw) {
  const price = systemPrice(state, kw).typical;
  return price - centralSubsidy(kw) - stateSubsidy(state, kw, price);
}

// The size that covers the yearly use: use divided by what 1 kW makes in a year
export function bestSize(home) {
  const kw = sum(unitsUsed(home)) / sum(unitsMade(home.state, home.district, 1));
  return Math.min(MAX_KW, Math.max(MIN_KW, Math.ceil(kw - 0.08)));
}

// The biggest size that fits the budget. It can be more than the home needs today.
// Returns null when even the smallest system costs more.
export function sizeForBudget(state, budget) {
  for (let tenths = MAX_KW * 10; tenths >= MIN_KW * 10; tenths--) {
    if (priceAfterSubsidy(state, tenths / 10) <= budget) return tenths / 10;
  }
  return null;
}

// ---------- The full answer ----------
// kw is the size to work out. Without it, we use the best size for the home.
export function estimate(home, kw = bestSize(home)) {
  const { state, district, rate } = home;

  // 1. Units the home uses
  const uses = unitsUsed(home);
  const yearlyUse = sum(uses);

  // 2. Units this size will make
  const makes = unitsMade(state, district, kw);
  const yearlyMake = sum(makes);

  // 3. Price after subsidy
  const price = systemPrice(state, kw);
  const central = centralSubsidy(kw);
  const extra = stateSubsidy(state, kw, price.typical);
  const pay = price.typical - central - extra;

  // 4. Saving. Gujarat settles every bill, other states carry extra units forward.
  let saving = Math.min(yearlyUse, yearlyMake) * rate;
  if (state === 'Gujarat') {
    saving = sum(
      uses.map(
        (use, m) => Math.min(use, makes[m]) * rate + Math.max(0, makes[m] - use) * GUJARAT_BUYBACK,
      ),
    );
  }

  return {
    kw,
    uses,
    makes,
    yearlyUse,
    yearlyMake,
    price,
    central,
    extra,
    pay,
    saving,
    payback: pay / saving,
    covers: (yearlyMake / yearlyUse) * 100, // percent of the yearly use, over 100 for a big system
    panels: Math.ceil(kw / 0.6 - 0.05), // one panel is about 600 watts
    roof: kw * 100, // square feet
  };
}

// ---------- Shops and factories ----------
// Finds the price between the two nearest sizes in the price list.
function businessPrice(kw, column) {
  const i = Math.max(
    1,
    BUSINESS_PRICES.findIndex((row) => row.kw >= kw),
  );
  const [small, big] = [BUSINESS_PRICES[i - 1], BUSINESS_PRICES[i]];
  const part = (kw - small.kw) / (big.kw - small.kw);
  return small[column] + part * (big[column] - small[column]);
}

// ownKw is the size the owner asks for. Without it, we find the best size.
export function businessEstimate({ state, district, units, dayShare, roof, rate, ownKw }) {
  const oneKwMakes = sum(unitsMade(state, district, 1));
  const dayUse = units * (dayShare / 100); // units used in the daytime each month

  // Size: the smaller of what you use in the day and what fits on the roof
  const sizeForUse = (dayUse * 12) / oneKwMakes;
  const sizeForRoof = roof / 100; // 1 kW needs about 100 square feet
  const best = Math.floor(Math.min(sizeForUse, sizeForRoof) / 5) * 5;
  const bestKw = Math.min(1000, Math.max(25, best));
  const kw = ownKw || bestKw;

  const makes = unitsMade(state, district, kw);
  const saving = sum(makes.map((made) => Math.min(made, dayUse))) * rate;
  const low = businessPrice(kw, 'low');
  const high = businessPrice(kw, 'high');

  return {
    kw,
    low,
    high,
    saving,
    yearlyMake: sum(makes),
    payback: (low + high) / 2 / saving,
    panels: Math.ceil(kw / 0.6),
    bestKw,
    roofIsSmall: !ownKw && sizeForRoof < sizeForUse && best > 25,
    isSmallest: !ownKw && best <= 25,
    needsMoreRoof: kw > sizeForRoof,
  };
}

// ---------- Solar fields ----------
export const ACRES_PER_MW = 4.5;

export function fieldEstimate({ state, district, acres, sellRate }) {
  const mw = acres / ACRES_PER_MW;
  const yearlyMake = sum(unitsMade(state, district, mw * 1000));
  const income = yearlyMake * sellRate;
  const [low, high] = FIELD_PRICE_MW.map((price) => price * mw);
  return {
    mw,
    low,
    high,
    yearlyMake,
    income,
    payback: (low + high) / 2 / income,
    panels: Math.ceil((mw * 1000) / 0.6 / 100) * 100,
  };
}

const PANEL_PRICE = 28; // rupees per watt with tax, the usual price inside a full system

// The same system from each brand. picks holds the panel the user chose for a brand,
// for example { rayzon: 3 } is the fourth size in Rayzon's list.
export function compareBrands({ state, district }, kw, picks = {}) {
  return PANELS.map((brand) => {
    const usual = brand.sizes.findIndex((size) => size.watt === brand.watt);
    const pick = picks[brand.id] ?? usual;
    const { watt, type, perWatt } = brand.sizes[pick];

    // Panels come in whole numbers, so the real size differs a little.
    const count = Math.max(1, Math.round((kw * 1000) / watt));
    const realKw = (count * watt) / 1000;
    const yearlyMake = sum(unitsMade(state, district, realKw));
    const row = { ...brand, pick, watt, type, count, realKw, yearlyMake };
    if (!perWatt) return row; // no price found

    // Usual system price, plus or minus what this brand's panels cost compared with usual panels
    const difference = (perWatt - PANEL_PRICE) * realKw * 1000;
    const fullPrice = Math.round((systemPrice(state, realKw).typical + difference) / 1000) * 1000;
    const pay = fullPrice - centralSubsidy(realKw) - stateSubsidy(state, realKw, fullPrice);
    return { ...row, panelCost: perWatt * realKw * 1000, fullPrice, pay };
  });
}

// Our estimate of where the money goes
export function costParts(state, kw) {
  const total = systemPrice(state, kw).typical;
  const work = (kw / 3) ** 0.6;
  const parts = [
    { name: 'Panels', value: PANEL_PRICE * 1000 * kw },
    { name: 'Inverter', value: kw <= 5 ? 16000 + 4000 * kw : 36000 + (kw - 5) * 9500 },
    { name: 'Mounting structure', value: 4000 * kw },
    { name: 'Wiring and safety', value: 14000 * work },
    { name: 'Labour, transport and meter', value: 9000 * work + 3000 },
  ];

  // Small systems can be priced so low that these parts leave under 10% for the rest.
  // Then make every part a little smaller, so that the parts still add up to the price.
  const usual = sum(parts.map((p) => p.value));
  const shrink = Math.min(1, (total * 0.9) / usual);
  parts.forEach((p) => (p.value *= shrink));
  const rest = total - usual * shrink;
  return [...parts, { name: 'Design, tax and profit', value: rest }];
}

// ---------- Dust ----------
// Rule of thumb: 0.2% to 0.6% lost each day, more where the air is dusty.
export const dustPerDay = (state, district) =>
  Math.min(0.6, 0.2 + getPlace(state, district).pm10 / 500);
export const dustLoss = (state, district, days) => Math.min(25, dustPerDay(state, district) * days);

// ---------- Appliances ----------
export const APPLIANCES = [
  { name: 'Ceiling fan', watt: 70, count: 4, hours: 12 },
  { name: 'LED light', watt: 10, count: 8, hours: 6 },
  { name: 'Fridge', watt: 60, count: 1, hours: 24 },
  { name: 'TV', watt: 90, count: 1, hours: 5 },
  { name: 'Geyser', watt: 2000, count: 1, hours: 0.5 },
  { name: 'Washing machine', watt: 500, count: 1, hours: 0.5 },
  { name: 'Water pump', watt: 750, count: 1, hours: 0.5 },
  { name: 'Laptop', watt: 60, count: 1, hours: 6 },
];
export const applianceUnits = (list) =>
  Math.round(sum(list.map((a) => (a.watt * a.count * a.hours * 30) / 1000)));
