// Everything the chat bot can answer from. Each note has a title, a text and its source.
// The same notes go into the RAG data for the FastAPI chat bot.
import { COMPANIES, crore, margin } from './companies.js';

const NOTES = [
  {
    title: 'When does the subsidy reopen?',
    text: 'New PM Surya Ghar applications are paused. The portal reopens on 4 January 2027 at 4 PM, and the scheme closes on 31 March 2027.',
    source: 'pmsuryaghar.gov.in',
  },
  {
    title: 'How much subsidy will I get?',
    text: 'The central subsidy is ₹30,000 per kW for the first 2 kW and ₹18,000 for the third. The most you can get is ₹78,000. Delhi, Uttar Pradesh and Gujarat add their own money in some cases.',
    source: 'PM Surya Ghar guidelines',
    link: ['/subsidy', 'See subsidy for my state'],
  },
  {
    title: 'Who buys my extra units?',
    text: 'Your power company does. In Gujarat, units left after each billing cycle are bought at ₹2.25 each. That is low, so do not buy a system much bigger than your need.',
    source: 'Gujarat rules, 30 Oct 2026',
  },
  {
    title: 'Do I need DCR panels?',
    text: 'Yes, if you want the subsidy. DCR panels use cells and modules made in India. Ask the seller to write “DCR” on the bill.',
    source: 'PM Surya Ghar guidelines',
  },
  {
    title: 'How do I clean my panels?',
    text: 'Clean them when they are cool and not making power: early morning or evening. Use low-mineral water and a soft brush or cloth, then wipe dry. Do not walk on the panels, scrape them or use a pressure washer.',
    source: 'Goldi Solar cleaning instructions',
    link: ['/my-panels', 'Check if mine need cleaning'],
  },
  {
    title: 'How big a system do I need?',
    text: 'Divide your average monthly units by about 115. A home that uses 320 units a month needs about 3 kW. The calculator does this for your own district.',
    source: 'SuryaSense calculator',
    link: ['/calculator', 'Open the calculator'],
  },
  {
    title: 'What does a 3 kW system cost?',
    text: 'Before subsidy, about ₹1.75 lakh in Gujarat, ₹1.82 lakh in Rajasthan, ₹1.96 lakh in Uttar Pradesh, ₹2.02 lakh in Delhi and ₹2.10 lakh in Maharashtra. A real quote is often 7% more or less. For another size, such as 2 or 2.7 kW, choose “My own size” in the calculator.',
    source: '127 prices from 27 websites, checked on 28 Dec 2026',
    link: ['/calculator', 'Get my price'],
  },
  {
    title: 'What does solar cost for a factory?',
    text: 'About ₹12 to 15 lakh for 25 kW, ₹40 to 50 lakh for 100 kW, and ₹3.5 to 4.5 crore for 1,000 kW. There is no PM Surya Ghar money for businesses.',
    source: 'Installer price guide, May 2026',
    link: ['/calculator?for=business', 'Check my business'],
  },
  {
    title: 'How much land does a solar field need?',
    text: 'About 4 to 5 acres for 1 MW. The plant costs about ₹3.5 to 4.5 crore without land. Get a written agreement from a power buyer before you spend.',
    source: 'Raycal Power guide, Dec 2026',
    link: ['/calculator?for=field', 'Check my land'],
  },
  {
    title: 'Which panel brand is best?',
    text: 'No single brand wins on everything. Compare the price per watt, the efficiency and the product warranty. TOPCon panels lose less power in heat than PERC panels, which helps in Indian summers.',
    source: 'Brand datasheets',
    link: ['/brands', 'Compare six brands'],
  },
  {
    title: 'Which company has the most complaints?',
    text: 'No one publishes a fair complaint rate for solar brands. In FY26 Waaree reported 119 customer complaints and Premier reported none. Adani and Tata Power give no solar figure, and we found none for Goldi and Rayzon. Many of their buyers are businesses, so a low count does not prove better service for homes.',
    source: 'Company reports filed for FY26',
    link: ['/brands', 'See the companies'],
  },
  {
    title: 'Which panels have the best quality in lab tests?',
    text: 'In the November 2026 Kiwa PVEL lab scorecard, Adani and Waaree have a top badge in all 8 tests. Premier and Goldi have 6. Tata Power and Rayzon have 5 or fewer. A badge means at least one model did well in that test, not every model. Companies choose to take part.',
    source: 'Saur Energy report on Kiwa PVEL, 11 Nov 2026',
    url: 'https://www.saurenergy.com/solar-energy-news/fifteen-indian-brands-make-kiwa-pvels-updated-scorecard-but-the-depth-is-uneven-12800004',
  },
  {
    title: 'Which panel company has the highest sales and profit?',
    text: 'Waaree is the largest of our six: ₹26,537 crore sales and ₹3,884 crore profit in FY26. Premier kept the most of each rupee, with a profit of about 19% of sales. A bigger company may be around longer for the warranty, but its size does not make a panel better.',
    source: 'Company results, FY26',
    link: ['/brands', 'See the companies'],
  },
  {
    title: 'Which cable should I use for solar panels?',
    text: 'Use solar DC cable made to IS 17293, with the ISI mark on it. Look for tinned copper and a 1,500 V DC rating. 4 sq mm is usual for a home roof, and 6 sq mm for a long run. Do not use normal house wire on the panel side, because sun and heat damage it.',
    source: 'Government quality order of 2023; Mount Cable guide',
    url: 'https://pib.gov.in/PressReleaseIframePage.aspx?PRID=1952953',
  },
  {
    title: 'What does solar cable cost?',
    text: 'For 4 sq mm solar DC cable, the list price is ₹115.51 a metre for Havells and ₹148.50 for Polycab. One dealer sells Finolex at ₹62.43 before tax. Shops usually sell 25 to 55% below list price, so do not compare a list price with a dealer price.',
    source: 'Cable Price India, 27 Nov 2026; Mount Cable, Sep 2026',
    url: 'https://cablepriceindia.com/category/solar-dc-cable-prices',
  },
  {
    title: 'How can I check if a solar cable is fake or poor quality?',
    text: 'Read the print on the cable: it should show IS 17293, the ISI mark with a licence number, the size and 1,500 V DC. Ask for the bill with the brand and size on it. A price far below others can mean less copper.',
    source: 'Government quality order of 2023, and our own advice',
    url: 'https://pib.gov.in/PressReleaseIframePage.aspx?PRID=1952953',
  },
  {
    title: 'How do I complain about my solar installer?',
    text: 'Write to the installer first and keep a copy. Then raise a complaint on the PM Surya Ghar portal or call 15555. You get a tracking number, and the scheme says it should be settled in 30 days. For a refund or poor work, you can also call the National Consumer Helpline on 1915.',
    source: 'Blues Renewables guide, Oct 2026; National Consumer Helpline',
    url: 'https://bluesrenewables.com/blog/pm-surya-ghar-complaint/',
  },
  {
    title: 'What do people complain about most in rooftop solar?',
    text: 'The ministry says it gets complaints about installers, late subsidy and net meters. It has not given the number for each company.',
    source: 'Lok Sabha answer 2889, 5 Aug 2026',
    url: 'https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU2889_tHaFLA.pdf?source=lsapps',
  },
];

// One note for each company, made from the company facts
const companyNote = (c) => ({
  title: `${c.name} ${c.kind} company: sales, profit, price, quality and complaints`,
  text:
    `Sales were ${crore(c.sales)}` +
    (c.profit ? ` and profit ${crore(c.profit)}, or ${margin(c)} of sales` : '') +
    ` (${c.salesNote}). Price: ${c.price}. ` +
    (c.badges ? `Top badges in the 2026 lab tests: ${c.badges}. ` : '') +
    (c.warranty ? `Warranty: ${c.warranty}. ` : '') +
    `Complaints: ${c.complaintsNote}`,
  source: 'Company reports and price pages, checked 28 Dec 2026',
  url: c.complaintsUrl || c.salesUrl,
});

export const KNOWLEDGE = [...NOTES, ...COMPANIES.map(companyNote)];
