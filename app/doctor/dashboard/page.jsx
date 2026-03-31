import DoctorDashboard from "@/components/doctor/doctor-dashboard"

export default function DoctorDashboardPage() {
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold text-balance">My Patients</h1>
      <DoctorDashboard />
    </div>
  )
}
