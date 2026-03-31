"use client"

import { useEffect, useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Spinner } from "@/components/ui/spinner"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function PatientRegistrationForm() {
  const { toast } = useToast()
  const [submitting, setSubmitting] = useState(false)
  const [doctors, setDoctors] = useState([])
  const [wards, setWards] = useState([])
  const [registeredPatient, setRegisteredPatient] = useState(null)
  const formRef = useRef(null)

  useEffect(() => {
    // Load doctors for selection
    fetch("/api/doctors")
      .then((r) => r.json())
      .then((data) => setDoctors(data?.doctors ?? []))
      .catch(() => setDoctors([]))
    // Load wards
    fetch("/api/wards")
      .then((r) => r.json())
      .then((data) => setWards(data?.wards ?? []))
      .catch(() => setWards([]))
  }, [])

  useEffect(() => {
    // If login set a local flag to open the registration form, focus the name input
    try {
      const open = localStorage.getItem("openRegistration")
      if (open) {
        // remove the flag so it doesn't trigger again
        localStorage.removeItem("openRegistration")
        // focus the name input after a tick
        setTimeout(() => {
          const el = document.getElementById("name") | null
          if (el) {
            el.focus()
            el.scrollIntoView({ behavior: "smooth", block: "center" })
          }
        }, 50)
      }
    } catch (_) {}
  }, [])

  async function onSubmit(e) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    
    try {
      window.dispatchEvent(new CustomEvent("app:submit-start"))
      setSubmitting(true)
      const payload = {
        name: formData.get("name"),
        age: Number(formData.get("age")),
        gender: formData.get("gender"),
        symptoms: formData.get("symptoms"),
        priorityLevel: formData.get("priorityLevel"),
      }
      const doctorId = String(formData.get("doctorId") || "")
      if (doctorId) payload.doctorId = doctorId
      const wardId = String(formData.get("wardId") || "")
      // the placeholder/disabled item uses a sentinel value; don't send it
      if (wardId && wardId !== "__no_wards__") payload.wardId = wardId
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("Request failed")
      
      const data = await res.json()
      
      // Show the patient ID in a dialog
      if (data?.patient?.humanId) {
        setRegisteredPatient({
          humanId: data.patient.humanId,
          name: data.patient.name,
        })
      }
      
      toast({ title: "Patient registered", description: "Added to queue." })
      
      // Reset the form
      if (formRef.current) {
        formRef.current.reset()
      }
    } catch {
      toast({
        title: "Backend not connected",
        description: "Configure Prisma + DATABASE_URL to enable patient creation.",
        variant: "destructive",
      })
      setSubmitting(false)
    } finally {
      window.dispatchEvent(new CustomEvent("app:submit-end"))
    }
  }

  return (
    <>
      <form ref={formRef} onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
      <div className="grid gap-2">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" placeholder="Jane Doe" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="age">Age</Label>
        <Input id="age" name="age" type="number" min={0} required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="gender">Gender</Label>
        <Select name="gender">
          <SelectTrigger id="gender">
            <SelectValue placeholder="Select gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="female">Female</SelectItem>
            <SelectItem value="male">Male</SelectItem>
            <SelectItem value="other">Other</SelectItem>
            <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="md:col-span-2 grid gap-2">
        <Label htmlFor="symptoms">Symptoms</Label>
        <Textarea id="symptoms" name="symptoms" placeholder="Describe the symptoms..." />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="priorityLevel">Priority</Label>
        <Select name="priorityLevel" defaultValue="normal">
          <SelectTrigger id="priorityLevel">
            <SelectValue placeholder="Select priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="emergency">Emergency</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="normal">Normal</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="doctorId">Assign Doctor</Label>
        <Select name="doctorId">
          <SelectTrigger id="doctorId">
            <SelectValue placeholder="Choose a doctor (optional)" />
          </SelectTrigger>
          <SelectContent>
            {doctors.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.name} {d.department ? `• ${d.department}` : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="wardId">Assign Ward</Label>
        <Select name="wardId">
          <SelectTrigger id="wardId">
            <SelectValue placeholder="Choose a ward (optional)" />
          </SelectTrigger>
          <SelectContent>
            {wards.length === 0 && (
              <SelectItem value="__no_wards__" disabled>
                No wards configured
              </SelectItem>
            )}
            {wards.map((w) => {
              const full = typeof w.capacity === "number" && typeof w.occupied === "number" && w.occupied >= w.capacity
              return (
                <SelectItem key={w.id} value={w.id} disabled={full}>
                  {w.name} {full ? "• Full" : `• ${w.capacity - (w.occupied ?? 0)} beds`}
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
      </div>

      <div className="md:col-span-2">
        <Button 
          type="submit" 
          disabled={submitting} 
          aria-busy={submitting} 
          className={`inline-flex items-center gap-2 ${submitting ? 'cursor-not-allowed' : 'cursor-pointer'}`}
        >
          {submitting && <Spinner className="size-4" />}
          <span>{submitting ? "Submitting..." : "Register & Add to Queue"}</span>
        </Button>
      </div>
    </form>

    {/* Patient ID Dialog */}
    <AlertDialog 
      open={!!registeredPatient} 
      onOpenChange={(open) => {
        if (!open) {
          setRegisteredPatient(null)
          setSubmitting(false)
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Patient Registered Successfully! ✓</AlertDialogTitle>
          <AlertDialogDescription className="space-y-4">
            <div className="text-center py-6">
              <div className="text-sm text-muted-foreground mb-2">Patient ID</div>
              <div className="text-4xl font-bold text-primary mb-4">
                {registeredPatient?.humanId}
              </div>
              <div className="text-lg font-medium">
                {registeredPatient?.name}
              </div>
            </div>
            <div className="bg-muted p-4 rounded-lg text-sm">
              <p className="text-muted-foreground">
                Please note this ID. The patient can use this ID to check their queue status.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button 
            onClick={() => {
              setRegisteredPatient(null)
              setSubmitting(false)
            }} 
            className="cursor-pointer"
          >
            Done
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>
  )
}
