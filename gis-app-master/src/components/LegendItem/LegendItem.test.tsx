import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LegendItem from "./LegendItem";
import { LegendShape, LegendTone } from "./types";

describe("LegendItem", () => {
  it("shows the label with a round dot of its tone, and no inline style", () => {
    const { container } = render(<LegendItem tone={LegendTone.Critical} label="Not Successful" />);
    const dot = container.querySelector("span")!;
    expect(screen.getByText("Not Successful")).toBeTruthy();
    expect(dot.dataset.tone).toBe("critical");
    expect(dot.dataset.shape).toBe("circle");
    expect(dot.getAttribute("style")).toBeNull();
  });

  it("draws a diamond when asked", () => {
    const { container } = render(<LegendItem tone={LegendTone.Good} label="Successful" shape={LegendShape.Diamond} />);
    expect(container.querySelector("span")!.dataset.shape).toBe("diamond");
  });
});
