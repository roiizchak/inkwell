import Link from "next/link";
import { Feather } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-background flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-2"
        >
          <span className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-xl shadow-sm">
            <Feather className="size-5" />
          </span>
          <span className="font-heading text-xl font-semibold">Inkwell</span>
        </Link>
        {children}
      </div>
    </div>
  );
}
