/** Resolve bundled catalog paths for <img src> (always rooted at site base). */
export function catalogAssetUrl(path?: string | null): string {
  if (!path?.trim()) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.replace(/^\//, '');
  return `/${normalized}`;
}