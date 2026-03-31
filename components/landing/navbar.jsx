"use client"

import { useState } from "react"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import ThemeToggle from "@/components/theme-toggle"

export default function Navbar({ isScrolled }) {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()

  const navLinks = [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Contact", href: "#contact" },
  ]

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'shadow-md' : ''}`} style={{ background: 'var(--color-background)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--color-primary)' }}>
              <span className="font-bold text-lg" style={{ color: 'var(--color-primary-foreground)' }}>M</span>
            </div>
            <span className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>MediCare</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a key={link.label} href={link.href} className="text-foreground hover:text-primary transition-colors">
                {link.label}
              </a>
            ))}
            <a href="/dashboard" className="text-foreground hover:text-primary transition-colors">Dashboard</a>
          </div>

          {/* Desktop Button */}
          <div className="hidden md:block">
            <Button className="rounded-full px-6 cursor-pointer" style={{ background: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }} onClick={() => router.push('/receptionist/login')}>Book Appointment</Button>
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <ThemeToggle />
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="block px-4 py-2 text-foreground rounded-lg"
                style={{ transition: 'background-color .15s' }}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <Button className="w-full rounded-full" style={{ background: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }} onClick={() => { setIsOpen(false); router.push('/receptionist') }}>Book Appointment</Button>
            <ThemeToggle />
          </div>
        )}
      </div>
    </nav>
  )
}
