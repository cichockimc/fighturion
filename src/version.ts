/** The version shown on the page, e.g. "0.0.1 (a0ab62e)". */
export function formatVersion(version: string, commit?: string): string {
  return `${version} (${commit ? commit.slice(0, 7) : 'local'})`;
}
