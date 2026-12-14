import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import RoastSuggestion from "./roastSuggestion";

const post = (slug: string, country: string) => ({
  slug,
  title: slug,
  customfields: { country },
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("RoastSuggestion", () => {
  it("renders nothing to suggest when there are no posts", () => {
    render(<RoastSuggestion posts={[]} />);
    expect(screen.getByText(/no roasts to suggest/i)).toBeInTheDocument();
  });

  it("suggests a roast with a link to its post", () => {
    const posts = [post("lisbon-carvery", "Portugal")];
    render(<RoastSuggestion posts={posts} />);

    const link = screen.getByRole("link", { name: "lisbon-carvery" });
    expect(link).toHaveAttribute("href", "/lisbon-carvery");
    expect(screen.getByText(/Portugal/)).toBeInTheDocument();
  });

  it("never repeats the current suggestion when rolling again while another exists", async () => {
    const posts = [post("lisbon-carvery", "Portugal"), post("porto-grill", "Portugal")];
    vi.spyOn(Math, "random").mockReturnValue(0);
    render(<RoastSuggestion posts={posts} />);

    expect(screen.getByRole("link", { name: "lisbon-carvery" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /show me another/i }));

    expect(screen.getByRole("link", { name: "porto-grill" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "lisbon-carvery" })).not.toBeInTheDocument();
  });

  it("falls back to repeating the only roast when it is the sole post", async () => {
    const posts = [post("lisbon-carvery", "Portugal")];
    render(<RoastSuggestion posts={posts} />);

    await userEvent.click(screen.getByRole("button", { name: /show me another/i }));

    expect(screen.getByRole("link", { name: "lisbon-carvery" })).toBeInTheDocument();
  });
});
