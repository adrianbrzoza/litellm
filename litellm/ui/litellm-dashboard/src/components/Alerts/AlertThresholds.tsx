import { useTranslation } from "react-i18next";
import type { components } from "@/lib/http/schema";
import { displayedMinimum, thresholdRules as rules } from "./mapper";

type Thresholds = components["schemas"]["PerformanceAlertThresholds"];

export default function AlertThresholds({ thresholds }: { thresholds: Thresholds }) {
  const { t, i18n } = useTranslation();
  const format = new Intl.NumberFormat(i18n.language, { maximumSignificantDigits: 15 });
  return (
    <div className="space-y-4 py-4">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold">{t("alerts.thresholds.title")}</h3>
        <p className="text-sm text-muted-foreground">{t("alerts.thresholds.description")}</p>
      </div>
      <dl className="space-y-3 text-sm">
        {rules.map((rule) => (
          <div key={rule} className="space-y-1">
            <dt className="font-medium">{t(`alerts.thresholds.rules.${rule}`)}</dt>
            <dd className="tabular-nums text-muted-foreground">
              {t(`alerts.thresholds.summary.${rule}`, {
                multiplier: format.format(thresholds[rule].multiplier),
                minimum: format.format(displayedMinimum(thresholds, rule)),
              })}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">{t("alerts.thresholds.safeguards")}</p>
    </div>
  );
}
