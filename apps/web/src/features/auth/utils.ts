export function validateNextDestination(next: string | null | undefined): string {
  const fallback = '/demo';

  if (!next || typeof next !== 'string') {
    return fallback;
  }

  // Reject absolute URLs or protocol relative URLs, or anything with domain
  if (next.includes('://') || next.startsWith('//') || next.includes('\\')) {
    return fallback;
  }

  // Ensure it starts with a forward slash
  if (!next.startsWith('/')) {
    return fallback;
  }

  // Allow list for exact paths
  if (next === '/demo' || next === '/check') {
    return next;
  }

  // Allow list for dynamic paths
  // Matches /cases/<alphanumeric-with-dashes-or-underscores>
  const casesRegex = /^\/cases\/[a-zA-Z0-9_-]+$/;
  if (casesRegex.test(next)) {
    return next;
  }

  return fallback;
}
