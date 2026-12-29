import { useEffect } from 'react';

// The sky-blue title at the top of every inside page. It also sets the browser tab name.
export default function PageTitle({ title, children }) {
  useEffect(() => {
    document.title = `${title} | SuryaSense`;
  }, [title]);

  return (
    <div className="page-title">
      <div className="wrap">
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
    </div>
  );
}
