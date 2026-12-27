import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AdminPanel from "./AdminPanel";

const mockUseAuthorized = vi.fn();
vi.mock("@/app/(dashboard)/hooks/useAuthorized", () => ({
  default: () => mockUseAuthorized(),
}));

vi.mock("@/components/Settings/AdminSettings/UISettings/UISettings", () => ({
  default: () => <div>UI Settings</div>,
}));
vi.mock("@/components/Settings/AdminSettings/UISettings/TeamAdminEditableFieldsSettings", () => ({
  default: () => <div>Team Admin Editable Fields</div>,
}));
vi.mock("@/components/Settings/AdminSettings/UserBannerSettings/UserBannerSettings", () => ({
  default: () => <div>User Banner Settings</div>,
}));
vi.mock("@/components/Settings/AdminSettings/LoggingSettings/LoggingSettings", () => ({
  default: () => <div>Logging Settings</div>,
}));
vi.mock("@/components/Settings/AdminSettings/PluginSettings/PluginSettings", () => ({
  default: () => <div>Plugin Settings</div>,
}));
vi.mock("@/components/Settings/AdminSettings/WebSearchInterceptionSettings/WebSearchInterceptionSettings", () => ({
  default: () => <div>Web Search Interception</div>,
}));
vi.mock("@/components/lens/LensExclusions", () => ({
  LensExclusions: () => <div>Lens Exclusions</div>,
}));

describe("AdminPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuthorized.mockReturnValue({
      accessToken: "test-token",
      userId: "user-1",
      userRole: "Admin",
      isViewOnly: false,
    });
  });

  it("renders only the free admin settings tabs", () => {
    render(<AdminPanel />);

    expect(screen.getByRole("heading", { name: "Admin Settings", level: 1 })).toBeInTheDocument();
    for (const name of ["UI Settings", "Logging Settings", "Plugins", "Web Search Interception"]) {
      expect(screen.getByRole("tab", { name })).toBeInTheDocument();
    }
    for (const name of [/sso settings/i, /security settings/i, /scim/i, /vault/i, /cyberark/i]) {
      expect(screen.queryByRole("tab", { name })).not.toBeInTheDocument();
    }
  });

  it.each([
    { userRole: "Admin", isViewOnly: false, visible: true },
    { userRole: "Admin", isViewOnly: true, visible: false },
    { userRole: "Internal User", isViewOnly: false, visible: false },
  ])(
    "shows Lens Settings only to proxy admins ($userRole, read-only: $isViewOnly)",
    ({ userRole, isViewOnly, visible }) => {
      mockUseAuthorized.mockReturnValue({
        accessToken: "test-token",
        userId: "user-1",
        userRole,
        isViewOnly,
      });
      render(<AdminPanel />);
      if (visible) {
        expect(screen.getByRole("tab", { name: "Lens Settings" })).toBeVisible();
      } else {
        expect(screen.queryByRole("tab", { name: "Lens Settings" })).not.toBeInTheDocument();
      }
    },
  );
});
