const ALL_SLUGS_QUERY = `
  query AllSlugs {
    posts(first: 100) {
      nodes {
        slug
      }
    }
  }
`;

export default ALL_SLUGS_QUERY;
