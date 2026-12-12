const LATEST_POSTS_QUERY = `
  query LatestPosts($first: Int!) {
    posts(first: $first, where: { orderby: { field: DATE, order: DESC } }) {
      nodes {
        title
        slug
        date
        excerpt
      }
    }
  }
`;

export default LATEST_POSTS_QUERY;
