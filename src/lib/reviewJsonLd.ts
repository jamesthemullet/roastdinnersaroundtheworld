export interface ReviewPost {
  title: string;
  date: string;
  customfields: {
    country: string;
    rating: number;
  };
  image?: string;
}

export function buildReviewJsonLd(post: ReviewPost) {
  return {
    "@context": "https://schema.org",
    "@type": "Review",
    itemReviewed: {
      "@type": "Restaurant",
      name: post.title,
      servesCuisine: "Roast Dinner",
      address: {
        "@type": "PostalAddress",
        addressCountry: post.customfields.country,
      },
    },
    reviewRating: {
      "@type": "Rating",
      ratingValue: post.customfields.rating,
      bestRating: 10,
      worstRating: 0,
    },
    author: {
      "@type": "Organization",
      name: "Roast Dinners Around the World",
    },
    datePublished: post.date,
    ...(post.image && { image: post.image }),
  };
}
