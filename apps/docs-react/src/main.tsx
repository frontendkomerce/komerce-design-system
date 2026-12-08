import React from 'react';
import { createRoot } from 'react-dom/client';
import '@km-design-system/react/styles.css';
import '@km-design-system/react/fonts.css';
import '@km-design-system/docs-content/styles/docs.css';
import { App } from './App';

const rootElement = document.getElementById('app');
if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
