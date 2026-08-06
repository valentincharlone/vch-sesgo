export interface BiasPercentages {
  kirchneristaPercentage: number;
  centroPercentage: number;
  antikirchneristaPercentage: number;
}

interface BiasMeterProps extends BiasPercentages {
  size?: "default" | "compact";
  showLegend?: boolean;
}

export const BIAS_SEGMENTS = [
  {
    key: "kirchnerista",
    label: "Kirchnerista",
    barColor: "bg-kirchnerista",
    textColor: "text-kirchnerista",
  },
  {
    key: "centro",
    label: "Centro",
    barColor: "bg-centro",
    textColor: "text-text-secondary",
  },
  {
    key: "antikirchnerista",
    label: "Antikirchnerista",
    barColor: "bg-antikirchnerista",
    textColor: "text-antikirchnerista",
  },
] as const;

export function toBiasPercentageMap({
  kirchneristaPercentage,
  centroPercentage,
  antikirchneristaPercentage,
}: BiasPercentages) {
  return {
    kirchnerista: kirchneristaPercentage,
    centro: centroPercentage,
    antikirchnerista: antikirchneristaPercentage,
  };
}

export function BiasMeter({
  kirchneristaPercentage,
  centroPercentage,
  antikirchneristaPercentage,
  size = "default",
  showLegend = true,
}: BiasMeterProps) {
  const percentages = toBiasPercentageMap({
    kirchneristaPercentage,
    centroPercentage,
    antikirchneristaPercentage,
  });

  return (
    <div className="flex w-full flex-col gap-1.5">
      <div
        className={`flex w-full overflow-hidden rounded-sm ${
          size === "compact" ? "h-6" : "h-9"
        }`}
      >
        {BIAS_SEGMENTS.map(({ key, barColor }) => (
          <div
            key={key}
            className={`${barColor} flex items-center justify-center`}
            style={{ width: `${percentages[key]}%` }}
          >
            {size === "default" && percentages[key] >= 12 && (
              <span
                className={`whitespace-nowrap px-1 text-xs font-medium ${
                  key === "centro" ? "text-text-primary" : "text-white"
                }`}
              >
                {percentages[key]}%
              </span>
            )}
          </div>
        ))}
      </div>
      {showLegend && (
        <div className="flex flex-wrap justify-between gap-x-2 gap-y-0.5 text-[11px] font-medium">
          {BIAS_SEGMENTS.map(({ key, label, textColor }) => (
            <span key={key} className={textColor}>
              {label} {percentages[key]}%
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
