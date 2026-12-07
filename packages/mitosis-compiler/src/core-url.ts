/**
 * URL safety for rendered links. React and Angular neutralise `javascript:` hrefs themselves,
 * Vue and Svelte do not, so every target routes hrefs through this helper for parity.
 * Returns '' for unsafe or empty input so components fall back to their non-link markup.
 */
const SAFE_SCHEME = /^(?:https?|mailto|tel):/i;
const RELATIVE = /^(?:[/?#.]|[^:/?#]*(?:[/?#]|$))/;

export function sanitizeHref(href: unknown): string {
  if (typeof href !== 'string') return '';
  const trimmed = href.trim();
  if (trimmed === '') return '';
  // Browsers ignore ASCII whitespace and control characters inside the scheme (e.g. "java\tscript:").
  const probe = Array.from(trimmed).filter((ch) => ch.charCodeAt(0) > 0x20 && ch.charCodeAt(0) !== 0x7f).join('');
  if (SAFE_SCHEME.test(probe)) return trimmed;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(probe) && RELATIVE.test(probe)) return trimmed;
  return '';
}
