import { Navbar } from "@/components/layout/Navbar";
import { ProtectedLayout } from "@/components/layout/ProtectedLayout";
import { FeatureGuard } from "@/components/layout/FeatureGuard";

export default function ScheduleLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedLayout>
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <FeatureGuard feature="Schedule">{children}</FeatureGuard>
      </main>
    </ProtectedLayout>
  );
}
