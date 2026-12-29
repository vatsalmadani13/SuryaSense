import { Link } from 'react-router-dom';
import PageTitle from '../components/PageTitle';

export default function NotFound() {
  return (
    <>
      <PageTitle title="We could not find this page">
        The link is wrong, or the page has moved.
      </PageTitle>
      <section className="section">
        <div className="wrap">
          <Link className="button" to="/">
            Go to the home page
          </Link>
        </div>
      </section>
    </>
  );
}
