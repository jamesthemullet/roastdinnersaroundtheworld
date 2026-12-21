import SINGLE_POST_QUERY from "./graphql/queries/singlePost";
import { WP_HOST } from "./wpHost";

interface GraphQLResponse<T> {
  data: T;
  errors?: unknown;
}

export interface SinglePost {
  title: string;
  content: string;
  featuredImage?: {
    node: {
      sourceUrl: string;
      mediaDetails?: {
        height: number;
        width: number;
      };
    };
  };
  seo: {
    opengraphDescription: string;
    opengraphImage?: {
      sourceUrl: string;
    };
  };
}

interface SinglePostResponse {
  page: SinglePost;
}

interface FetchGraphQLOptions {
  /** Extra attempts after the first when WordPress sends a non-JSON body or a 429/5xx. */
  retries?: number;
  /** Wait before the first retry; doubles on each later retry. */
  retryDelayMs?: number;
}

const isRetryableStatus = (status: number) => status === 429 || status >= 500;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchGraphQL<T = unknown>(
  query: string,
  variables: Record<string, unknown> = {},
  { retries = 2, retryDelayMs = 1000 }: FetchGraphQLOptions = {}
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(`${WP_HOST}/graphql`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
    });

    // Read as text first: WordPress (or a proxy in front of it) sometimes
    // answers with an HTML error/challenge page, which used to crash the
    // build with "Unexpected token '<'".
    const text = await response.text();
    let json: GraphQLResponse<T> | undefined;
    try {
      json = JSON.parse(text);
    } catch {
      json = undefined;
    }

    if (json === undefined || isRetryableStatus(response.status)) {
      if (attempt < retries) {
        await sleep(retryDelayMs * 2 ** attempt);
        continue;
      }
      if (json === undefined) {
        throw new Error(
          `GraphQL Error: non-JSON response (status ${response.status}) after ${attempt + 1} attempts: ${text.slice(0, 200)}`
        );
      }
    }

    if (!response.ok || json.errors) {
      throw new Error(`GraphQL Error: ${JSON.stringify(json.errors)}`);
    }

    return json.data;
  }
}

export async function fetchSinglePost(id: string): Promise<SinglePost> {
  try {
    const { page } = await fetchGraphQL<SinglePostResponse>(SINGLE_POST_QUERY, { id });
    return page;
  } catch (error) {
    console.error("Error fetching GraphQL data:", error);
    throw error;
  }
}
