"use client";

import { useState } from "react";
import PatientLookupForm from "@/components/patient/patient-lookup-form";
import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Divide } from "lucide-react";

const fetcher = (url) => fetch(url).then((r) => r.json());

export default function PatientPage() {
  const [patientId, setPatientId] = useState("");
  const { data, error, isLoading } = useSWR(
    patientId ? `/api/patient/${encodeURIComponent(patientId)}` : null,
    fetcher
  );

  return (
    <div className="grid gap-6">
      <div className="flex  justify-center h-full bg-background">
        <div className="w-full max-w-md p-6 rounded-xl shadow-lg">
          <h1 className="text-2xl font-semibold mb-10 text-center">Patient Status</h1>
          <PatientLookupForm onSubmit={setPatientId} isLoading={isLoading} />
        </div>
      </div>
      {error && (
        <p className="text-sm text-destructive">
          Unable to load patient. Backend not connected yet.
        </p>
      )}
      {data && (
        <Card>
          <CardHeader>
            <CardTitle className="text-balance">Patient #{patientId}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <div>
              <span className="font-medium">Name:</span>{" "}
              <span>{data?.patient?.name ?? "—"}</span>
            </div>
            <div>
              <span className="font-medium">Status:</span>{" "}
              <span>{data?.patient?.status ?? "—"}</span>
            </div>
            <div>
              <span className="font-medium">Priority:</span>{" "}
              <span>{data?.patient?.priorityLevel ?? "—"}</span>
            </div>
            <div>
              <span className="font-medium">Assigned Doctor:</span>{" "}
              <span>{data?.assignedDoctor?.name ?? "Unassigned"}</span>
            </div>
            <div>
              <span className="font-medium">Assigned Ward:</span>{" "}
              <span>{data?.assignedWard?.name ?? "Unassigned"}</span>
            </div>
            <div>
              <span className="font-medium">Queue Position:</span>{" "}
              <span>{data?.queuePosition ?? "—"}</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
