import { redirect } from "next/navigation";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { MobileTopbar } from "@/components/dashboard/mobile-nav";
import { OrdersProvider } from "@/lib/data/store";
import { createClient } from "@/lib/supabase/server";

// Authenticated app shell. Defense in depth: the proxy middleware already gates these routes,
// but we re-verify the session server-side here so a middleware gap can't render the shell to an
// unauthenticated user. Trust getUser() (validates the JWT), never getSession().
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <OrdersProvider>
      <div className="bg-background min-h-screen">
        <AppSidebar />
        <MobileTopbar />
        <main className="md:pl-16">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
            {children}
          </div>
        </main>
      </div>
    </OrdersProvider>
  );
}
