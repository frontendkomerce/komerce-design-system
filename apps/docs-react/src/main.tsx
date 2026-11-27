import React from 'react';
import { createRoot } from 'react-dom/client';
import '@komerce-design/react/styles.css';
import '@komerce-design/react/fonts.css';
import '@komerce-design/docs-content/styles/docs.css';
import { App } from './App';

const rootElement = document.getElementById('app');
if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
