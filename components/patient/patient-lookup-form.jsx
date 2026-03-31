"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import {Card,CardHeader,CardTitle,CardDescription,CardContent,CardFooter,} from "@/components/ui/card"

export default function PatientLogin({
  onSubmit,
  isLoading = false,
}) {
  const [id, setId] = useState("")

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!id.trim()) return
    onSubmit(id)
  }

  return (
    <div className="flex items-center justify-center px-4 bg-white dark:bg-black transition-colors duration-300">
      <Card className="w-full max-w-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 shadow-md rounded-2xl transition-all duration-300">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            Patient Portal
          </CardTitle>
          <CardDescription className="text-gray-500 dark:text-gray-400">
            Check your medical record and queue status
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-5">
            <div className="grid gap-2">
              <Label
                htmlFor="patientId"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Patient ID or Reference
              </Label>
              <Input
                id="patientId"
                type="text"
                placeholder="e.g. P-1000"
                value={id}
                onChange={(e) => setId(e.target.value)}
                required
                className="focus-visible:ring-gray-800 dark:focus-visible:ring-gray-200"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className={`w-full bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-gray-200 transition-all duration-200 font-medium inline-flex items-center justify-center gap-2 ${isLoading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {isLoading && <Spinner className="size-4" />}
              <span>{isLoading ? "Loading..." : "View Status"}</span>
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col items-center text-sm text-gray-500 dark:text-gray-400 mt-2">
          <p>
            Need help?{" "}
            <a
              href="#"
              className="underline text-blue-500 hover:text-gray-700 dark:hover:text-gray-200"
            >
              Contact support
            </a>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
