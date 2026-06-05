import { cn } from "@/lib/utils";
import { STATUS_LABEL, STATUS_TOKEN } from "@/lib/format";
import type { OrderStatus } from "@/lib/data/types";

export function StatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  const token = STATUS_TOKEN[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        className
      )}
      style={{
        color: `var(--${token})`,
        backgroundColor: `color-mix(in oklch, var(--${token}) 14%, transparent)`,
      }}
    >
      <span
        aria-hidden
        className="size-1.5 rounded-full"
        style={{ backgroundColor: `var(--${token})` }}
      />
      {STATUS_LABEL[status]}
    </span>
  );
}
