// Keep return context on this history entry so reload and Back can reuse it.
function consumeNavigationParams(...keys) {
  const url = new URL(location.href);
  const saved = { ...history.state?.navigationParams };
  for (const key of keys) {
    if (!url.searchParams.has(key)) continue;
    saved[key] = url.searchParams.get(key);
    url.searchParams.delete(key);
  }
  if (url.href !== location.href) {
    history.replaceState({ ...history.state, navigationParams: saved }, '', url);
  }
  return new URLSearchParams(saved);
}

// Smooth the desktop wheel-to-horizontal conversion while leaving native gestures alone.
function enableHorizontalWheel(scroller, mobile, reduced, onWheel = () => {}) {
  let frame = 0;
  let target = 0;
  let lastTime = 0;

  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function advance(time) {
    target = Math.min(target, Math.max(0, scroller.scrollWidth - scroller.clientWidth));
    const distance = target - scroller.scrollLeft;
    if (Math.abs(distance) < 1) {
      scroller.scrollTo({ left: target, behavior: 'instant' });
      frame = 0;
      return;
    }

    const elapsed = Math.max(16, time - lastTime);
    lastTime = time;
    const step = distance * (1 - Math.exp(-elapsed / 50));
    scroller.scrollTo({ left: scroller.scrollLeft + step, behavior: 'instant' });
    frame = requestAnimationFrame(advance);
  }

  scroller.addEventListener('wheel', event => {
    onWheel(event);
    if (mobile.matches || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
      cancel();
      return;
    }
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? scroller.clientWidth : 1;
    const distance = event.deltaY * scale;
    if (!distance || !event.cancelable) return;

    event.preventDefault();
    if (reduced.matches) {
      scroller.scrollBy({ left: distance, behavior: 'instant' });
      return;
    }

    target = Math.max(0, Math.min(scroller.scrollWidth - scroller.clientWidth,
      (frame ? target : scroller.scrollLeft) + distance));
    if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(advance);
    }
  }, { passive: false });

  for (const type of ['pointerdown', 'keydown', 'click']) {
    document.addEventListener(type, cancel, { capture: true });
  }
  mobile.addEventListener('change', cancel);
  reduced.addEventListener('change', cancel);
  return cancel;
}
