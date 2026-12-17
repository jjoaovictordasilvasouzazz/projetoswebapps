import React from 'react';
import { createRoot } from 'react-dom/client';
import Journey from './Journey.jsx';
import App from './App.jsx';
import './styles.css';

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('Falha ao registrar o modo offline:', error);
    });
  });
}

const quiz = /^\/quiz\/?$/.test(location.pathname);
const paid = Boolean(import.meta.env.VITE_KIRVANO_CHECKOUT_URL);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {quiz || paid ? <Journey quiz={quiz} /> : <App />}
  </React.StrictMode>
);
