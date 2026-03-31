"use client"

import { motion } from "framer-motion"
import { Star } from "lucide-react"

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Patient",
    content:
      "Amazing service! The doctors are so kind and professional. I felt completely at ease during my treatment. Highly recommend MediCare Hospital!",
    rating: 5,
  },
  {
    name: "Rajesh Kumar",
    role: "Patient",
    content:
      "Excellent facilities and compassionate staff. The entire experience was smooth from admission to discharge. Thank you for the wonderful care!",
    rating: 5,
  },
  {
    name: "Emily Davis",
    role: "Patient",
    content:
      "The medical team is incredibly knowledgeable and attentive. I appreciated the personalized care plan they created for my recovery.",
    rating: 5,
  },
]

export default function Testimonials() {
  return (
  <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[color:var(--color-background)]">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: 'var(--color-primary)' }}>What Our Patients Say</h2>
          <p className="text-lg text-muted-foreground">Real stories from our satisfied patients</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="rounded-xl p-8 shadow-md bg-[color:var(--color-popover)]"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} size={20} className="fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-muted-foreground italic mb-6 leading-relaxed">"{testimonial.content}"</p>
              <div>
                <p className="font-bold text-foreground">{testimonial.name}</p>
                <p className="text-sm text-muted-foreground">{testimonial.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
