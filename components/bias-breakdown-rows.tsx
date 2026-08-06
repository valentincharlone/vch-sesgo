import { BIAS_SEGMENTS, toBiasPercentageMap, type BiasPercentages } from "@/components/bias-meter";

export function BiasBreakdownRows(props: BiasPercentages) {
  const percentages = toBiasPercentageMap(props);

  return (
    <div className="flex flex-col gap-3">
      {BIAS_SEGMENTS.map(({ key, label, barColor }) => (
        <div key={key} className="flex items-center gap-3">
          <span className="w-28 shrink-0 text-sm text-text-secondary">{label}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface">
            <div className={`h-full rounded-full ${barColor}`} style={{ width: `${percentages[key]}%` }} />
          </div>
          <span className="w-10 shrink-0 text-right text-sm font-medium text-text-primary">
            {percentages[key]}%
          </span>
        </div>
      ))}
    </div>
  );
}
