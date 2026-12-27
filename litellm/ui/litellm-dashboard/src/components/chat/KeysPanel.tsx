"use client";

import React from "react";
import { KeyRound } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  NUMERIC_CELL_CLASS,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/cva.config";
import i18n from "@/i18n/i18n";
import { keyListCall } from "../networking";
import { KeyResponse } from "../key_team_helpers/key_list";
import { formatExpiresUtc, isKeyExpired } from "@/utils/keyExpiryUtils";

const KEYS_QUERY_KEY = "chat-user-keys";

interface Props {
  accessToken: string;
  userId: string;
}

function maskKey(keyName: string | undefined): string {
  if (!keyName) return "sk-...";
  if (keyName.length <= 10) return keyName;
  return keyName.slice(0, 7) + "..." + keyName.slice(-4);
}

function relativeTime(isoString: string | null | undefined, t: TFunction = i18n.t.bind(i18n)): string {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    const diffMs = Date.now() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return t("chat.keysPanel.relativeTime.justNow");
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return t("chat.keysPanel.relativeTime.minutes", { minutes: diffMin });
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return t("chat.keysPanel.relativeTime.hours", { hours: diffHr });
    return t("chat.keysPanel.relativeTime.days", { days: Math.floor(diffHr / 24) });
  } catch {
    return "";
  }
}

const KeysPanel: React.FC<Props> = ({ accessToken, userId }) => {
  const { t } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: [KEYS_QUERY_KEY, accessToken, userId],
    queryFn: async () => {
      const resp = await keyListCall(accessToken, null, null, null, userId, null, 1, 100, null, null, null, null);
      return (resp?.keys ?? []) as KeyResponse[];
    },
    enabled: !!accessToken,
  });

  const keys = data ?? [];

  return (
    <div className="w-full">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-foreground mb-0.5">{t("chat.keysPanel.title")}</h2>
        <p className="text-sm text-muted-foreground m-0">{t("chat.keysPanel.description")}</p>
      </div>

      {isLoading ? (
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="text-xs font-semibold uppercase tracking-wide">
                  {t("chat.keysPanel.columns.key")}
                </TableHead>
                <TableHead className={cn("text-xs font-semibold uppercase tracking-wide", NUMERIC_CELL_CLASS)}>
                  {t("chat.keysPanel.columns.spend")}
                </TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wide">
                  {t("chat.keysPanel.columns.expires")}
                </TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wide">
                  {t("chat.keysPanel.columns.created")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : keys.length === 0 ? (
        <div className="text-center text-muted-foreground text-sm py-12 border border-dashed rounded-lg">
          <KeyRound className="h-6 w-6 mb-3 mx-auto text-muted-foreground/50" />
          {t("chat.keysPanel.noKeys")}
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="text-xs font-semibold uppercase tracking-wide">
                  {t("chat.keysPanel.columns.key")}
                </TableHead>
                <TableHead className={cn("text-xs font-semibold uppercase tracking-wide", NUMERIC_CELL_CLASS)}>
                  {t("chat.keysPanel.columns.spend")}
                </TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wide">
                  {t("chat.keysPanel.columns.expires")}
                </TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wide">
                  {t("chat.keysPanel.columns.created")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {keys.map((record) => {
                const expired = isKeyExpired(record.expires);
                return (
                  <TableRow key={record.token}>
                    <TableCell>
                      <span className="font-mono text-[13px]">{maskKey(record.key_name)}</span>
                      {record.key_alias && <div className="text-xs text-muted-foreground">{record.key_alias}</div>}
                    </TableCell>
                    <TableCell className={cn("text-[13px]", NUMERIC_CELL_CLASS)}>
                      ${record.spend?.toFixed(2) ?? "0.00"}
                      {record.max_budget != null && record.max_budget > 0 && (
                        <span className="text-muted-foreground"> / ${record.max_budget.toFixed(2)}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {!record.expires ? (
                        <span className="text-muted-foreground text-[13px]">{t("chat.keysPanel.never")}</span>
                      ) : (
                        <Badge variant={expired ? "destructive" : "outline"}>
                          {expired ? t("chat.keysPanel.expired") : formatExpiresUtc(record.expires)}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-[13px]">
                      {relativeTime(record.created_at, t)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default KeysPanel;
