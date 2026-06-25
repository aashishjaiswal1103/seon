"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

export default function TestimonialCarousel() {
  const [current, setCurrent] = useState(0)

  const testimonials = [
    {
      quote: "SEON transformed our power infrastructure. Reliability and efficiency at its finest.",
      author: "John Smith",
      role: "Operations Director",
      company: "TechFlow Industries",
    },
    {
      quote: "The smart monitoring system saved us thousands in energy costs. Highly recommended.",
      author: "Sarah Chen",
      role: "Facility Manager",
      company: "PowerGrid Solutions",
    },
    {
      quote: "Zero downtime since we switched to SEON. Their support team is exceptional.",
      author: "Michael Rodriguez",
      role: "IT Manager",
      company: "InnovateLabs",
    },
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % testimonials.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {testimonials.map((testimonial, i) => (
          <div
            key={i}
            className={`glass p-8 rounded-2xl transition-all duration-500 ${
              i === current ? "ring-2 ring-accent shadow-lg shadow-accent/20" : "opacity-60"
            }`}
          >
            <div className="text-accent text-4xl mb-4">"</div>
            <p className="text-muted-foreground mb-6 italic">{testimonial.quote}</p>
            <div>
              <p className="font-mono font-bold">{testimonial.author}</p>
              <p className="text-sm text-muted-foreground">{testimonial.role}</p>
              <p className="text-xs text-muted-foreground">{testimonial.company}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex justify-center gap-4 mt-8">
        <button
          onClick={() => setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
          className="p-2 hover:bg-muted rounded-lg transition-all duration-500 ease-in-out"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => setCurrent((prev) => (prev + 1) % testimonials.length)}
          className="p-2 hover:bg-muted rounded-lg transition-all duration-500 ease-in-out"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}
