import { createContext, useContext, useEffect, useState } from 'react';

const START = {
  state: 'Gujarat',
  district: 'Ahmedabad',
  units: 200, // units a month, without AC
  acs: { 1.5: 1 }, // how many ACs of each size in tons
  acHours: 8,
  rate: 7, // rupees per unit
  sizeMode: 'best', // 'best', 'own' or 'budget'
  ownKw: 2, // the size the user wants to see
  budget: 60000, // rupees the user can spend, after subsidy
  systemKw: 3, // for people who already have panels
  cleanedDaysAgo: 30,
};

const HomeContext = createContext();

function loadSaved() {
  try {
    const saved = { ...START, ...JSON.parse(localStorage.getItem('suryasense')) };
    // Older visits saved only a number of 1.5 ton ACs.
    if (typeof saved.acs === 'number') saved.acs = { 1.5: saved.acs };
    return saved;
  } catch {
    return START;
  }
}

// Every page reads the same home details from here. They are saved in the browser only.
export function HomeProvider({ children }) {
  const [home, setHome] = useState(loadSaved);

  useEffect(() => {
    localStorage.setItem('suryasense', JSON.stringify(home));
  }, [home]);

  // updateHome({ units: 300 }) changes one value and keeps the rest.
  const updateHome = (changes) => setHome((old) => ({ ...old, ...changes }));

  return <HomeContext.Provider value={{ home, updateHome }}>{children}</HomeContext.Provider>;
}

export const useHome = () => useContext(HomeContext);
