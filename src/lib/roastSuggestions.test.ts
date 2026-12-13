import { afterEach, describe, expect, it, vi } from "vitest";
import { addToSuggestionHistory, suggestRoast } from "./roastSuggestions";

const post = (slug: string) => ({ slug, title: slug });

describe("suggestRoast", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns undefined when there are no posts", () => {
    expect(suggestRoast([])).toBeUndefined();
  });

  it("returns the only post when there is nothing to exclude", () => {
    const only = post("lisbon-carvery");

    expect(suggestRoast([only])).toEqual(only);
  });

  it("never returns an excluded slug while another candidate exists", () => {
    const excluded = post("lisbon-carvery");
    const remaining = post("porto-grill");

    expect(suggestRoast([excluded, remaining], ["lisbon-carvery"])).toEqual(remaining);
  });

  it("falls back to the full list when every post is excluded", () => {
    const only = post("lisbon-carvery");

    expect(suggestRoast([only], ["lisbon-carvery"])).toEqual(only);
  });

  it("picks the post at the random index within the filtered pool", () => {
    const posts = [post("a"), post("b"), post("c")];
    vi.spyOn(Math, "random").mockReturnValue(0.5);

    expect(suggestRoast(posts)).toEqual(post("b"));
  });
});

describe("addToSuggestionHistory", () => {
  it("adds a slug to an empty history", () => {
    expect(addToSuggestionHistory([], "lisbon-carvery")).toEqual(["lisbon-carvery"]);
  });

  it("moves an already-present slug to the end instead of duplicating it", () => {
    const history = ["porto-grill", "lisbon-carvery"];

    expect(addToSuggestionHistory(history, "porto-grill")).toEqual([
      "lisbon-carvery",
      "porto-grill",
    ]);
  });

  it("caps the history at the default max size, dropping the oldest entries", () => {
    const history = ["a", "b", "c", "d", "e"];

    expect(addToSuggestionHistory(history, "f")).toEqual(["b", "c", "d", "e", "f"]);
  });

  it("respects a custom max size", () => {
    const history = ["a", "b"];

    expect(addToSuggestionHistory(history, "c", 2)).toEqual(["b", "c"]);
  });
});
