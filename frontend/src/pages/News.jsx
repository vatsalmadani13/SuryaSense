import { useState } from 'react';
import PageTitle from '../components/PageTitle';
import { StateChoice } from '../components/Fields';
import { NEWS, CHECKED } from '../data/content';
import './News.css';

function Source({ item }) {
  if (!item.url) return item.source;
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer">
      {item.source}
    </a>
  );
}

export default function News() {
  const [state, setState] = useState('All states');
  // News for the whole country is shown in every state.
  const list = NEWS.filter(
    (item) => state === 'All states' || item.place === 'India' || item.place === state,
  );

  return (
    <>
      <PageTitle title="Solar news">
        Only the rules, dates and rates that change what you pay.
      </PageTitle>
      <section className="section">
        <div className="wrap">
          <StateChoice withAll value={state} onChange={setState} />
          <ul className="news">
            {list.map((item) => (
              <li key={item.title}>
                <p>
                  <b>{item.date}</b>
                  {item.place}
                </p>
                <article>
                  <h2>{item.title}</h2>
                  <p>{item.text}</p>
                  <p className="small">
                    Source: <Source item={item} />
                  </p>
                </article>
              </li>
            ))}
          </ul>
          <p className="small">
            Added by hand on {CHECKED}. Automatic daily news comes with the backend.
          </p>
        </div>
      </section>
    </>
  );
}
