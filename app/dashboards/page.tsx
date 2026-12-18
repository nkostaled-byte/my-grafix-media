import { Footer } from "@/components/layout/Footer";
import { CategoryShowcase } from "@/components/work/CategoryShowcase";

export default function DashboardsPage() {
  return (
    <>
      <CategoryShowcase category="dashboards" />
      <Footer />
    </>
  );
}
