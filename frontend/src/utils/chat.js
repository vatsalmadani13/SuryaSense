// The chat bot's search. It finds the best note and shows it with its source.
// This is the "R" (retrieval) of RAG. FastAPI and a language model will write the final answer later.
import { KNOWLEDGE } from '../data/knowledge.js';
import { COMPANIES } from '../data/companies.js';

// Hinglish and other words people use, changed to the words in our notes
const SAME_WORDS = {
  kitna: 'cost',
  kharcha: 'cost',
  kimat: 'cost',
  daam: 'cost',
  price: 'cost',
  rate: 'cost',
  shikayat: 'complaint',
  complain: 'complaint',
  taar: 'cable',
  wire: 'cable',
  munafa: 'profit',
  earning: 'profit',
  revenue: 'sales',
  bikri: 'sales',
  turnover: 'sales',
  saaf: 'clean',
  wash: 'clean',
  dust: 'clean',
  safai: 'clean',
  zameen: 'land',
  acre: 'land',
  sabsidi: 'subsidy',
  yojana: 'subsidy',
  factory: 'business',
  shop: 'business',
  office: 'business',
  sell: 'extra',
  surplus: 'extra',
  bada: 'big',
  size: 'big',
  nakli: 'fake',
  vendor: 'installer',
  reliable: 'quality',
  tested: 'quality',
  apply: 'reopen',
  portal: 'reopen',
  farm: 'field',
};
const SMALL_WORDS =
  'a an the is are of for in on to my i me do does what which how can will with and or hai ka ki ke kya mera about tell should it be if has have you'.split(
    ' ',
  );

// "What does the Panels cost?" becomes ['panel', 'cost']
export function toWords(text) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) || [])
    .filter((word) => !SMALL_WORDS.includes(word))
    .map((word) => (word.length > 3 && word !== 'sales' ? word.replace(/s$/, '') : word))
    .map((word) => SAME_WORDS[word] || word);
}

const INDEX = KNOWLEDGE.map((note) => ({
  note,
  title: toWords(note.title),
  text: toWords(note.text),
}));

// A rare word such as "cable" tells us more than a common one such as "solar".
function weight(word) {
  const found = INDEX.filter((n) => n.title.includes(word) || n.text.includes(word)).length;
  return found ? Math.log(1 + INDEX.length / found) : 0;
}

export function searchNotes(question) {
  const words = [...new Set(toWords(question))];
  return INDEX.map(({ note, title, text }) => ({
    note,
    score: words.reduce(
      (total, word) =>
        total + weight(word) * ((title.includes(word) ? 3 : 0) + (text.includes(word) ? 1 : 0)),
      0,
    ),
  }))
    .filter((result) => result.score > 3)
    .sort((a, b) => b.score - a.score);
}

const namedCompanies = (question) => {
  const text = question.toLowerCase();
  return COMPANIES.filter((c) =>
    new RegExp(`\\b${c.name.split(' ')[0].toLowerCase()}\\b`).test(text),
  );
};

// Returns { text, source, url, link } or { compare: [companies] }
export async function askQuestion(question) {
  const companies = namedCompanies(question);
  const sameKind = companies.filter((c) => c.kind === companies[0].kind);
  if (sameKind.length > 1) return { compare: sameKind.slice(0, 3) };

  const best = searchNotes(question)[0];
  if (best) return best.note;
  return {
    text: 'I do not have an answer for that. Try asking about price, subsidy, brands, cables, complaints or cleaning.',
  };
}
