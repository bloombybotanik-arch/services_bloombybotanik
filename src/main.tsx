import React, { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { preloadAllPages } from './utils/lazyPage';

const rootElement = document.getElementById('root');
if (rootElement) {
  // HTML prérendu : affiché tel quel tant que le code de la page n'est pas arrivé (pas d'écran blanc).
  const prerenderedHtml = rootElement.innerHTML;
  let firstMountDone = false;
  const PageFallback = () =>
    !firstMountDone && prerenderedHtml ? (
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: prerenderedHtml }} />
    ) : (
      <div style={{ minHeight: '60vh' }} aria-busy="true" />
    );

  const MountedFlag = () => {
    React.useEffect(() => { firstMountDone = true; }, []);
    return null;
  };

  createRoot(rootElement).render(
    <ErrorBoundary>
      <Suspense fallback={<PageFallback />}>
        <MountedFlag />
        <App />
      </Suspense>
    </ErrorBoundary>
  );

  // Une fois la page affichée, on charge les autres pages en tâche de fond : la navigation reste instantanée.
  window.addEventListener('load', () => {
    sessionStorage.removeItem('bloom-chunk-reload');
    const idle = (window as any).requestIdleCallback || ((cb: () => void) => setTimeout(cb, 1500));
    idle(() => { preloadAllPages().catch(() => {}); });
  });
}
