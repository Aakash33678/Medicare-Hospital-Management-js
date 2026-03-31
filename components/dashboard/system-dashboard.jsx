"use client";

import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "./stat-card";
import { Skeleton } from "@/components/ui/skeleton";

const fetcher = (url) => fetch(url).then((r) => r.json());

function PriorityBadge({
  priority,
}) {
  const labelMap = {
    emergency: "Emergency",
    high: "High",
    normal: "Normal",
    low: "Low",
  };
  const map = {
    emergency: "bg-red-900 text-white",
    high: "bg-red-400 text-white",
    normal: "bg-primary text-primary-foreground",
    low: "bg-muted text-muted-foreground",
  };
  return <Badge className={map[priority]}>{labelMap[priority]}</Badge>;
}

function StatusBadge({ status }) {
  const label =
    status === "in_progress"
      ? "In Consultation"
      : status === "waiting"
      ? "Waiting"
      : status === "done"
      ? "Completed"
      : status;
  const map = {
    "In Consultation": "bg-primary text-primary-foreground",
    Waiting: "bg-muted text-muted-foreground",
    Completed: "bg-foreground text-background",
    Available: "bg-emerald-600 text-white",
    Busy: "bg-amber-600 text-white",
    Offline: "bg-muted text-muted-foreground",
  };
  return (
    <Badge className={map[label] ?? "bg-muted text-muted-foreground"}>
      {label}
    </Badge>
  );
}

