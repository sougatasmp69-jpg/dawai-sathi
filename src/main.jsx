import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { AccessibilityProvider } from './context/AccessibilityContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { MedicinesProvider } from './context/MedicinesContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AccessibilityProvider>
      <LanguageProvider>
        <MedicinesProvider>
          <App />
        </MedicinesProvider>
      </LanguageProvider>
    </AccessibilityProvider>
  </React.StrictMode>
);
