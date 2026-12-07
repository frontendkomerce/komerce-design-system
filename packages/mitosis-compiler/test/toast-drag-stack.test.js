import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  bindControllerProps,
  buildFloatingRegions,
  computeSwipeDisplacement,
  createDragTimerBag,
  createOverlayController,
  disposeController,
  endBagDrag,
  moveBagDrag,
  startBagDrag,
  syncControllerEffects,
  toast,
  toastController,
  toasterController,
} from '../dist/utils-headless.js';

function makeController(spec) {
  let state = {};
  const setState = (updater) => {
    state = updater(state);
  };
  return {
    get state() {
      return state;
    },
    bind(rawProps) {
      const resolved = bindControllerProps(rawProps, state, setState, spec);
      syncControllerEffects(null, rawProps, resolved, state, setState, spec);
      return resolved;
    },
    dispose() {
      disposeController(state, spec);
    },
  };
}

describe('Toast drag physics, anti-stuck, and floating region stack fixes', () => {
  it('dismisses on BOTH left and right drag regardless of corner placement (Q1)', () => {
    const leftFromTopRight = computeSwipeDisplacement(-70, 0, 'top-right', 56);
    assert.strictEqual(leftFromTopRight.shouldDismiss, true, 'dragging left on top-right should dismiss');
    assert.strictEqual(leftFromTopRight.offsetX, -70);

    const rightFromTopRight = computeSwipeDisplacement(70, 0, 'top-right', 56);
    assert.strictEqual(rightFromTopRight.shouldDismiss, true, 'dragging right on top-right should dismiss');

    const rightFromBottomLeft = computeSwipeDisplacement(70, 0, 'bottom-left', 56);
    assert.strictEqual(rightFromBottomLeft.shouldDismiss, true, 'dragging right on bottom-left should dismiss');
  });

  it('supports velocity/flick dismissal even below static distance threshold (Sonner-style)', () => {
    // 32px in 100ms -> velocity = 0.32 px/ms (> 0.11) => should dismiss even with threshold=80
    const flick = computeSwipeDisplacement(32, 0, 'top-right', 80, undefined, 100);
    assert.strictEqual(flick.shouldDismiss, true, 'fast flick should dismiss');
    // 32px in 1000ms -> velocity = 0.032 px/ms => should NOT dismiss
    const slow = computeSwipeDisplacement(32, 0, 'top-right', 80, undefined, 1000);
    assert.strictEqual(slow.shouldDismiss, false, 'slow short drag should not dismiss');
  });

  it('never gets stuck to cursor when mouse button is released outside (buttons === 0)', () => {
    const ctrl = makeController(toastController);
    let p = ctrl.bind({ placement: 'top-right', draggable: true });
    p.onDragStart({ button: 0, buttons: 1, pointerType: 'mouse', clientX: 100, clientY: 100, pointerId: 1 });
    p = ctrl.bind({ placement: 'top-right', draggable: true });
    assert.strictEqual(p.isDragging, true);

    p.onDragMove({ buttons: 1, pointerType: 'mouse', clientX: 130, clientY: 100, pointerId: 1 });
    p = ctrl.bind({ placement: 'top-right', draggable: true });
    assert.strictEqual(p.dragX, 30);

    // Simulate pointerup missed outside iframe/window: next pointermove arrives with buttons === 0
    p.onDragMove({ buttons: 0, pointerType: 'mouse', clientX: 220, clientY: 100, pointerId: 1 });
    p = ctrl.bind({ placement: 'top-right', draggable: true });
    assert.strictEqual(p.isDragging, false, 'must stop dragging when mouse buttons === 0');
    assert.strictEqual(p.dragX, 0, 'must reset dragX when released outside');
    ctrl.dispose();
  });

  it('cancels drag cleanly on lostpointercapture', () => {
    const ctrl = makeController(toastController);
    let p = ctrl.bind({ placement: 'top-right', draggable: true });
    assert.strictEqual(typeof p.onDragLostCapture, 'function', 'toastController must expose onDragLostCapture');
    p.onDragStart({ button: 0, buttons: 1, pointerType: 'mouse', clientX: 100, clientY: 100, pointerId: 1 });
    p = ctrl.bind({ placement: 'top-right', draggable: true });
    p.onDragMove({ buttons: 1, pointerType: 'mouse', clientX: 125, clientY: 100, pointerId: 1 });
    p.onDragLostCapture({ pointerId: 1 });
    p = ctrl.bind({ placement: 'top-right', draggable: true });
    assert.strictEqual(p.isDragging, false);
    assert.strictEqual(p.dragX, 0);
    ctrl.dispose();
  });

  it('closes toast on left drag AND resets drag state even when open is controlled', () => {
    const ctrl = makeController(toastController);
    let closedCount = 0;
    const raw = { open: true, placement: 'top-right', swipeThreshold: 56, onClose: () => { closedCount += 1; } };
    let p = ctrl.bind(raw);
    p.onDragStart({ button: 0, buttons: 1, pointerType: 'mouse', clientX: 200, clientY: 50, pointerId: 1 });
    p = ctrl.bind(raw);
    p.onDragMove({ buttons: 1, pointerType: 'mouse', clientX: 120, clientY: 50, pointerId: 1 });
    p = ctrl.bind(raw);
    p.onDragEnd({ pointerId: 1 });
    p = ctrl.bind(raw);
    assert.strictEqual(closedCount, 1, 'left drag beyond threshold must trigger onClose');
    assert.strictEqual(p.isDragging, false);
    assert.strictEqual(p.dragX, 0);
    ctrl.dispose();
  });

  it('buildFloatingRegions computes expanded stack offsets from activeMeasured (excluding dismissing items)', () => {
    const regions = buildFloatingRegions({
      items: [
        { id: 'd1', placement: 'top-right' },
        { id: 'a1', placement: 'top-right' },
        { id: 'a2', placement: 'top-right' },
      ],
      dismissingMap: { d1: true },
      hoveredByPlacement: { 'top-right': true },
      heights: { d1: 200, a1: 60, a2: 60 },
      gapPx: 10,
    });
    assert.strictEqual(regions.length, 1);
    const a1 = regions[0].cards.find((c) => c.entry.id === 'a1');
    const a2 = regions[0].cards.find((c) => c.entry.id === 'a2');
    assert.strictEqual(a1.offsetY, 0, 'first active card must be at offsetY 0');
    assert.strictEqual(a2.offsetY, 70, 'second active card must use a1 height (60 + 10), not dismissing d1 height (200)');
  });

  it('toast() global singleton appends multiple toasts, supports dismiss/onDismiss/onAutoClose, and feeds toasterController', async () => {
    toast.dismissAll();
    let manualClosed = '';
    let autoClosed = '';
    const ctrl = makeController(toasterController);
    let p = ctrl.bind({ placement: 'top-right', visibleToasts: 3 });
    assert.strictEqual(p.regions.length, 0);

    toast.success('First toast', { id: 's-1', duration: 0, onDismiss: (e) => { manualClosed = e.id; } });
    toast.info('Second toast', { id: 's-2', duration: 0 });
    toast.warning('Third toast', { id: 's-3', duration: 0 });
    toast.error('Fourth toast', { id: 's-4', duration: 35, onAutoClose: (e) => { autoClosed = e.id; } });

    p = ctrl.bind({ placement: 'top-right', visibleToasts: 3 });
    assert.strictEqual(p.regions.length, 1);
    assert.strictEqual(p.regions[0].activeCount, 4, 'all 4 triggered toasts must be appended in queue');
    assert.strictEqual(p.regions[0].hiddenCount, 1, 'with visibleToasts=3, 1 card is behind deck');
    assert.strictEqual(p.regions[0].expanded, false);

    // Hover expands all cards so user can navigate through the full list
    p.onRegionEnter('top-right');
    p = ctrl.bind({ placement: 'top-right', visibleToasts: 3 });
    assert.strictEqual(p.regions[0].expanded, true, 'hovering region expands deck into full list');

    // Leave resumes timers so s-4 auto-closes
    p.onRegionLeave('top-right');
    await new Promise((r) => setTimeout(r, 80));
    assert.strictEqual(autoClosed, 's-4', 'onAutoClose must fire on timer expiry');

    // Manual swipe-left dismiss passes direction and triggers onDismiss
    p = ctrl.bind({ placement: 'top-right', visibleToasts: 3 });
    p.onToastDismiss({ id: 's-1', direction: 'left' });
    p = ctrl.bind({ placement: 'top-right', visibleToasts: 3 });
    assert.strictEqual(manualClosed, 's-1', 'onDismiss must fire on manual dismiss');
    const dismissingCard = p.regions[0].cards.find((c) => c.entry.id === 's-1');
    assert.ok(dismissingCard.style.transform.includes('-120%'), 'left swipe exit must slide out left (-120%)');

    ctrl.dispose();
    toast.dismissAll();
  });

  it('keeps expanded list locked when pointer leaves viewport mid-drag and unlocks after drag ends', () => {
    const isolated = createOverlayController({ defaultPlacement: 'top-right', defaultDuration: 0 });
    const toaster = makeController(toasterController);
    const cardCtrl = makeController(toastController);
    isolated.info('Card 1', { id: 'lock-1' });
    isolated.success('Card 2', { id: 'lock-2' });

    let tp = toaster.bind({ controller: isolated });
    tp.onRegionEnter('top-right');
    tp = toaster.bind({ controller: isolated });
    assert.strictEqual(tp.regions[0].expanded, true);

    // Start dragging Card 2 (wired explicitly from Toast -> Toaster, zero global side-channel)
    let cp = cardCtrl.bind({ id: 'lock-2', placement: 'inline', draggable: true, onDragStateChange: (d) => tp.onToastDragChange(d) });
    cp.onDragStart({ button: 0, buttons: 1, pointerType: 'mouse', clientX: 200, clientY: 120, pointerId: 1 });

    // Mouse leaves region mid-drag -> expanded MUST remain locked true!
    tp.onRegionLeave('top-right');
    tp = toaster.bind({ controller: isolated });
    assert.strictEqual(tp.regions[0].expanded, true, 'expanded list must stay locked while dragging a toast');

    // End drag (cancel/snap-back) -> now region collapses cleanly
    cp = cardCtrl.bind({ id: 'lock-2', placement: 'inline', draggable: true, onDragStateChange: (d) => tp.onToastDragChange(d) });
    cp.onDragEnd({ pointerId: 1 });
    tp = toaster.bind({ controller: isolated });
    assert.strictEqual(tp.regions[0].expanded, false, 'expanded list unlocks once drag ends');

    cardCtrl.dispose();
    toaster.dispose();
    isolated.dispose();
  });

  it('isolates drag lock across multiple Toaster instances and releases lock if Toast disposes mid-drag (EC-1, EC-2)', () => {
    const overlayA = createOverlayController({ defaultPlacement: 'top-right', defaultDuration: 0 });
    const overlayB = createOverlayController({ defaultPlacement: 'bottom-left', defaultDuration: 0 });
    const toasterA = makeController(toasterController);
    const toasterB = makeController(toasterController);
    const cardA = makeController(toastController);
    overlayA.info('A1', { id: 'a-1' });
    overlayA.info('A2', { id: 'a-2' });
    overlayB.info('B1', { id: 'b-1' });
    overlayB.info('B2', { id: 'b-2' });

    let tpA = toasterA.bind({ controller: overlayA });
    let tpB = toasterB.bind({ controller: overlayB });
    tpA.onRegionEnter('top-right');
    tpB.onRegionEnter('bottom-left');
    tpA = toasterA.bind({ controller: overlayA });
    tpB = toasterB.bind({ controller: overlayB });

    const cpA = cardA.bind({ id: 'a-1', placement: 'inline', draggable: true, onDragStateChange: (d) => tpA.onToastDragChange(d) });
    cpA.onDragStart({ button: 0, buttons: 1, pointerType: 'mouse', clientX: 100, clientY: 100, pointerId: 7 });

    // Both pointers leave: Toaster A stays locked, Toaster B collapses independently
    tpA.onRegionLeave('top-right');
    tpB.onRegionLeave('bottom-left');
    tpA = toasterA.bind({ controller: overlayA });
    tpB = toasterB.bind({ controller: overlayB });
    assert.strictEqual(tpA.regions[0].expanded, true, 'Toaster A stays locked while its toast is dragged');
    assert.strictEqual(tpB.regions[0].expanded, false, 'Toaster B must not be affected by drag in Toaster A');

    // Dispose Toast mid-drag releases lock on Toaster A cleanly (EC-1)
    cardA.dispose();
    tpA = toasterA.bind({ controller: overlayA });
    assert.strictEqual(tpA.regions[0].expanded, false, 'disposing Toast mid-drag unlocks Toaster A');

    toasterA.dispose();
    toasterB.dispose();
    overlayA.dispose();
    overlayB.dispose();
  });

  it('starts collapsed when new toasts are triggered after previous toasts were cleared while hovered/focused', () => {
    const isolated = createOverlayController({ defaultPlacement: 'top-right', defaultDuration: 0 });
    const toaster = makeController(toasterController);
    isolated.info('Old 1', { id: 'old-1' });
    isolated.success('Old 2', { id: 'old-2' });

    let tp = toaster.bind({ controller: isolated });
    tp.onRegionEnter('top-right');
    tp.onRegionFocus('top-right');
    tp = toaster.bind({ controller: isolated });
    assert.strictEqual(tp.regions[0].expanded, true);

    // Clear all while hovered/focused (region unmounts, so mouseleave/blur never fire)
    tp.onDismissAll();

    // Trigger 2 fresh toasts -> MUST start collapsed, NOT expanded!
    isolated.info('New 1', { id: 'new-1' });
    isolated.warning('New 2', { id: 'new-2' });
    tp = toaster.bind({ controller: isolated });
    assert.strictEqual(tp.regions[0].activeCount, 2);
    assert.strictEqual(tp.regions[0].expanded, false, 'fresh multi-toast trigger must start collapsed until hovered/focused');

    // Expand via focus/hover, then collapseAll (click outside) -> collapses cleanly
    tp.onRegionFocus('top-right');
    tp = toaster.bind({ controller: isolated });
    assert.strictEqual(tp.regions[0].expanded, true);
    toaster.state.__toasterHost.collapseAll();
    tp = toaster.bind({ controller: isolated });
    assert.strictEqual(tp.regions[0].expanded, false, 'collapseAll (click outside) must collapse expanded list');

    toaster.dispose();
    isolated.dispose();
  });
});
