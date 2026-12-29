import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/figtree';
import './styles/base.css';
import { HomeProvider } from './context/HomeContext';
import App from './App';

// The app starts here. BrowserRouter gives us pages, HomeProvider shares the user's home details.
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <HomeProvider>
      <App />
    </HomeProvider>
  </BrowserRouter>,
);
