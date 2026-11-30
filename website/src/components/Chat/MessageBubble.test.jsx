import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import MessageBubble from "./MessageBubble";

describe("message rendering", () => {
  for (const role of ["user", "assistant"]) {
    it(`does not create executable HTML from ${role} messages`, () => {
      const { container } = render(<MessageBubble message={{ role, content: '<img src=x onerror="alert(1)"><script>alert(1)</script>Safe text' }} />);
      expect(container.querySelector("img")).toBeNull();
      expect(container.querySelector("script")).toBeNull();
      expect(container.querySelector("[onerror]")).toBeNull();
      expect(screen.getByText(/Safe text/)).toBeInTheDocument();
    });
  }
  it("keeps emphasis and inline code", () => {
    const { container } = render(<MessageBubble message={{ role: "assistant", content: "**Strong text** and `inline()`" }} />);
    expect(container.querySelector("strong")).toHaveTextContent("Strong text");
    expect(container.querySelector("code.inline-code")).toHaveTextContent("inline()");
  });
  it("rejects executable link protocols", () => {
    const { container } = render(<MessageBubble message={{ role: "assistant", content: "[click](javascript:alert%281%29)" }} />);
    for (const link of container.querySelectorAll("a")) expect(link.getAttribute("href") || "").not.toMatch(/^javascript:/i);
  });
  it("keeps fenced HTML code inert", () => {
    const { container } = render(<MessageBubble message={{ role: "assistant", content: '```html\n<img src=x onerror="alert(1)">\n```' }} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("code")).toHaveTextContent("<img src=x");
  });
});
