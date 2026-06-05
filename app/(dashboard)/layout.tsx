import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { MobileTopbar } from "@/components/dashboard/mobile-nav";
import { OrdersProvider } from "@/lib/data/store";

// Authenticated app shell. The auth guard is added in Stage 3 (middleware +
// server-side getUser()).
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
