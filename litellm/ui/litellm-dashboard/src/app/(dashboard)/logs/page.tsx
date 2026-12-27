"use client";

import { useTranslation } from "react-i18next";
import { Activity } from "lucide-react";
import useAuthorized from "@/app/(dashboard)/hooks/useAuthorized";
import RequestLogsPanel from "@/components/logs/request/RequestLogsPanel";
import { PageContent } from "@/components/shared/Page";
import { PageHeader, PageHeaderTitle, PageHeaderDescription } from "@/components/shared/PageHeader";
import { UiLoadingSpinner } from "@/components/ui/ui-loading-spinner";

export default function LogsPage() {
  const { t } = useTranslation();
  const { accessToken, userRole, userId, token } = useAuthorized();

  const credentialsPending = !accessToken || !token;
  const identityPending = !userRole || !userId;

  if (credentialsPending || identityPending) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={t("logs.page.loading")}
        className="flex h-64 items-center justify-center"
      >
        <UiLoadingSpinner className="size-8 text-primary" />
      </div>
    );
  }

  return (
    <PageContent>
      <PageHeader>
        <PageHeaderTitle>
          <Activity />
          {t("shell.nav.items.logs")}
        </PageHeaderTitle>
        <PageHeaderDescription>{t("logs.page.description")}</PageHeaderDescription>
      </PageHeader>
      <RequestLogsPanel accessToken={accessToken} token={token} userRole={userRole} userID={userId} isActive={true} />
    </PageContent>
  );
}
