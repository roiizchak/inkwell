import Link from "next/link";

import { Wordmark } from "@/components/marketing/brand";

const COLUMNS: { heading: string; links: { label: string; href: string }[] }[] =
  [
    {
      heading: "Product",
      links: [
        { label: "Features", href: "#features" },
        { label: "How it works", href: "#how" },
        { label: "Pricing", href: "#pricing" },
        { label: "FAQ", href: "#faq" },
      ],
    },
    {
      heading: "Account",
      links: [
        { label: "Log in", href: "/login" },
        { label: "Get started", href: "/sign-up" },
      ],
    },
    {
      heading: "Contact",
      links: [{ label: "hello@inkwell.com", href: "mailto:hello@inkwell.com" }],
    },
  ];

export function SiteFooter() {
  return (
    <footer className="border-t">
      <h2 className="sr-only">Site footer</h2>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Link href="/" aria-label="Inkwell home">
            <Wordmark />
          </Link>
          <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
            One calm home for your content orders, from first brief to delivered
            draft.
          </p>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.heading}>
            <h3 className="text-foreground text-sm font-semibold">
              {col.heading}
            </h3>
            <ul className="mt-3 space-y-2.5">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t">
        <div className="text-muted-foreground mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-6 text-xs sm:flex-row sm:px-8">
          <p>&copy; {2026} Inkwell. All rights reserved.</p>
          <p>Made for content teams who ship every week.</p>
        </div>
      </div>
    </footer>
  );
}
