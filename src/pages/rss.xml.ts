import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { fetchGraphQL } from "../lib/api";
import LATEST_POSTS_QUERY from "../lib/graphql/queries/latestPosts";
import { buildFeedItems, FEED_DESCRIPTION, FEED_TITLE, type FeedPost } from "../lib/rssFeed";

const FEED_SIZE = 20;

export const GET: APIRoute = async (context) => {
  const { posts } = await fetchGraphQL<{ posts: { nodes: FeedPost[] } }>(LATEST_POSTS_QUERY, {
    first: FEED_SIZE,
  });

  return rss({
    title: FEED_TITLE,
    description: FEED_DESCRIPTION,
    site: context.site ?? context.url.origin,
    items: buildFeedItems(posts?.nodes ?? []),
    customData: "<language>en-gb</language>",
  });
};
