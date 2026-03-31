import SystemDashboard from "@/components/dashboard/system-dashboard"

export const metadata = {
  title: "System Dashboard",
}

export default function Page() {
  return (
    <main className="container mx-auto p-6">
      <SystemDashboard />
    </main>
  )
}
