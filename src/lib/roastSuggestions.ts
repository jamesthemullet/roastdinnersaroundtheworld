export interface SuggestablePost {
  slug: string;
}

export const MAX_SUGGESTION_HISTORY = 5;

export function suggestRoast<T extends SuggestablePost>(
  posts: T[],
  excludeSlugs: string[] = []
): T | undefined {
  const candidates = posts.filter((post) => !excludeSlugs.includes(post.slug));
  const pool = candidates.length > 0 ? candidates : posts;

  if (pool.length === 0) {
    return undefined;
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

export function addToSuggestionHistory(
  history: string[],
  slug: string,
  maxSize: number = MAX_SUGGESTION_HISTORY
): string[] {
  const deduped = history.filter((existingSlug) => existingSlug !== slug);
  return [...deduped, slug].slice(-maxSize);
}
