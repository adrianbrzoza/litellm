import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LogsPage from "./page";
import { renderWithProviders } from "../../../../tests/test-utils";

const { useAuthorizedMock } = vi.hoisted(() => ({
  useAuthorizedMock: vi.fn(),
}));

vi.mock("@/app/(dashboard)/hooks/useAuthorized", () => ({
  default: useAuthorizedMock,
}));

vi.mock("@/components/logs/request/RequestLogsPanel", () => ({
  default: function RequestLogsPanelMock({ isActive }: { isActive: boolean }) {
    return <div data-testid="request-logs-panel">{isActive ? "active" : "inactive"}</div>;
  },
}));

const defaultProps = {
  accessToken: "test-token",
  token: "test-token",
  userRole: "Admin",
  userId: "user-1",
};

describe("LogsPage", () => {
  beforeEach(() => {
    useAuthorizedMock.mockReturnValue(defaultProps);
  });

  it("renders the request logs panel without the paid audit or deleted-resource tabs", () => {
    renderWithProviders(<LogsPage />);

    expect(screen.getByRole("heading", { level: 1, name: "Logs" })).toBeVisible();
    expect(screen.getByTestId("request-logs-panel")).toHaveTextContent("active");
    for (const label of ["Audit Logs", "Deleted Keys", "Deleted Teams"]) {
      expect(screen.queryByRole("tab", { name: label })).not.toBeInTheDocument();
    }
  });

  it("shows a loading spinner when credentials are not yet resolved", () => {
    useAuthorizedMock.mockReturnValue({ ...defaultProps, accessToken: null });
    renderWithProviders(<LogsPage />);

    expect(screen.getByRole("status", { name: "Loading" })).toHaveAttribute("aria-busy", "true");
  });
});
