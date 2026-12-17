import { describe, expect, it } from "vitest";
import { buildReviewJsonLd, type ReviewPost } from "./reviewJsonLd";

const post = (overrides: Partial<ReviewPost> = {}): ReviewPost => ({
  title: "Beef London",
  date: "2023-06-01T00:00:00",
  customfields: { country: "UK", rating: 8 },
  ...overrides,
});

describe("buildReviewJsonLd", () => {
  it("describes the reviewed restaurant from the post title and country", () => {
    const jsonLd = buildReviewJsonLd(post());

    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("Review");
    expect(jsonLd.itemReviewed).toEqual({
      "@type": "Restaurant",
      name: "Beef London",
      servesCuisine: "Roast Dinner",
      address: { "@type": "PostalAddress", addressCountry: "UK" },
    });
  });

  it("carries the rating on a 0-10 scale", () => {
    const jsonLd = buildReviewJsonLd(post({ customfields: { country: "UK", rating: 8 } }));

    expect(jsonLd.reviewRating).toEqual({
      "@type": "Rating",
      ratingValue: 8,
      bestRating: 10,
      worstRating: 0,
    });
  });

  it("attributes the review to the site", () => {
    const jsonLd = buildReviewJsonLd(post());

    expect(jsonLd.author).toEqual({
      "@type": "Organization",
      name: "Roast Dinners Around the World",
    });
  });

  it("includes the post date as datePublished", () => {
    const jsonLd = buildReviewJsonLd(post({ date: "2023-06-01T00:00:00" }));

    expect(jsonLd.datePublished).toBe("2023-06-01T00:00:00");
  });

  it("includes an image when one is given", () => {
    const jsonLd = buildReviewJsonLd(post({ image: "https://example.com/beef-london.jpg" }));

    expect(jsonLd.image).toBe("https://example.com/beef-london.jpg");
  });

  it("omits image when none is given", () => {
    const jsonLd = buildReviewJsonLd(post());

    expect(jsonLd).not.toHaveProperty("image");
  });
});