export default function SystemDashboard() {
  const { data: stats } = useSWR("/api/dashboard", fetcher);
  const { data: doctors } = useSWR("/api/doctors", fetcher);
  const { data: waiting } = useSWR("/api/queue?status=waiting", fetcher);
  const { data: consults } = useSWR("/api/consultations", fetcher);
  const allLoaded = Boolean(stats && doctors && consults && waiting);

  const StatsSkeleton = () => (
    <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="rounded-lg border p-4 ">
          <Skeleton className="h-3 w-24 mb-3" />
          <Skeleton className="h-8 w-20" />
        </div>
      ))}
    </section>
  );

  const TableSkeleton = ({
    columns = 4,
    rows = 5,
  }) => (
    <div className="border rounded-lg">
      <div className="p-4">
        {[...Array(rows)].map((_, r) => (
          <div
            key={r}
            className={`grid gap-4 py-2 ${
              columns === 3 ? "grid-cols-3" : "grid-cols-4"
            }`}
          >
            {[...Array(columns)].map((__, c) => (
              <Skeleton key={c} className="h-4 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          Hospital Dashboard
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Overview of today&apos;s activity. Use the navigation bar for
          role-specific actions and login.
        </p>
      </header>

      {/* KPIs */}
      {allLoaded ? (
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 ">
          <StatCard 
            title="Patients Today"
            value={stats?.stats?.totalToday ?? "—"}
            hint="All registrations for the day"
          />
          <StatCard
            title="Waiting"
            value={stats?.stats?.waiting ?? "—"}
            hint="Currently in queue"
          />
          <StatCard
            title="In Consultation"
            value={stats?.stats?.inConsult ?? "—"}
            hint="Being seen by a doctor"
          />
          <StatCard
            title="Available Doctors"
            value={stats?.stats?.availableDoctors ?? "—"}
            hint="Ready to accept patients"
          />
        </section>
      ) : (
        <StatsSkeleton />
      )}

      <section className="grid gap-6 lg:grid-cols-2 ">
        {/* In Consultation */}
        <Card className="hover:shadow-xl">
          <CardHeader>
            <CardTitle className="text-balance ">In Consultation</CardTitle>
          </CardHeader>
          <CardContent>
            {allLoaded ? (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Started</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(consults?.inProgress ?? []).map((q) => (
                      <TableRow key={q.id}>
                        <TableCell className="font-medium">
                          {q.patient?.name ?? "—"}
                        </TableCell>
                        <TableCell>{q.doctor?.name ?? "—"}</TableCell>
                        <TableCell>
                          {q.createdAt ? (() => {
                            try {
                              return new Date(q.createdAt).toLocaleTimeString()
                            } catch {
                              return "—"
                            }
                          })() : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <p className="text-xs text-muted-foreground mt-3">
                  Live snapshot of ongoing consultations.
                </p>
              </>
            ) : (
              <TableSkeleton columns={4} rows={5} />
            )}
          </CardContent>
        </Card>

        {/* Completed Today */}
        <Card className="hover:shadow-xl">
          <CardHeader>
            <CardTitle className="text-balance">
              Completed Patients (Today)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {allLoaded ? (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Ended</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(consults?.completedToday ?? []).map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">
                          {c.patient?.name ?? "—"}
                        </TableCell>
                        <TableCell>{c.doctor?.name ?? "—"}</TableCell>
                        <TableCell>
                          {c.endTime
                            ? new Date(c.endTime).toLocaleTimeString()
                            : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <p className="text-xs text-muted-foreground mt-3">
                  Summary of patients whose consultations finished today.
                </p>
              </>
            ) : (
              <TableSkeleton columns={3} rows={5} />
            )}
          </CardContent>
        </Card>
      </section>

      {/* Waiting Patients */}
      <section>
        <Card className="hover:shadow-xl">
          <CardHeader>
            <CardTitle className="text-balance">Waiting Patients</CardTitle>
          </CardHeader>
          <CardContent>
            {allLoaded ? (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>ETA</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(waiting?.items ?? []).map((q) => {
                      // let rowCLass=""
                      // if(q.priorityLevel==="emergency"){
                      //   rowCLass="bg-red-700"
                      // }
                      // else if(q.priorityLevel==="high"){
                      //   rowCLass="bg-red-500"
                      // }
                      // else if(q.priorityLevel==="normal"){
                      //   rowCLass="bg-red-300"
                      // }
                      // else if (q.priorityLevel==="low"){
                      //   rowCLass="bg-red-100"  
                      // }
                      return (
                      <TableRow key={q.id} >
                        <TableCell className="font-medium">
                          {q.patient?.name ?? "—"}
                        </TableCell>
                        <TableCell>{q.doctor?.name ?? "—"}</TableCell>
                        <TableCell>
                          <PriorityBadge priority={q.priorityLevel} />
                        </TableCell>
                        <TableCell>
                          {typeof q.etaMinutes === "number"
                            ? `${q.etaMinutes} min`
                            : "—"}
                        </TableCell>
                      </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                <p className="text-xs text-muted-foreground mt-3">
                  Ordered by emergency then round‑robin (high→normal→low).
                </p>
              </>
            ) : (
              <TableSkeleton columns={4} rows={5} />
            )}
          </CardContent>
        </Card>
      </section>

      {/* Doctors with Status */}
      <section>
        <Card>
          <CardHeader>
            <CardTitle className="text-balance">Doctors</CardTitle>
          </CardHeader>
          <CardContent>
            {allLoaded ? (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Specialty</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(doctors?.doctors ?? []).map((d) => (
                      <TableRow key={d.id}>
                        <TableCell className="font-medium">{d.name}</TableCell>
                        <TableCell>{d.department ?? "—"}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              d.status === "in_emergency"
                                ? "bg-destructive text-destructive-foreground"
                                : d.status === "busy"
                                ? "bg-amber-600 text-white"
                                : "bg-emerald-600 text-white"
                            }
                          >
                            {d.status === "in_emergency"
                              ? "In Emergency"
                              : d.status === "busy"
                              ? "Busy"
                              : "Available"}
                          </Badge>
                          {d.hasEmergencyWaiting && (
                            <span className="ml-2 text-xs text-destructive">
                              Emergency waiting
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </>
            ) : (
              <TableSkeleton columns={3} rows={5} />
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
