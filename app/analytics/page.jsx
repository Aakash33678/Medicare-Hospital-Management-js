import AnalyticsDashboard from "@/components/dashboard/analytics-dashboard";

export const metadata = {
  title: "Analytics - Hospital Management",
  description: "Visual analytics and insights",
};

export default function AnalyticsPage() {
  return (
    <main className="container mx-auto p-6">
      <AnalyticsDashboard />
    </main>
  );
}
