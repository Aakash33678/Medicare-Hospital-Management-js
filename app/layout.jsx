import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import ThemeToggle from "@/components/theme-toggle"
import { Suspense } from "react"

export const metadata = {
  title: "Hospital Management System"
}

export default function RootLayout({ children }) {
  return (
  <html lang="en" className="light" style={{ colorScheme: "light" }}>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <Suspense fallback={<div>Loading...</div>}>
            <div className="min-h-svh flex flex-col">
              <header className="border-b">
                <div className="container mx-auto px-4 h-14 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--color-primary)' }}>
                      <span className="font-bold text-lg" style={{ color: 'var(--color-primary-foreground)' }}>M</span>
                    </div>
                    <span className="text-xl font-bold tracking-tight">MediCare Hospital Management</span>
                  </div>
                  <nav className="flex items-center gap-4 text-s">
                    <a href="/" className="hover:underline">
                      Home
                    </a>
                    <a href="/dashboard" className="hover:underline">
                      Dashboard
                    </a>
                    <a href="/analytics" className="hover:underline">
                      Analytics
                    </a>
                    <a href="/receptionist/login" className="hover:underline">
                      Receptionist
                    </a>
                    <a href="/doctor/login" className="hover:underline">
                      Doctor
                    </a>
                    <a href="/patient" className="hover:underline">
                      Patient
                    </a>
                    <ThemeToggle />
                  </nav>
                </div>
              </header>
              <main className="flex-1 container mx-auto px-4 py-6">{children}</main>
            </div>
          </Suspense>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
