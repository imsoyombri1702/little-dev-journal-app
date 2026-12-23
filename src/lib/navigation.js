export function normalizePathname(rawPathname) {
  return rawPathname.replace(/\/+$/, "") || "/";
}

export function handleClientNavClick(event, to, onNavigate) {
  if (
    !onNavigate ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  event.preventDefault();
  onNavigate(to);
}
