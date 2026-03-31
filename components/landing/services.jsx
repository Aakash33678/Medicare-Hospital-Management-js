"use client"

import { motion } from "framer-motion"
import { Stethoscope, Heart, Ambulance, Pill, Scale, Microscope } from "lucide-react"

const services = [
  {
    icon: Stethoscope,
    title: "General Checkup",
    description: "Comprehensive health assessments and preventive care services for all ages.",
  },
  {
    icon: Heart,
    title: "Cardiology",
    description: "Specialized cardiac care and heart disease treatment by expert cardiologists.",
  },
  {
    icon: Ambulance,
    title: "Emergency Care",
    description: "24/7 emergency services with rapid response and critical care facilities.",
  },
  {
    icon: Pill,
    title: "Pharmacy",
    description: "Full-service pharmacy with a wide range of medications and health products.",
  },
  {
    icon: Scale,
    title: "Surgery",
    description: "Advanced surgical procedures with experienced surgeons and modern OR facilities.",
  },
  {
    icon: Microscope,
    title: "Lab Tests",
    description: "Comprehensive diagnostic laboratory services with quick and accurate results.",
  },
]

export default function Services() {
  return (
    <section id="services" className="py-20 px-4 sm:px-6 lg:px-8 bg-[color:var(--color-background)]">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'var(--color-primary)' }}>Our Services</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comprehensive healthcare services designed to meet all your medical needs
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="rounded-xl p-8 shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer bg-[color:var(--color-card)]"
              >
                <div className="w-14 h-14 rounded-lg flex items-center justify-center mb-4" style={{ background: 'color-mix(in srgb, var(--color-accent) 12%, transparent)' }}>
                  <Icon size={28} style={{ color: 'var(--color-primary)' }} />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">{service.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{service.description}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
