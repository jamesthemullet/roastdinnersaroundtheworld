import { decodeHTML } from "entities";
import { cleanExcerpt } from "./text";

export type FeedPost = {
  title?: string | null;
  slug?: string | null;
  date?: string | null;
  excerpt?: string | null;
};

export const FEED_TITLE = "Roast Dinners Around the World";
export const FEED_DESCRIPTION = "Reviews and ratings of roast dinners from around the world.";

/** Strips tags and decodes entities, since the RSS library escapes the text itself. */
const toPlainText = (html: string | null | undefined): string =>
  decodeHTML((html ?? "").replace(/<[^>]*>/g, ""))
    .replace(/\s+/g, " ")
    .trim();

/** Turns WordPress posts into RSS items, newest first, skipping anything unusable. */
export function buildFeedItems(posts: FeedPost[]) {
  return posts
    .flatMap((post) => {
      const title = toPlainText(post.title);
      const pubDate = new Date(post.date ?? "");
      if (!post.slug || !title || Number.isNaN(pubDate.getTime())) return [];
      const description = cleanExcerpt(toPlainText(post.excerpt));
      return [{ title, link: `/${post.slug}/`, pubDate, ...(description && { description }) }];
    })
    .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
}
