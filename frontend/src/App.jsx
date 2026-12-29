import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import Home from './pages/Home';
import Calculator from './pages/Calculator';
import MyPanels from './pages/MyPanels';
import Brands from './pages/Brands';
import States from './pages/States';
import Subsidy from './pages/Subsidy';
import News from './pages/News';
import HowItWorks from './pages/HowItWorks';
import NotFound from './pages/NotFound';

// When the page changes, go back to the top (or to the #section in the link).
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const section = hash && document.querySelector(hash);
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/calculator" element={<Calculator />} />
          <Route path="/my-panels" element={<MyPanels />} />
          <Route path="/brands" element={<Brands />} />
          <Route path="/states" element={<States />} />
          <Route path="/subsidy" element={<Subsidy />} />
          <Route path="/news" element={<News />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Chatbot />
    </>
  );
}
