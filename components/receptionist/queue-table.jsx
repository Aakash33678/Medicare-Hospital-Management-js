"use client"

import useSWR from "swr"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useEffect, useState } from "react"
import { Spinner } from "@/components/ui/spinner"

const fetcher = (url) => fetch(url).then((r) => r.json())

export default function QueueTable() {
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const onStart = () => setPaused(true)
    const onEnd = () => setPaused(false)
    window.addEventListener("app:submit-start", onStart)
    window.addEventListener("app:submit-end", onEnd)
    return () => {
      window.removeEventListener("app:submit-start", onStart)
      window.removeEventListener("app:submit-end", onEnd)
    }
  }, [])

  const { data, error, isLoading } = useSWR("/api/queue", fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    shouldRetryOnError: false,
    isPaused: () => paused,
  })

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Doctor</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                <div className="inline-flex items-center gap-2 justify-center">
                  <Spinner className="size-4" />
                  <span>Loading queue…</span>
                </div>
              </TableCell>
            </TableRow>
          )}
          {error && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-destructive">
                Backend not connected. Configure Prisma + DATABASE_URL.
              </TableCell>
            </TableRow>
          )}
          {Array.isArray(data?.items) && data.items.length > 0
            ? data.items.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.patient?.name ?? `#${row.patientId}`}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{row.priorityLevel}</Badge>
                  </TableCell>
                  <TableCell>{row.status}</TableCell>
                  <TableCell>{row.doctor?.name ?? "—"}</TableCell>
                </TableRow>
              ))
            : !isLoading &&
              !error && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No items in queue.
                  </TableCell>
                </TableRow>
              )}
        </TableBody>
      </Table>
    </div>
  )
}
