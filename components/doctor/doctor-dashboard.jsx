"use client";

import useSWR from "swr";
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const fetcher = (url) => fetch(url).then((r) => r.json());

export default function DoctorDashboard() {
  const { toast } = useToast();
  const [doctorId, setDoctorId] = useState(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("doctor");
      if (raw) {
        const d = JSON.parse(raw);
        if (d?.id) setDoctorId(d.id);
      }
    } catch {}
  }, []);

  const url = useMemo(
    () => (doctorId ? `/api/queue?doctorId=${doctorId}` : null),
    [doctorId]
  );
  const { data, error, isLoading, mutate } = useSWR(url, fetcher);

  if (isLoading)
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  if (error)
    return (
      <p className="text-sm text-destructive">
        Backend not connected. Configure Prisma + DATABASE_URL.
      </p>
    );
  if (!doctorId)
    return (
      <p className="text-sm text-muted-foreground">
        Login required. No doctor session found.
      </p>
    );

  async function startConsult(entryId) {
    const res = await fetch(`/api/queue/${entryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "in_progress", doctorId }),
    });
    if (!res.ok) {
      toast({ title: "Failed to start consultation", variant: "destructive" });
      return;
    }
    mutate();
  }

  async function finishConsult(entryId) {
  const notes = prompt("Add consultation notes (optional)") || undefined;
  const res = await fetch(`/api/queue/${entryId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "done", doctorId, notes }),
  });
  if (!res.ok) {
    toast({
      title: "Failed to complete consultation",
      variant: "destructive",
    });
    return;
  }
  mutate();
}

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {(data?.items ?? []).map((item) => (
        <Card key={item.id}>
          <CardHeader>
            <CardTitle className="text-pretty">
              {item.patient?.name ?? `Patient #${item.patientId}`} •{" "}
              {item.priorityLevel}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground grid gap-1">
            <div>Status: {item.status}</div>
            <div>Symptoms: {item.patient?.symptoms ?? "—"}</div>
            <div className="mt-2 flex gap-2 ">
              {item.status === "waiting" && (
                <Button className="cursor-pointer" size="sm" onClick={() => startConsult(item.id)}>
                  Start
                </Button>
              )}
              {item.status === "in_progress" && (
                <Button className="cursor-pointer"
                  size="sm"
                  variant="secondary"
                  onClick={() => finishConsult(item.id)}
                >
                  Done
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
      {Array.isArray(data?.items) && data.items.length === 0 && (
        <p className="text-sm text-muted-foreground">No assigned patients.</p>
      )}
    </div>
  );
}
