import type { APIContext } from "astro";
import { describe, expect, test, vi } from "vitest";

vi.mock("./api", () => ({
  fetchGraphQL: vi.fn().mockResolvedValue({
    posts: {
      nodes: [
        {
          title: "Lisbon &amp; Porto",
          slug: "lisbon-and-porto",
          date: "2026-12-01T12:00:00",
          excerpt: "<p>Two roasts in Portugal […]</p>",
        },
      ],
    },
  }),
}));

import { GET } from "../pages/rss.xml";

const context = {
  site: new URL("https://www.roastdinnersaroundtheworld.com"),
  url: new URL("https://www.roastdinnersaroundtheworld.com/rss.xml"),
} as unknown as APIContext;

describe("GET /rss.xml", () => {
  test("returns an RSS feed of the latest roast dinner reviews", async () => {
    const response = await GET(context);
    const xml = await response.text();

    expect(response.headers.get("Content-Type")).toContain("xml");
    expect(xml).toContain("<title>Lisbon &amp; Porto</title>");
    expect(xml).toContain(
      "<link>https://www.roastdinnersaroundtheworld.com/lisbon-and-porto/</link>"
    );
    expect(xml).toContain("<description>Two roasts in Portugal</description>");
  });
});
