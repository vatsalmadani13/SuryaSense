import { useSearchParams } from 'react-router-dom';
import PageTitle from '../components/PageTitle';
import { Choice } from '../components/Fields';
import HomeCalculator from '../components/HomeCalculator';
import BusinessCalculator from '../components/BusinessCalculator';
import FieldCalculator from '../components/FieldCalculator';
import './Calculator.css';

const PLACES = [
  { value: 'home', name: 'Home' },
  { value: 'business', name: 'Shop or factory' },
  { value: 'field', name: 'Solar field' },
];

// The chosen place is kept in the link, for example /calculator?for=business
export default function Calculator() {
  const [params, setParams] = useSearchParams();
  const place = params.get('for') || 'home';

  return (
    <>
      <PageTitle title="Solar calculator">
        Choose where the panels will go, then see the size, price and earning.
      </PageTitle>
      <div className="wrap calculator-tabs">
        <Choice
          hideLabel
          label="Where will the panels go?"
          options={PLACES}
          value={place}
          onChange={(value) => setParams({ for: value }, { replace: true })}
        />
      </div>
      {place === 'business' && <BusinessCalculator />}
      {place === 'field' && <FieldCalculator />}
      {place !== 'business' && place !== 'field' && <HomeCalculator />}
    </>
  );
}
