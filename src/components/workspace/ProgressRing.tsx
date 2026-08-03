export function ProgressRing({
  value,
  size = 132,
  stroke = 10,
  label,
  caption,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  caption?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(Math.max(value, 0), 100) / 100);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      role="img"
      aria-label={`${label ?? "Progress"}: ${value}%`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} className="fill-none stroke-muted" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="fill-none stroke-primary transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none"
        />
      </svg>
      <span className="absolute flex flex-col items-center">
        <span className="font-display text-xl font-semibold text-ink">{value}%</span>
        {caption ? <span className="text-[0.7rem] text-muted-foreground">{caption}</span> : null}
      </span>
    </div>
  );
}
