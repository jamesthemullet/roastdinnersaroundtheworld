import { useState } from "react";
import { addToSuggestionHistory, suggestRoast } from "../../lib/roastSuggestions";

export interface SuggestablePost {
  slug: string;
  title: string;
  customfields: {
    country: string;
  };
}

interface RoastSuggestionState {
  suggestion: SuggestablePost | undefined;
  history: string[];
}

const pickFirst = (posts: SuggestablePost[]): RoastSuggestionState => {
  const suggestion = suggestRoast(posts);
  return { suggestion, history: suggestion ? [suggestion.slug] : [] };
};

const RoastSuggestion = ({ posts }: { posts: SuggestablePost[] }) => {
  const [{ suggestion }, setState] = useState<RoastSuggestionState>(() => pickFirst(posts));

  const rollAgain = () => {
    setState((prev) => {
      const next = suggestRoast(posts, prev.history);
      if (!next) return prev;
      return { suggestion: next, history: addToSuggestionHistory(prev.history, next.slug) };
    });
  };

  if (!suggestion) {
    return <p className="roast-suggestion">No roasts to suggest yet — check back soon.</p>;
  }

  return (
    <div className="roast-suggestion">
      <p className="roast-suggestion__pick">
        How about <a href={`/${suggestion.slug}`}>{suggestion.title}</a> in{" "}
        {suggestion.customfields.country}?
      </p>
      <button type="button" onClick={rollAgain}>
        Show me another
      </button>
    </div>
  );
};

export default RoastSuggestion;
