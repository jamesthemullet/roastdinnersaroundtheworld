export interface RankedRoastPost {
  slug: string;
  title: string;
  customfields: {
    rating: number;
    country: string;
  };
}

export function getTopRoastsByCountry(
  posts: RankedRoastPost[],
  country: string,
  limit = 5
): RankedRoastPost[] {
  return posts
    .filter((post) => post.customfields.country === country)
    .sort((a, b) => b.customfields.rating - a.customfields.rating)
    .slice(0, limit);
}
