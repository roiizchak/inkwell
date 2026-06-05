"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Feather,
  FileText,
  LayoutGrid,
  Settings,
  SquarePen,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  match?: (pathname: string) => boolean;
};

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: LayoutGrid,
    match: (p) => p === "/dashboard",
  },
  {
    href: "/orders",
    label: "Orders",
    icon: FileText,
    match: (p) =>
      p === "/orders" || (/^\/orders\/[^/]+$/.test(p) && p !== "/orders/new"),
  },
  {
    href: "/orders/new",
    label: "New order",
    icon: SquarePen,
    match: (p) => p === "/orders/new",
  },
];

export function isActive(item: NavItem, pathname: string): boolean {
  return item.match ? item.match(pathname) : pathname.startsWith(item.href);
}

function RailLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex size-10 items-center justify-center rounded-xl transition-colors",
            "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            active &&
              "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground"
          )}
        >
          <Icon className="size-5" />
          <span className="sr-only">{item.label}</span>
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  );
}

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="bg-sidebar fixed inset-y-0 left-0 z-30 hidden w-16 flex-col items-center justify-between py-4 md:flex">
      <div className="flex flex-col items-center gap-4">
        <Link
          href="/dashboard"
          className="bg-primary text-primary-foreground flex size-10 items-center justify-center rounded-xl shadow-sm"
        >
          <Feather className="size-5" />
          <span className="sr-only">Inkwell home</span>
        </Link>
        <nav className="flex flex-col items-center gap-1.5">
          {NAV_ITEMS.map((item) => (
            <RailLink
              key={item.href}
              item={item}
              active={isActive(item, pathname)}
            />
          ))}
        </nav>
      </div>

      <div className="flex flex-col items-center gap-3">
        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              href="/settings"
              aria-current={pathname === "/settings" ? "page" : undefined}
              className={cn(
                "flex size-10 items-center justify-center rounded-xl transition-colors",
                "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                pathname === "/settings" &&
                  "bg-sidebar-primary text-sidebar-primary-foreground"
              )}
            >
              <Settings className="size-5" />
              <span className="sr-only">Settings</span>
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">Settings</TooltipContent>
        </Tooltip>
        <Avatar className="size-9 border border-sidebar-border">
          <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground text-xs">
            RC
          </AvatarFallback>
        </Avatar>
      </div>
    </aside>
  );
}
