"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Phone } from "lucide-react"

export default function Contact() {
  return (
  <section id="contact" className="py-20 px-4 sm:px-6 lg:px-8 bg-[color:var(--color-background)]">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'var(--color-primary)' }}>Contact Us</h2>
          <p className="text-lg text-muted-foreground mb-12">
            Have questions or want to schedule an appointment? Get in touch with us today!
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button className="bg-[color:var(--color-primary)] hover:bg-[color:var(--color-primary)]/90 text-[color:var(--color-primary-foreground)] rounded-full px-8 py-6 text-base flex items-center justify-center gap-2">
              <Phone size={20} />
              +91 98765 43210
            </Button>
            <Button
              variant="outline"
              className="rounded-full px-8 py-6 text-base border-[color:var(--color-primary)] text-[color:var(--color-primary)] hover:bg-[color:var(--color-muted)] bg-transparent"
            >
              Email Us
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
