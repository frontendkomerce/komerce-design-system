/// <reference lib="dom" />
/**
 * Modal layer for non-inline dialogs: optionally portals the layer to `document.body`
 * (targets without a framework portal), marks every other body child `inert` and locks page
 * scroll (reference-counted for stacked modals). The cleanup restores all three and never
 * re-inserts a layer the framework already removed.
 */
const scrollLocks = new WeakMap<Document, { count: number; overflow: string; paddingRight: string }>();

function lockScroll(doc: Document): () => void {
  const body = doc.body;
  const current = scrollLocks.get(doc);
  if (current) {
    current.count += 1;
  } else {
    const scrollbar = (doc.defaultView?.innerWidth ?? 0) - doc.documentElement.clientWidth;
    scrollLocks.set(doc, { count: 1, overflow: body.style.overflow, paddingRight: body.style.paddingRight });
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
  }
  return () => {
    const lock = scrollLocks.get(doc);
    if (!lock) return;
    lock.count -= 1;
    if (lock.count > 0) return;
    body.style.overflow = lock.overflow;
    body.style.paddingRight = lock.paddingRight;
    scrollLocks.delete(doc);
  };
}

function makeOthersInert(doc: Document, layer: HTMLElement): () => void {
  const marked = Array.from(doc.body.children).filter((el) => el !== layer && !el.contains(layer) && !el.hasAttribute('inert'));
  marked.forEach((el) => el.setAttribute('inert', ''));
  return () => marked.forEach((el) => el.removeAttribute('inert'));
}

function portalToBody(doc: Document, layer: HTMLElement): () => void {
  const parent = layer.parentNode;
  if (!parent || parent === doc.body) return () => {};
  const placeholder = doc.createComment('kd-modal-layer');
  parent.insertBefore(placeholder, layer);
  doc.body.appendChild(layer);
  return () => {
    if (layer.parentNode === doc.body && placeholder.parentNode) placeholder.parentNode.insertBefore(layer, placeholder);
    placeholder.remove();
  };
}

export function openModalLayer(layer: HTMLElement | null | undefined, options: { portal: boolean }): () => void {
  const doc = layer?.ownerDocument;
  if (!layer || !doc?.body) return () => {};
  const restorePortal = options.portal ? portalToBody(doc, layer) : () => {};
  const restoreInert = makeOthersInert(doc, layer);
  const unlockScroll = lockScroll(doc);
  return () => {
    restoreInert();
    unlockScroll();
    restorePortal();
  };
}
