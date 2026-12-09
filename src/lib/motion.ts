export function prefersMotion() {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('motion');
}
