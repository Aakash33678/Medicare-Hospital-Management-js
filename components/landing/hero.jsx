"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export default function Hero() {
  return (
  <section id="home" className="pt-3 pb-20 px-4 sm:px-6 lg:px-8 bg-[color:var(--color-background)]">
      <div className="max-w-7xl mx-auto pt-0">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight text-balance">
              Caring for Life Every Step of the Way
            </h1>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              At MediCare Hospital, we're committed to providing exceptional healthcare services with compassion,
              expertise, and state-of-the-art medical facilities. Your health and well-being are our top priorities.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button className="rounded-full px-8 py-6 text-base flex items-center gap-2" style={{ background: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}>
                Learn More <ArrowRight size={20} />
              </Button>
              <Button
                variant="outline"
                className="rounded-full px-8 py-6 text-base bg-transparent"
                style={{ borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }}
              >
                Contact Us
              </Button>
            </div>
          </motion.div>

          {/* Right Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="/modern-hospital-interior-with-doctors-and-patients.jpg"
                alt="Hospital interior"
                className="w-full h-auto object-cover"
              />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.08), transparent)' }}></div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
