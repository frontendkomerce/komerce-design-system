import React, { useEffect, useState } from 'react';
import { isSpaNavigationEvent } from '@komerce-design/docs-content/shell';
import { DOCS_INDEX, DOCS_PAGES } from 'virtual:docs-content';
import { SCENARIO_MAP, parseRoute } from './lib/router';
import { DocsHeader } from './components/DocsHeader';
import { DocsSidebar } from './components/DocsSidebar';
import { DocsHome } from './components/DocsHome';
import { DocBlocks } from './components/DocBlocks';

export function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const route = parseRoute(pathname);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = (href: string, event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isSpaNavigationEvent(event.nativeEvent)) {
      return;
    }
    if (href.startsWith('/react')) {
      event.preventDefault();
      window.history.pushState({}, '', href);
      setPathname(window.location.pathname);
      window.scrollTo(0, 0);
    }
  };

  if (route.mode === 'fullscreen') {
    const entry = route.scenarioId ? SCENARIO_MAP[route.scenarioId] : null;
    const FullscreenComp = entry ? entry.component : null;
    return (
      <div data-testid="fullscreen-scenario-root" className="docs-fullscreen-root">
        {FullscreenComp ? (
          <FullscreenComp />
        ) : (
          <p data-testid="scenario-not-found">
            Skenario tidak ditemukan: <code className="docs-inline-code">{route.scenarioId}</code>
          </p>
        )}
      </div>
    );
  }

  const activePage = route.mode === 'component' && route.slug ? DOCS_PAGES[route.slug] : null;

  return (
    <div className="docs-shell">
      <DocsHeader subpath={route.subpath} onNavigate={handleNavigate} />

      <div className="docs-layout-grid">
        <DocsSidebar
          items={DOCS_INDEX}
          activeSlug={route.slug}
          onNavigate={handleNavigate}
        />

        <main data-testid="docs-main" className="docs-main">
          {route.mode === 'home' ? (
            <DocsHome items={DOCS_INDEX} onNavigate={handleNavigate} />
          ) : activePage ? (
            <DocBlocks page={activePage} onNavigate={handleNavigate} />
          ) : (
            <div data-testid="page-not-found" className="docs-not-found">
              <h1>Halaman Tidak Ditemukan</h1>
              <p>
                Komponen <code className="docs-inline-code">{route.slug}</code> belum dimigrasi ke dokumentasi baru.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
