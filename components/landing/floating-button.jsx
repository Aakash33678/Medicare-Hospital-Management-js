"use client"

import { motion } from "framer-motion"
import { MessageCircle } from "lucide-react"

export default function FloatingButton() {
  return (
    <motion.button
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.5 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-8 right-8 w-14 h-14 rounded-full flex items-center justify-center shadow-lg z-40 transition-all duration-300"
      style={{ background: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
      onClick={() => alert("WhatsApp chat would open here")}
    >
      <MessageCircle size={24} />
    </motion.button>
  )
}
