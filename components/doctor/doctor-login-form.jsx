"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { Card,CardHeader,CardTitle,CardDescription,CardContent,CardFooter,} from "@/components/ui/card";

export default function DoctorLoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    try {
      setSubmitting(true);
      const payload = {
        email: String(formData.get("email") || ""),
        password: String(formData.get("password") || ""),
      };
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error("Login failed");
      }
      const json = await res.json();
      if (json?.doctor?.id) {
        localStorage.setItem("doctor", JSON.stringify(json.doctor));
      }
      toast({ title: "Login successful" });
      router.push("/doctor/dashboard");
    } catch {
      toast({
        title: "Backend not connected",
        description: "Configure Prisma + hashing to enable login.",
        variant: "destructive",
      });
      setSubmitting(false);
    }
  }

  return (
    <div className="flex items-center justify-center px-4 bg-white dark:bg-black transition-colors duration-300">
      <Card className="w-full max-w-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-neutral-900 shadow-md rounded-2xl transition-all duration-300">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            Doctor Portal
          </CardTitle>
          <CardDescription className="text-gray-500 dark:text-gray-400">
            Access your dashboard and patient records
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-5">
            <div className="grid gap-2">
              <Label
                htmlFor="email"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="doctor@hospital.com"
                required
                className="focus-visible:ring-gray-800 dark:focus-visible:ring-gray-200"
              />
            </div>

            <div className="grid gap-2">
              <Label
                htmlFor="password"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                className="focus-visible:ring-gray-800 dark:focus-visible:ring-gray-200"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className={`w-full bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-gray-200 transition-all duration-200 font-medium inline-flex items-center justify-center gap-2 ${submitting ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {submitting && <Spinner className="size-4" />}
              <span>{submitting ? "Signing in..." : "Sign In"}</span>
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col items-center text-sm text-gray-500 dark:text-gray-400 mt-2">
          <p>
            Forgot your password?{" "}
            <a
              href="#"
              className="underline hover:text-gray-700 dark:hover:text-gray-200 text-blue-500"
            >
              Reset it
            </a>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
