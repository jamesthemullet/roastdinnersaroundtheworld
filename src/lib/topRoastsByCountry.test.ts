import { describe, expect, it } from "vitest";
import { getTopRoastsByCountry, type RankedRoastPost } from "./topRoastsByCountry";

const post = (slug: string, country: string, rating: number): RankedRoastPost => ({
  slug,
  title: slug,
  customfields: { country, rating },
});

describe("getTopRoastsByCountry", () => {
  it("returns only posts from the given country", () => {
    const posts = [post("lisbon-carvery", "Portugal", 8), post("paris-bistro", "France", 9)];

    expect(getTopRoastsByCountry(posts, "Portugal")).toEqual([
      post("lisbon-carvery", "Portugal", 8),
    ]);
  });

  it("orders results by rating, highest first", () => {
    const posts = [
      post("porto-grill", "Portugal", 6),
      post("lisbon-carvery", "Portugal", 9),
      post("faro-carvery", "Portugal", 7),
    ];

    expect(getTopRoastsByCountry(posts, "Portugal")).toEqual([
      post("lisbon-carvery", "Portugal", 9),
      post("faro-carvery", "Portugal", 7),
      post("porto-grill", "Portugal", 6),
    ]);
  });

  it("limits the results to the given count", () => {
    const posts = [
      post("porto-grill", "Portugal", 6),
      post("lisbon-carvery", "Portugal", 9),
      post("faro-carvery", "Portugal", 7),
    ];

    expect(getTopRoastsByCountry(posts, "Portugal", 2)).toEqual([
      post("lisbon-carvery", "Portugal", 9),
      post("faro-carvery", "Portugal", 7),
    ]);
  });

  it("defaults to a limit of 5", () => {
    const posts = Array.from({ length: 6 }, (_, i) => post(`roast-${i}`, "Portugal", i));

    expect(getTopRoastsByCountry(posts, "Portugal")).toHaveLength(5);
  });

  it("returns an empty array when no posts match the country", () => {
    const posts = [post("paris-bistro", "France", 9)];

    expect(getTopRoastsByCountry(posts, "Portugal")).toEqual([]);
  });

  it("does not mutate the input array", () => {
    const posts = [post("porto-grill", "Portugal", 6), post("lisbon-carvery", "Portugal", 9)];
    const original = [...posts];

    getTopRoastsByCountry(posts, "Portugal");

    expect(posts).toEqual(original);
  });
});
