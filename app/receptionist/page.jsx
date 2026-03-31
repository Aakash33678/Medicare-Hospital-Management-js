import PatientRegistrationForm from "@/components/receptionist/receptionist-form/patient-registration-form"
import QueueTable from "@/components/receptionist/queue-table"

export default function Page() {
  return (
    <main className="container mx-auto p-6 grid gap-6 md:grid-cols-2">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-pretty">Register Patient</h1>
        <p className="text-muted-foreground">Add a patient to the queue.</p>
        <div className="mt-2">
          <PatientRegistrationForm />
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-2xl font-semibold text-pretty">Current Queue</h2>
        <div className="mt-2">
          <QueueTable />
        </div>
      </section>
    </main>
  )
}

