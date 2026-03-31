"use client"

import { useEffect, useState } from "react"
import Navbar from "@/components/landing/navbar"
import Hero from "@/components/landing/hero"
import About from "@/components/landing/about"
import Services from "@/components/landing/services"
import Stats from "@/components/landing/stats"
import Testimonials from "@/components/landing/testimonials"
import Contact from "@/components/landing/contact"
import Footer from "@/components/landing/footer"
// import FloatingButton from "@/components/landing/floating-button"

export default function Home() {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <main className="min-h-screen bg-background">
      <Navbar isScrolled={isScrolled} />
      <Hero />
      <About />
      <Services />
      <Stats />
      <Testimonials />
      <Contact />
      <Footer />
      {/* <FloatingButton /> */}
    </main>
  )
}
