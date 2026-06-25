"use client"

import { useEffect, useState } from "react"

export default function CustomersCarousel() {
  const [offset, setOffset] = useState(0)

  const customers = [
    { name: "ACME Corp", logo: "/acme-corp-logo.jpg" },
    { name: "TechFlow", logo: "/techflow-logo.jpg" },
    { name: "PowerGrid", logo: "/powergrid-logo.jpg" },
    { name: "InnovateLabs", logo: "/innovatelabs-logo.png" },
    { name: "FutureEnergy", logo: "/futureenergy-logo.jpg" },
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setOffset((prev) => (prev + 1) % (customers.length * 100))
    }, 30)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative w-full overflow-hidden">
      <div
        className="flex gap-12 animate-scroll"
        style={{
          transform: `translateX(calc(-${offset}px))`,
          transition: "transform 0.3s linear",
        }}
      >
        {/* Duplicate customers for seamless loop */}
        {[...customers, ...customers, ...customers].map((customer, i) => (
          <div
            key={i}
            className="flex-shrink-0 w-32 h-20 rounded-lg flex items-center justify-center bg-white/10 rounded-lg border border-white/20 hover:border-white/40 transition-all duration-300"
          >
            <img
              src={customer.logo || "/placeholder.svg"}
              alt={customer.name}
              className="max-w-24 max-h-16 object-contain"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
