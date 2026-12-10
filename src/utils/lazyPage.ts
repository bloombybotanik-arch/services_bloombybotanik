import React from 'react';

/**
 * Chargement différé d'une page, compatible avec le prérendu synchrone (renderToString).
 * - Côté prérendu : preloadAllPages() est attendu AVANT le rendu, donc la page est déjà chargée
 *   et le rendu est synchrone (aucun « fallback » dans le HTML généré).
 * - Côté navigateur : si la page n'est pas encore chargée, le composant suspend
 *   (Suspense dans main.tsx affiche le HTML prérendu en attendant).
 * - Après un déploiement, un ancien fichier JS peut ne plus exister : on recharge la page une fois.
 */
type Loader<P> = () => Promise<{ default: React.ComponentType<P> }>;

export interface LazyPage<P> extends React.FC<P> {
  preload: () => Promise<React.ComponentType<P>>;
}

const registry: Array<() => Promise<unknown>> = [];

export function lazyPage<P = any>(loader: Loader<P>): LazyPage<P> {
  let Loaded: React.ComponentType<P> | null = null;
  let pending: Promise<React.ComponentType<P>> | null = null;

  const preload = () => {
    if (!pending) {
      pending = loader()
        .then((m) => {
          Loaded = m.default;
          return Loaded;
        })
        .catch((err) => {
          pending = null;
          if (typeof window !== 'undefined') {
            const key = 'bloom-chunk-reload';
            if (!sessionStorage.getItem(key)) {
              sessionStorage.setItem(key, '1');
              window.location.reload();
            }
          }
          throw err;
        });
    }
    return pending;
  };

  const Page = ((props: P) => {
    if (Loaded) return React.createElement(Loaded as any, props as any);
    throw preload();
  }) as LazyPage<P>;
  Page.preload = preload;
  registry.push(preload);
  return Page;
}

/** Charge toutes les pages (prérendu, ou en tâche de fond après le premier affichage). */
export function preloadAllPages(): Promise<unknown[]> {
  return Promise.all(registry.map((p) => p()));
}
