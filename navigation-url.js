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
