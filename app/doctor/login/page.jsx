import DoctorLoginForm from "@/components/doctor/doctor-login-form"

export default function DoctorLoginPage() {
  return (
    <div className="flex justify-center h-full bg-background">
      <div className="w-full max-w-md p-6 rounded-xl shadow-lg">
        <h1 className="text-2xl font-semibold mb-10 text-center">Doctor Login</h1>
        <DoctorLoginForm />
      </div>
    </div>
  )
}
