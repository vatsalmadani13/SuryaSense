import PageTitle from '../components/PageTitle';
import SunMap from '../components/SunMap';
import StatePrices from '../components/StatePrices';

export default function States() {
  return (
    <>
      <PageTitle title="Compare states">
        Sunlight and solar prices in the five states we cover.
      </PageTitle>
      <section className="section">
        <div className="wrap">
          <SunMap />
        </div>
      </section>
      <section className="section cream">
        <div className="wrap">
          <StatePrices />
        </div>
      </section>
    </>
  );
}
