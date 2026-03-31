"use client"

import { motion } from "framer-motion"

export default function About() {
  return (
  <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 bg-[color:var(--color-background)]">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6" style={{ color: 'var(--color-primary)' }}>About Us</h2>
          <p className="text-lg text-muted-foreground leading-relaxed mb-6">
            MediCare Hospital stands as a beacon of healthcare excellence, dedicated to delivering comprehensive medical
            services with unwavering commitment to patient care. Our team of highly qualified doctors, nurses, and
            medical professionals work tirelessly to ensure every patient receives personalized attention and the
            highest standard of treatment.
          </p>
          <p className="text-lg text-muted-foreground leading-relaxed">
            With advanced medical facilities, cutting-edge technology, and a compassionate approach to healthcare, we've
            earned the trust of thousands of patients. Our mission is simple: to provide accessible, affordable, and
            exceptional healthcare services that improve lives and promote wellness in our community.
          </p>
        </motion.div>
      </div>
    </section>
  )
}
