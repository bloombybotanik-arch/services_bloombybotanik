import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';
import './styles/design-tokens.css';
import './styles/typography.css';

const rootElement = document.getElementById('root');
if (rootElement) {
  rootElement.style.fontFamily = "'Manrope', sans-serif";
  createRoot(rootElement).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
