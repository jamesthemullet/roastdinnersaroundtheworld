import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchGraphQL } from "./api";

const response = (ok: boolean, body: unknown, status = ok ? 200 : 400) => ({
  ok,
  status,
  text: () => Promise.resolve(typeof body === "string" ? body : JSON.stringify(body)),
});

const mockFetch = (ok: boolean, body: unknown, status?: number) => {
  const spy = vi.fn().mockResolvedValue(response(ok, body, status));
  vi.stubGlobal("fetch", spy);
  return spy;
};

const html = "<!DOCTYPE html><html><body>Just a moment...</body></html>";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchGraphQL", () => {
  it("returns json.data on a successful response", async () => {
    mockFetch(true, { data: { posts: { nodes: [] } } });
    const result = await fetchGraphQL("query { posts { nodes { slug } } }");
    expect(result).toEqual({ posts: { nodes: [] } });
  });

  it("sends the query and variables as JSON in the request body", async () => {
    const fetchSpy = mockFetch(true, { data: {} });
    await fetchGraphQL("query Foo { foo }", { id: "42" });
    const body = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(body).toEqual({ query: "query Foo { foo }", variables: { id: "42" } });
  });

  it("defaults variables to an empty object when not provided", async () => {
    const fetchSpy = mockFetch(true, { data: {} });
    await fetchGraphQL("query Foo { foo }");
    const body = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(body.variables).toEqual({});
  });

  it("throws when response.ok is false", async () => {
    const fetchSpy = mockFetch(false, { errors: [{ message: "Not found" }] });
    await expect(fetchGraphQL("query { foo }")).rejects.toThrow("GraphQL Error");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("throws when response.ok is true but json.errors is present", async () => {
    const fetchSpy = mockFetch(true, { errors: [{ message: "Field does not exist" }] });
    await expect(fetchGraphQL("query { foo }")).rejects.toThrow("GraphQL Error");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("retries when the body is HTML, then returns data once JSON arrives", async () => {
    const fetchSpy = vi
      .fn()
      .mockResolvedValueOnce(response(true, html))
      .mockResolvedValueOnce(response(true, { data: { ok: 1 } }));
    vi.stubGlobal("fetch", fetchSpy);
    const result = await fetchGraphQL("query { ok }", {}, { retryDelayMs: 0 });
    expect(result).toEqual({ ok: 1 });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("retries on a 503 with a JSON body", async () => {
    const fetchSpy = vi
      .fn()
      .mockResolvedValueOnce(response(false, { errors: ["busy"] }, 503))
      .mockResolvedValueOnce(response(true, { data: { ok: 1 } }));
    vi.stubGlobal("fetch", fetchSpy);
    await expect(fetchGraphQL("query { ok }", {}, { retryDelayMs: 0 })).resolves.toEqual({ ok: 1 });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("gives up with a clear error after the retries run out on HTML", async () => {
    const fetchSpy = mockFetch(false, html, 403);
    await expect(fetchGraphQL("query { foo }", {}, { retryDelayMs: 0 })).rejects.toThrow(
      /non-JSON response \(status 403\) after 3 attempts: <!DOCTYPE html>/
    );
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });
});
