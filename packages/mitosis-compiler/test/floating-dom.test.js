import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as lib from '../dist/index.js';

function createFakeDom(opts = {}) {
  const viewport = { width: opts.vw ?? 400, height: opts.vh ?? 300 };
  const listeners = new Map();
  class Node {}
  class Element extends Node {}
  class HTMLElement extends Element {}
  class ShadowRoot extends Node {}
  const win = {
    innerWidth: viewport.width,
    innerHeight: viewport.height,
    document: null,
    Node,
    Element,
    HTMLElement,
    ShadowRoot,
    ResizeObserver: class ResizeObserver {
      constructor(cb) { this.cb = cb; }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
    getComputedStyle(el) {
      return {
        position: el?.style?.position || el?._computedPosition || 'static',
        overflow: 'visible',
        overflowX: 'visible',
        overflowY: 'visible',
        display: 'block',
        transform: 'none',
        scale: 'none',
        perspective: 'none',
        filter: 'none',
        backdropFilter: 'none',
        contain: 'none',
        willChange: 'auto',
        direction: 'ltr',
        borderLeftWidth: '0px',
        borderTopWidth: '0px',
        paddingLeft: '0px',
        paddingTop: '0px',
      };
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    dispatch(type) {
      for (const fn of [...(listeners.get(type) || [])]) fn({ type });
    },
    listenerCount(type) {
      return listeners.get(type)?.size || 0;
    },
  };

  function makeEl(tag, rect, attrs = {}) {
    let box = { ...rect };
    const attrMap = { ...attrs };
    const children = [];
    const el = Object.assign(Object.create(win.HTMLElement.prototype), {
      nodeType: 1,
      nodeName: tag.toUpperCase(),
      tagName: tag.toUpperCase(),
      ownerDocument: null,
      parentNode: null,
      parentElement: null,
      offsetParent: null,
      clientWidth: box.width,
      clientHeight: box.height,
      offsetWidth: box.width,
      offsetHeight: box.height,
      clientLeft: 0,
      clientTop: 0,
      scrollLeft: 0,
      scrollTop: 0,
      style: {},
      children,
      isConnected: true,
      _setRect(next) {
        box = { ...box, ...next };
        this.clientWidth = box.width;
        this.clientHeight = box.height;
        this.offsetWidth = box.width;
        this.offsetHeight = box.height;
      },
      getBoundingClientRect() {
        return {
          x: box.x,
          y: box.y,
          left: box.x,
          top: box.y,
          right: box.x + box.width,
          bottom: box.y + box.height,
          width: box.width,
          height: box.height,
        };
      },
      getAttribute(k) { return k in attrMap ? String(attrMap[k]) : null; },
      setAttribute(k, v) { attrMap[k] = String(v); },
      removeAttribute(k) { delete attrMap[k]; },
      hasAttribute(k) { return k in attrMap; },
      matches(sel) {
        if (sel === '[data-floating]') return this.hasAttribute('data-floating');
        if (sel === '[data-floating-anchor]') return this.hasAttribute('data-floating-anchor');
        if (sel === '[role="tooltip"][data-floating]') return this.getAttribute('role') === 'tooltip' && this.hasAttribute('data-floating');
        return false;
      },
      querySelector(sel) {
        const walk = (nodes) => {
          for (const n of nodes) {
            if (n.matches(sel)) return n;
            const hit = walk(n.children);
            if (hit) return hit;
          }
          return null;
        };
        return walk(this.children);
      },
      contains(target) {
        if (target === this) return true;
        return this.children.some((c) => c.contains(target));
      },
      appendChild(child) {
        child.parentNode = this;
        child.parentElement = this;
        child.ownerDocument = this.ownerDocument;
        this.children.push(child);
        return child;
      },
    });
    return el;
  }

  const docEl = makeEl('html', { x: 0, y: 0, width: viewport.width, height: viewport.height });
  const body = makeEl('body', { x: 0, y: 0, width: viewport.width, height: viewport.height });
  const doc = {
    nodeType: 9,
    defaultView: win,
    documentElement: docEl,
    body,
    addEventListener(type, fn) { win.addEventListener(type, fn); },
    removeEventListener(type, fn) { win.removeEventListener(type, fn); },
  };
  win.document = doc;
  docEl.ownerDocument = doc;
  body.ownerDocument = doc;
  docEl.appendChild(body);

  return {
    win,
    doc,
    body,
    makeEl(tag, rect, attrs) {
      const el = makeEl(tag, rect, attrs);
      el.ownerDocument = doc;
      return el;
    },
    install() {
      const prev = {
        window: globalThis.window,
        document: globalThis.document,
        ResizeObserver: globalThis.ResizeObserver,
        getComputedStyle: globalThis.getComputedStyle,
        Node: globalThis.Node,
        Element: globalThis.Element,
        HTMLElement: globalThis.HTMLElement,
        ShadowRoot: globalThis.ShadowRoot,
      };
      globalThis.window = win;
      globalThis.document = doc;
      globalThis.ResizeObserver = win.ResizeObserver;
      globalThis.getComputedStyle = win.getComputedStyle.bind(win);
      globalThis.Node = win.Node;
      globalThis.Element = win.Element;
      globalThis.HTMLElement = win.HTMLElement;
      globalThis.ShadowRoot = win.ShadowRoot;
      return () => {
        globalThis.window = prev.window;
        globalThis.document = prev.document;
        globalThis.ResizeObserver = prev.ResizeObserver;
        globalThis.getComputedStyle = prev.getComputedStyle;
        globalThis.Node = prev.Node;
        globalThis.Element = prev.Element;
        globalThis.HTMLElement = prev.HTMLElement;
        globalThis.ShadowRoot = prev.ShadowRoot;
      };
    },
  };
}

const flush = () => new Promise((r) => setTimeout(r, 15));

describe('floating-dom & tooltip persistence/adaptive positioning', () => {
  it('handleTooltipFocus tracks scroll via autoUpdate and handleTooltipLeave cleans up', async () => {
    assert.strictEqual(typeof lib.handleTooltipLeave, 'function', 'handleTooltipLeave must be exported');
    assert.strictEqual(typeof lib.detachFloating, 'function', 'detachFloating must be exported');

    const dom = createFakeDom({ vw: 500, vh: 400 });
    const restore = dom.install();
    try {
      const root = dom.makeEl('span', { x: 200, y: 200, width: 60, height: 30 }, { 'data-floating-anchor': 'true' });
      const tip = dom.makeEl('span', { x: 0, y: 0, width: 80, height: 32 }, {
        role: 'tooltip',
        'data-floating': 'top',
        'data-floating-offset': '6',
        'data-floating-flip': 'any',
      });
      root.appendChild(tip);
      dom.body.appendChild(root);

      lib.handleTooltipFocus({ type: 'mouseenter', currentTarget: root, target: root });
      await flush();
      assert.strictEqual(tip.style.position, 'fixed');
      assert.strictEqual(tip.style.top, '162px'); // 200 - 32 - 6
      assert.ok(dom.win.listenerCount('scroll') > 0, 'scroll listener must be active while tooltip is hovered');

      // Simulate scrolling the trigger up by 80px
      root._setRect({ y: 120 });
      dom.win.dispatch('scroll');
      await flush();
      assert.strictEqual(tip.style.top, '82px', 'tooltip top must follow scrolled trigger');

      // Leave cleans up listeners while preserving last coordinates during fade-out (so it never jumps to 0,0)
      lib.handleTooltipLeave({ currentTarget: root });
      assert.strictEqual(dom.win.listenerCount('scroll'), 0, 'scroll listener must be removed on leave');
      assert.strictEqual(tip.style.top, '82px', 'last position must be preserved on leave so fade-out does not jump to 0,0');

      // Unmount (detachFloating) resets inline styles
      lib.detachFloating(root);
      assert.strictEqual(tip.style.top, '');
    } finally {
      restore();
    }
  });

  it('keeps tracking when hover leaves while still focused, and stops after blur', async () => {
    assert.strictEqual(typeof lib.handleTooltipLeave, 'function');
    const dom = createFakeDom({ vw: 500, vh: 400 });
    const restore = dom.install();
    try {
      const root = dom.makeEl('span', { x: 200, y: 200, width: 60, height: 30 }, { 'data-floating-anchor': 'true' });
      const tip = dom.makeEl('span', { x: 0, y: 0, width: 80, height: 32 }, { role: 'tooltip', 'data-floating': 'top', 'data-floating-offset': '6' });
      root.appendChild(tip);
      dom.body.appendChild(root);

      lib.handleTooltipFocus({ type: 'mouseenter', currentTarget: root, target: root });
      lib.handleTooltipFocus({ type: 'focus', currentTarget: root, target: root });
      await flush();
      assert.ok(dom.win.listenerCount('scroll') > 0);

      lib.handleTooltipLeave({ currentTarget: root });
      assert.ok(dom.win.listenerCount('scroll') > 0, 'must stay active while still focused');

      lib.handleTooltipBlur({ currentTarget: root, target: root });
      assert.strictEqual(dom.win.listenerCount('scroll'), 0, 'must stop once both hovered and focused are false');
    } finally {
      restore();
    }
  });

  it('data-floating-flip="any" flips cross-axis to available space while default stays 1-axis', async () => {
    const dom = createFakeDom({ vw: 400, vh: 90 });
    const restore = dom.install();
    try {
      // Viewport is short (90px): neither top nor bottom fits a 40px tooltip around a 30px anchor at y=30,
      // but right/left has plenty of room.
      const anchor = dom.makeEl('button', { x: 20, y: 30, width: 40, height: 30 }, { 'data-floating-anchor': 'true' });
      const adaptiveTip = dom.makeEl('span', { x: 0, y: 0, width: 80, height: 40 }, {
        role: 'tooltip',
        'data-floating': 'top',
        'data-floating-offset': '6',
        'data-floating-flip': 'any',
      });
      anchor.appendChild(adaptiveTip);
      dom.body.appendChild(anchor);

      await lib.positionFloating(anchor, adaptiveTip);
      assert.strictEqual(adaptiveTip.getAttribute('data-side'), 'right', 'adaptive tooltip must flip to cross-axis side with free space');

      // Default dropdown without data-floating-flip stays on vertical axis (top/bottom)
      const dropdown = dom.makeEl('div', { x: 0, y: 0, width: 80, height: 40 }, {
        'data-floating': 'bottom-start',
        'data-floating-offset': '6',
      });
      await lib.positionFloating(anchor, dropdown);
      assert.ok(['top', 'bottom'].includes(dropdown.getAttribute('data-side')), 'default overlay must stay on vertical axis');
    } finally {
      restore();
    }
  });

  it('marks data-reference-hidden="true" when anchor scrolls out of viewport', async () => {
    const dom = createFakeDom({ vw: 400, vh: 300 });
    const restore = dom.install();
    try {
      const anchor = dom.makeEl('span', { x: 100, y: -100, width: 60, height: 30 });
      const tip = dom.makeEl('span', { x: 0, y: 0, width: 80, height: 32 }, { role: 'tooltip', 'data-floating': 'top', 'data-floating-flip': 'any' });
      dom.body.appendChild(anchor);
      dom.body.appendChild(tip);

      await lib.positionFloating(anchor, tip);
      assert.strictEqual(tip.getAttribute('data-reference-hidden'), 'true');
    } finally {
      restore();
    }
  });

  it('does not hijack nested child [data-floating] when Tooltip wraps another floating component', async () => {
    const dom = createFakeDom({ vw: 500, vh: 400 });
    const restore = dom.install();
    try {
      const tooltipRoot = dom.makeEl('span', { x: 150, y: 150, width: 120, height: 36 }, { 'data-floating-anchor': 'true' });
      const childDropdownPopup = dom.makeEl('div', { x: 0, y: 0, width: 120, height: 100 }, { 'data-floating': 'bottom-start' });
      const ownTip = dom.makeEl('span', { x: 0, y: 0, width: 80, height: 32 }, { role: 'tooltip', 'data-floating': 'top', 'data-floating-offset': '6' });
      tooltipRoot.appendChild(childDropdownPopup);
      tooltipRoot.appendChild(ownTip);
      dom.body.appendChild(tooltipRoot);

      lib.handleTooltipFocus({ type: 'mouseenter', currentTarget: tooltipRoot, target: tooltipRoot });
      await flush();
      assert.strictEqual(childDropdownPopup.style.position, undefined, 'child dropdown popup must not be touched by Tooltip');
      assert.strictEqual(ownTip.style.position, 'fixed', 'Tooltip own role="tooltip" bubble must be positioned');
      lib.detachFloating(tooltipRoot);
    } finally {
      restore();
    }
  });

  it('createTooltipController binds Chart onPointHover and Tooltip __store with external anchor', async () => {
    assert.strictEqual(typeof lib.createTooltipController, 'function', 'createTooltipController must be exported');
    const dom = createFakeDom({ vw: 500, vh: 400 });
    const restore = dom.install();
    try {
      const tipCtrl = lib.createTooltipController({ position: 'top' });
      const chartAnchor = dom.makeEl('div', { x: 220, y: 180, width: 24, height: 100 });
      const payload = { label: 'Januari', items: [{ key: 's0', name: 'Invoice', displayValue: 'Rp 1.000.000' }] };

      const chartBindings = tipCtrl.bindChart();
      chartBindings.onPointHover({ anchor: chartAnchor, data: payload, label: payload.label, items: payload.items });
      const snap = tipCtrl.getSnapshot();
      assert.strictEqual(snap.open, true);
      assert.strictEqual(snap.anchor, chartAnchor);
      assert.deepStrictEqual(snap.data, payload);

      const tooltipBindings = tipCtrl.bindTooltip();
      assert.strictEqual(typeof tooltipBindings.__store?.getSnapshot, 'function');
      assert.strictEqual(tooltipBindings.__store.getSnapshot().open, true);

      chartBindings.onPointHover(null);
      assert.strictEqual(tipCtrl.getSnapshot().open, false);
    } finally {
      restore();
    }
  });

  it('guards against stale positionFloating promises resolving after detachFloating (EC-9) and handles SSR/invalid inputs safely (EC-8)', async () => {
    // SSR / invalid inputs must never throw
    assert.strictEqual(typeof lib.attachFloating(null), 'function');
    lib.setFloatingTriggerState(null, { open: true });
    lib.detachFloating(undefined);

    const dom = createFakeDom({ vw: 500, vh: 400 });
    const restore = dom.install();
    try {
      const root = dom.makeEl('span', { x: 200, y: 200, width: 60, height: 30 }, { 'data-floating-anchor': 'true' });
      const tip = dom.makeEl('span', { x: 0, y: 0, width: 80, height: 32 }, { role: 'tooltip', 'data-floating': 'invalid-side', 'data-floating-offset': '-5' });
      root.appendChild(tip);
      dom.body.appendChild(root);

      const pending = lib.positionFloating(root, tip);
      // Detach/reset while promise is still in flight
      lib.setFloatingTriggerState(root, { hovered: true }, { floatingSelector: '[role="tooltip"][data-floating]' });
      lib.detachFloating(root);
      await pending;
      await flush();
      assert.strictEqual(tip.style.top, '', 'stale positionFloating promise must not overwrite reset styles');
      assert.strictEqual(tip.getAttribute('data-side'), null);
    } finally {
      restore();
    }
  });
});
