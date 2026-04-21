import { Navbar } from "@/components/layout/Navbar";
import { ProtectedLayout } from "@/components/layout/ProtectedLayout";

export default function PaymentsLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedLayout>
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
    </ProtectedLayout>
  );
}
