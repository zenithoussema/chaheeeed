"use client";

import { motion } from "framer-motion";
import { HeartDoodle, Sprig, StarDoodle } from "@/components/decor/Botanical";
import { cn } from "@/lib/utils";

const particles = [
  { left: "6%", top: "18%", size: 12, delay: 0, duration: 11, type: "star", hide: false },
  { left: "14%", top: "72%", size: 14, delay: 1.2, duration: 13, type: "heart", hide: true },
  { left: "88%", top: "22%", size: 18, delay: 0.6, duration: 12, type: "sprig", hide: false },
  { left: "78%", top: "78%", size: 10, delay: 2.1, duration: 10, type: "star", hide: false },
  { left: "48%", top: "7%", size: 9, delay: 1.6, duration: 14, type: "star", hide: true },
  { left: "92%", top: "58%", size: 12, delay: 0.4, duration: 12, type: "heart", hide: false },
  { left: "4%", top: "46%", size: 26, delay: 2.4, duration: 15, type: "sprig", hide: true },
];

export function AmbientPetals({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-0 overflow-hidden",
        className
      )}
    >
      {particles.map((particle, index) => (
        <motion.span
          key={index}
          className={cn(
            "absolute text-petal/70",
            particle.hide && "hidden sm:block"
          )}
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
          }}
          animate={{
            y: [0, -14, 0],
            rotate: [0, index % 2 === 0 ? 8 : -8, 0],
            opacity: [0.22, 0.55, 0.22],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {particle.type === "star" ? (
            <StarDoodle size={particle.size} className="text-gold/45" />
          ) : particle.type === "heart" ? (
            <HeartDoodle size={particle.size} className="text-petal/55" />
          ) : (
            <Sprig className="text-sage/40" />
          )}
        </motion.span>
      ))}
    </div>
  );
}
