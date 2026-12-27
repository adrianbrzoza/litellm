import { describe, expect, it } from "vitest";
import { renderWithProviders, screen } from "../../../tests/test-utils";
import AlertThresholds from "./AlertThresholds";

const thresholds = {
  spend: { multiplier: 3, minimum_increase: 50 },
  traffic: { multiplier: 10, minimum_increase: 1000 },
  latency: { multiplier: 3, minimum_increase: 500 },
  reliability: { multiplier: 3, minimum_increase: 0.02 },
};

describe("AlertThresholds", () => {
  it("shows the configured thresholds without edit controls", () => {
    renderWithProviders(<AlertThresholds thresholds={thresholds} />);

    expect(screen.getByRole("heading", { name: "Performance alert thresholds" })).toBeInTheDocument();
    expect(screen.getByText("Spend")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit thresholds" })).not.toBeInTheDocument();
  });
});
