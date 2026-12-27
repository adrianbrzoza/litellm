import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, renderWithProviders, screen } from "../../../tests/test-utils";
import { ModelMaxBudgetEditor, type ModelMaxBudget } from "./ModelMaxBudgetEditor";

const renderEditor = (value: ModelMaxBudget = {}) =>
  renderWithProviders(
    <ModelMaxBudgetEditor value={value} onChange={vi.fn()} availableModels={["gpt-4o", "claude-opus-4-8"]} />,
  );

const addButton = () => screen.getByRole("button", { name: /Add Model Budget/i });

describe("ModelMaxBudgetEditor", () => {
  it("leaves every control usable", () => {
    renderEditor({ "gpt-4o": { budget_limit: 5, time_period: "30d" } });

    expect(screen.getByPlaceholderText("Max Budget")).toBeEnabled();
    expect(addButton()).toBeEnabled();
  });

  it("leaves the empty state usable", () => {
    renderEditor();

    expect(addButton()).toBeEnabled();
  });

  it("stores a typed pattern that matches no listed model as one budget entry", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <ModelMaxBudgetEditor value={{}} onChange={onChange} availableModels={["gpt-4o", "claude-opus-4-8"]} />,
    );

    await user.click(addButton());
    await user.type(screen.getByPlaceholderText("Select model"), "claude-opus*");
    await user.click(await screen.findByRole("option", { name: /claude-opus\*/ }));
    fireEvent.change(screen.getByPlaceholderText("Max Budget"), { target: { value: "10" } });

    expect(onChange).toHaveBeenLastCalledWith({ "claude-opus*": { budget_limit: 10, time_period: "30d" } });
  });
});
