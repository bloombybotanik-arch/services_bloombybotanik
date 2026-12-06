import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';
import './styles/design-tokens.css';
import './styles/typography.css';

const rootElement = document.getElementById('root');
if (rootElement) {
  rootElement.style.fontFamily = "'Manrope', sans-serif";
  const hasPrerenderedReactMarkup =
    rootElement.innerHTML.trim().length > 0 &&
    !rootElement.firstElementChild?.classList.contains('bloom-ssr-fallback');

  const appTree = (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );

  if (hasPrerenderedReactMarkup) {
    hydrateRoot(rootElement, appTree);
  } else {
    createRoot(rootElement).render(appTree);
  }
}
