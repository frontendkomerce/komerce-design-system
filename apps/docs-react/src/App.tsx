import React, { useEffect, useState } from 'react';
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
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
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
      <div data-testid="fullscreen-scenario-root" className="kd:p-8">
        {FullscreenComp ? (
          <FullscreenComp />
        ) : (
          <p data-testid="scenario-not-found" className="kd:text-sm kd:text-foreground-muted">
            Skenario tidak ditemukan: <code>{route.scenarioId}</code>
          </p>
        )}
      </div>
    );
  }

  const activePage = route.mode === 'component' && route.slug ? DOCS_PAGES[route.slug] : null;

  return (
    <div className="kd:min-h-screen kd:bg-background-default kd:text-foreground-default">
      <DocsHeader subpath={route.subpath} onNavigate={handleNavigate} />

      <div className="docs-layout-grid kd:mx-auto kd:max-w-6xl">
        <DocsSidebar
          items={DOCS_INDEX}
          activeSlug={route.slug}
          onNavigate={handleNavigate}
        />

        <main data-testid="docs-main" className="kd:px-6 kd:py-8">
          {route.mode === 'home' ? (
            <DocsHome items={DOCS_INDEX} onNavigate={handleNavigate} />
          ) : activePage ? (
            <DocBlocks page={activePage} onNavigate={handleNavigate} />
          ) : (
            <div data-testid="page-not-found" className="kd:py-12">
              <h1 className="kd:text-xl kd:font-bold">Halaman Tidak Ditemukan</h1>
              <p className="kd:mt-2 kd:text-sm kd:text-foreground-muted">
                Komponen <code>{route.slug}</code> belum dimigrasi ke dokumentasi baru.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
