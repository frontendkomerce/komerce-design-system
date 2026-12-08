import React, { useEffect, useState } from 'react';
import {
  FRAMEWORKS,
  applyDocsTheme,
  getFrameworkHref,
  getInitialTheme,
  getTopNavLinks,
  withDocsBase,
} from '@km-design-system/docs-content/shell';

export interface DocsHeaderProps {
  subpath?: string;
}

export function DocsHeader({ subpath = '' }: DocsHeaderProps) {
  const fw = 'react';
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getInitialTheme());

  useEffect(() => {
    applyDocsTheme(theme);
  }, [theme]);

  const handleFrameworkChange = (targetFw: string) => {
    if (!targetFw || targetFw === fw) return;
    window.location.assign(getFrameworkHref(targetFw, subpath));
  };

  const toggleTheme = () => {
    setTheme((prev) => applyDocsTheme(prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <header data-testid="docs-header" className="docs-header">
      <div className="docs-header-inner">
        <div className="docs-brand-group">
          <a href={withDocsBase('/')} data-testid="docs-title" className="docs-brand-link">
            Komerce Design System
          </a>
          <select
            id="fw-select"
            data-testid="fw-select"
            aria-label="Pilih Framework"
            value={fw}
            onChange={(e) => handleFrameworkChange(e.target.value)}
            className="docs-fw-native-select"
          >
            {FRAMEWORKS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <nav aria-label="Dokumentasi Detail" className="docs-header-right">
          {getTopNavLinks().map((link) => (
            <a key={link.slug} href={link.href} className="docs-picker-pill-link">
              {link.label}
            </a>
          ))}
          <button
            type="button"
            data-testid="theme-toggle"
            aria-label="Ganti tema gelap atau terang"
            onClick={toggleTheme}
            className="docs-theme-toggle"
          >
            <span>{theme === 'dark' ? '☀️' : '🌙'}</span>
            <span>{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
