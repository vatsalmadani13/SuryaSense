// Company facts collected on 28 Dec 2026. FY26 means April 2025 to March 2026.
// sales and profit are in crore rupees. null means we did not find a figure we can use.
import { PANELS } from './content.js';

const priceOf = (id) => {
  const panel = PANELS.find((p) => p.id === id);
  return `${panel.price} a watt`;
};
const warrantyOf = (id) => {
  const years = PANELS.find((p) => p.id === id).product;
  return years ? `${years} years on the product` : 'Ask the seller';
};

export const COMPANIES = [
  {
    id: 'waaree',
    name: 'Waaree',
    kind: 'panel',
    sales: 26537,
    profit: 3884,
    salesNote: 'Whole company, FY26',
    salesUrl:
      'https://www.energetica-india.net/news/waaree-energies-posts-84-percent-revenue-growth-to-inr-26537-cr-in-fy26-pat-doubles',
    badges: '8 of 8',
    complaints: '119',
    complaintsNote:
      'Reported 119 customer complaints in FY26 and 107 in FY25, with none left open. It made 12.6 GW of panels in FY26, so that is about 9 complaints for each GW.',
    complaintsUrl:
      'https://www.waaree.com/upload/media/waaree_energies_brsr_0509_2026_separate_1788780243.pdf',
  },
  {
    id: 'adani',
    name: 'Adani',
    kind: 'panel',
    sales: 15563,
    profit: null,
    salesNote: 'Solar and wind together, FY26. Profit before tax was ₹3,452 crore',
    salesUrl:
      'https://www.adanienterprises.com/newsroom/media-releases/Adani-Enterprises-Ltd-announces-Q4-and-FY26-results',
    badges: '8 of 8',
    complaints: 'No solar figure',
    complaintsNote:
      'The parent company’s FY25 report counts only complaints from its airports, so there is no figure for solar panels.',
    complaintsUrl:
      'https://connect.adani.com/annual_report/2025/ael/pdf/business-responsibility-and-sustainability.pdf',
  },
  {
    id: 'premier',
    name: 'Premier',
    kind: 'panel',
    sales: 8026,
    profit: 1510,
    salesNote: 'Whole company, FY26',
    salesUrl: 'https://www.premierenergies.com/investor-relations',
    badges: '6 of 8',
    complaints: 'Nil',
    complaintsNote:
      'Reported no customer complaints in FY26. It says panels replaced under warranty are not counted as recalls.',
    complaintsUrl:
      'https://nsearchives.nseindia.com/corporate/PEL2024_29082026225013_SE_PEL_BRSR_2025_26.pdf',
  },
  {
    id: 'goldi',
    name: 'Goldi',
    kind: 'panel',
    sales: 8028,
    profit: 440,
    salesNote: 'FY26, from a share dealer’s page, not a company report',
    salesUrl: 'https://www.neomacapital.com/unlisted-shares/goldi-solar-limited',
    badges: '6 of 8',
    complaints: 'Not found',
    complaintsNote: 'It is not on the stock market. We found no complaint count.',
  },
  {
    id: 'tata',
    name: 'Tata Power',
    kind: 'panel',
    sales: 6968,
    profit: 857,
    salesNote: 'Only TP Solar, its panel and cell maker, FY26',
    salesUrl:
      'https://www.tatapower.com/news-and-media/media-releases/tata-power-reports-strong-q4-fy26-annual-fy26-pat-growth',
    badges: '5 or fewer',
    complaints: 'No solar figure',
    complaintsNote:
      'Tata Power reports 40 lakh complaints, but these are mostly from its electricity supply customers. Solar is not shown separately.',
    complaintsUrl:
      'https://www.tatapower.com/content/dam/tatapoweraemsitesprogram/static/pdf/BRSR-from-Tata-Power-IR-2025-26-C-to-C-HR-4.pdf',
  },
  {
    id: 'rayzon',
    name: 'Rayzon',
    kind: 'panel',
    sales: 6065,
    profit: 468,
    salesNote: 'FY26, from a share research page that quotes its annual report',
    salesUrl: 'https://www.unlistedsahihai.com/company/rayzon-solar',
    badges: '5 or fewer',
    complaints: 'Not found',
    complaintsNote: 'It is not on the stock market. We found no complaint count.',
  },
  {
    id: 'polycab',
    name: 'Polycab',
    kind: 'cable',
    sales: 28884,
    profit: 2708,
    salesNote: 'Whole company, FY26',
    salesUrl: 'https://polycab.com/investors',
    price: '₹148.50 a metre, list price',
    complaints: '2,41,632',
    complaintsNote:
      'Reported 2,41,632 complaints in FY26. This is for everything it sells and includes repair requests for home appliances, so it is not a cable figure.',
    complaintsUrl: 'https://cms.polycab.com/media/dkzjsa0i/brsr-fy26.pdf',
  },
  {
    id: 'havells',
    name: 'Havells',
    kind: 'cable',
    sales: 22466,
    profit: 1705,
    salesNote: 'Whole company, FY26. Cables and wires were ₹8,677 crore of it',
    salesUrl:
      'https://cablecommunity.com/havells-india-fy26-financials-pat-jumps-14-90-revenue-up-3-44/',
    price: '₹115.51 a metre, list price',
    complaints: 'Not found',
    complaintsNote: 'We have not found a complaint count for its cables.',
  },
  {
    id: 'kei',
    name: 'KEI',
    kind: 'cable',
    sales: 11748,
    profit: 918,
    salesNote: 'Whole company, FY26',
    salesUrl: 'https://www.kei-ind.com',
    price: 'No current list price found',
    complaints: '13',
    complaintsNote:
      'Reported 13 complaints in FY26 and 10 in FY25, about handling and laying cables. None were left open.',
    complaintsUrl: 'https://www.kei-ind.com/wp-content/uploads/2026/09/BRSR.pdf',
  },
  {
    id: 'rrkabel',
    name: 'RR Kabel',
    kind: 'cable',
    sales: 9722,
    profit: 492,
    salesNote: 'Whole company, FY26',
    salesUrl: 'https://www.rrkabel.com/reports/',
    price: 'No 4 sq mm price. 6 sq mm is ₹201.42 a metre, list price',
    complaints: '102',
    complaintsNote:
      'Reported 102 wire and cable complaints in FY26, with 4 still open, and 121 in FY25.',
    complaintsUrl:
      'https://nsearchives.nseindia.com/corporate/RRKL1995_19062026102148_Intimation_-_BRSR.pdf',
  },
  {
    id: 'finolex',
    name: 'Finolex',
    kind: 'cable',
    sales: 6321,
    profit: 623,
    salesNote: 'Finolex Cables alone, FY26',
    salesUrl: 'https://www.finolex.com/UploadedDocs/BRSR%20FY%202025-26.pdf',
    price: '₹62.43 a metre, one dealer’s price before tax',
    complaints: 'No number given',
    complaintsNote: 'Its FY26 report leaves the customer complaint line without a number.',
    complaintsUrl: 'https://www.finolex.com/UploadedDocs/BRSR%20FY%202025-26.pdf',
  },
].map((c) => (c.kind === 'panel' ? { ...c, price: priceOf(c.id), warranty: warrantyOf(c.id) } : c));

export const crore = (n) => (n == null ? 'Not shown' : `₹${n.toLocaleString('en-IN')} crore`);
export const margin = (c) => (c.profit ? `${((c.profit / c.sales) * 100).toFixed(1)}%` : '–');
