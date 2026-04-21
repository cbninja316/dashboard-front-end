import { Navbar } from "@/components/layout/Navbar";
import { ProtectedLayout } from "@/components/layout/ProtectedLayout";
import { FeatureGuard } from "@/components/layout/FeatureGuard";

export default function NotificationsLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedLayout>
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <FeatureGuard feature="Notifications">{children}</FeatureGuard>
      </main>
    </ProtectedLayout>
  );
}
