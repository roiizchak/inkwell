import Image from "next/image";

import { cn } from "@/lib/utils";

/**
 * A restrained browser chrome around a real product screenshot. Used to present
 * the actual Inkwell UI as the page's primary imagery.
 */
export function AppFrame({
  src,
  alt,
  width,
  height,
  priority = false,
  className,
  sizes = "(min-width: 1024px) 60vw, 100vw",
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
  sizes?: string;
}) {
  return (
    <figure
      className={cn(
        "bg-card overflow-hidden rounded-2xl border shadow-[0_2px_8px_oklch(0.2_0.01_40/0.05),0_24px_48px_-12px_oklch(0.2_0.01_40/0.12)]",
        className
      )}
    >
      <div className="bg-muted/60 flex h-9 items-center gap-1.5 border-b px-4">
        <span className="bg-muted-foreground/30 size-2.5 rounded-full" />
        <span className="bg-muted-foreground/30 size-2.5 rounded-full" />
        <span className="bg-muted-foreground/30 size-2.5 rounded-full" />
        <span className="bg-background text-muted-foreground ml-3 hidden rounded-md px-3 py-0.5 text-xs sm:block">
          app.inkwell.com
        </span>
      </div>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        sizes={sizes}
        className="block h-auto w-full"
      />
    </figure>
  );
}
