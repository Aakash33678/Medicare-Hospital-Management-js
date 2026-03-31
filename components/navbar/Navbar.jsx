"use client"

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ThemeToggle from "@/components/theme-toggle";
import { useReceptionist } from "@/components/receptionist/ReceptionistAuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter } from "@/components/ui/alert-dialog";

export default function Navbar() {
  const router = useRouter();
  const { receptionist, setReceptionist, openLogin, closeLogin, isLoginOpen } = useReceptionist();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function handleReceptionistClick(e) {
    e.preventDefault();
    if (receptionist) {
      router.push('/receptionist');
      return;
    }
    openLogin();
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/receptionist/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) throw new Error('Login failed');
      const json = await res.json();
      if (json?.receptionist) {
        setReceptionist(json.receptionist);
        closeLogin();
        // Navigate to receptionist page
        router.push('/receptionist');
      }
    } catch (err) {
      console.error(err);
      alert('Login failed. Check credentials or backend.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <nav className="flex items-center gap-4 text-s">
        <Link href="/" className="hover:underline">Home</Link>
        <Link href="/dashboard" className="hover:underline">Dashboard</Link>
        <a href="/analytics" className="hover:underline">Analytics</a>
        <a href="/receptionist" onClick={handleReceptionistClick} className="hover:underline">Receptionist</a>
        <Link href="/doctor/login" className="hover:underline">Doctor</Link>
        <Link href="/patient" className="hover:underline">Patient</Link>
        <ThemeToggle />
      </nav>

      <AlertDialog open={isLoginOpen} onOpenChange={(open) => { if (!open) closeLogin(); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Receptionist Login</AlertDialogTitle>
            <AlertDialogDescription>
              Please sign in to access the receptionist registration form.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <form onSubmit={handleLogin} className="grid gap-3 mt-4">
            <div className="grid gap-1">
              <Label htmlFor="rec-email">Email</Label>
              <Input id="rec-email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="rec-pass">Password</Label>
              <Input id="rec-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            <div className="flex justify-end mt-2">
              <Button type="submit" disabled={loading} className="inline-flex items-center gap-2">
                {loading && <Spinner className="size-4" />}
                <span>{loading ? 'Signing in...' : 'Sign in'}</span>
              </Button>
            </div>
          </form>

          <AlertDialogFooter>
            <div className="text-sm text-muted-foreground mt-2">Or go to <a href="/receptionist/login" className="underline">full login page</a></div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
