import { Feather } from "lucide-react";

import { cn } from "@/lib/utils";

export function Mark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-xl shadow-sm",
        className
      )}
    >
      <Feather className="size-5" />
    </span>
  );
}

export function Wordmark({
  className,
  onDark = false,
}: {
  className?: string;
  onDark?: boolean;
}) {
  return (
    <span className="flex items-center gap-2.5">
      <Mark />
      <span
        className={cn(
          "font-heading text-lg font-semibold tracking-tight",
          onDark ? "text-white" : "text-foreground",
          className
        )}
      >
        Inkwell
      </span>
    </span>
  );
}
