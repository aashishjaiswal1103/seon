"use client"

import { useState, useEffect } from "react"

export default function ProductCarousel() {
  const [current, setCurrent] = useState(0)
  const [isAnyProductHovered, setIsAnyProductHovered] = useState(false);

  const products = [
    { 
      name: "SEON 5KX", 
      power: "5 kVA", 
      color: "white", 
      image: "/crausal1.png",
      specs: [ 
        { icon: "⚡", label: "Power Output", value: "5 kVA / 4 kW" },
        { icon: "🔋", label: "Battery Type", value: "Lithium-ion" },
        { icon: "📏", label: "Dimensions", value: "1U Rackmount" },
      ]
    },
    { 
      name: "SEON 10KX", 
      power: "10 kVA", 
      color: "white", 
      image: "/crausal2.png",
      specs: [
        { icon: "⚡", label: "Power Output", value: "10 kVA / 8 kW" },
        { icon: "🔋", label: "Battery Type", value: "VRLA" },
        { icon: "🌡️", label: "Operating Temp", value: "0-40°C" },
      ]
    },
    { 
      name: "SEON 20KX", 
      power: "20 kVA", 
      color: "white", 
      image: "/crausal4.png",
      specs: [
        { icon: "⚡", label: "Power Output", value: "20 kVA / 16 kW" },
        { icon: "🔌", label: "Input Voltage", value: "3-Phase" },
        { icon: "🛡️", label: "Protection", value: "Overload" },
      ]
    },
    { 
      name: "SEON 30KX",
      power: "30 kVA", 
      color: "white", 
      image: "/cr1.png",
      specs: [
        { icon: "⚡", label: "Power Output", value: "30 kVA / 24 kW" },
        { icon: "🌐", label: "Connectivity", value: "SNMP, USB" },
        { icon: "⚙️", label: "Efficiency", value: ">95%" },
      ]
    },
  ]

  useEffect(() => {
    if (isAnyProductHovered) return

    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % products.length)
    }, 9000) 

    return () => clearInterval(interval)
  }, [isAnyProductHovered, products.length])

  return (
    <div
      className="relative w-full h-full flex items-center justify-center"
    >
      {products.map((product, i) => (
        <div
          key={i}
          className={`
            absolute inset-0 flex items-center justify-center 
            transition-opacity duration-700 
            ${i === current ? "opacity-100 z-10" : "opacity-0 -z-10"} 
            group 
          `}
          onMouseEnter={() => setIsAnyProductHovered(true)}
          onMouseLeave={() => setIsAnyProductHovered(false)}
        >
          {/* MODIFIED: The main card container is now directly the floating element.
              Removed the 'white container' by adjusting the direct styling of this div. */}
          <div
            className={`
              relative w-96 h-96 rounded-2xl shadow-2xl 
              flex items-center justify-center
              transition-all duration-300 ease-in-out
              ${!isAnyProductHovered ? "animate-float" : ""}
            `}
          >
            {/* This is now the smaller "placeholder" background for the image */}
            <div 
              className={`
                absolute inset-x-4 bottom-4 h-72 {/* MODIFIED: Shorter height */}
                bg-gradient-to-br from-${product.color}/20 to-accent/30 
                rounded-2xl z-0 shadow-lg
              `}
            >
              {/* This is just the background element now */}
            </div>

            {/* This is the image, now significantly larger and positioned to "break out" */}
            <img 
              src={product.image || "/cr1.png"} 
              alt={product.name} 
              className={`
                absolute top-0 left-1/2 -translate-x-1/2 -translate-y-8 {/* MODIFIED: Positioned higher */}
                w-full h-[400px] {/* MODIFIED: Taller image */}
                object-cover group-hover:scale-105 
                transition-transform duration-300 z-20 {/* MODIFIED: Higher z-index */}
              `}
            />

            {/* Product Title and Power (z-30, so it's above the image) */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col items-center justify-end p-4 z-30 {/* MODIFIED: Stronger gradient and higher z-index */}">
              <div className="text-center">
                <div className="text-3xl font-mono font-bold text-white mb-1">{product.name}</div>
                <div className="text-sm text-white/90">{product.power}</div>
              </div>
            </div>

            {/* Detail Box - (z-40, so it's on top of everything) */}
            <div 
              className={`
                absolute inset-0 bg-gradient-to-br from-gray-700 to-gray-900 
                rounded-2xl p-6 flex flex-col justify-center items-start space-y-4
                transform transition-all duration-500 ease-in-out
                ${isAnyProductHovered ? "translate-x-0 translate-y-0 opacity-100 z-40" : "translate-x-full translate-y-full opacity-0 -z-10"} {/* MODIFIED: Higher z-index */}
              `}
              style={{
                transform: isAnyProductHovered ? 'translate(0, 0) scale(1)' : 'translate(50%, 50%) scale(0.8)',
                transformOrigin: 'bottom right'
              }}
            >
              <h3 className="text-2xl font-mono font-bold text-white mb-4">Specifications</h3>
              {product.specs.map((spec, sIdx) => (
                <div key={sIdx} className="flex items-center gap-3 text-white">
                  <span className="text-xl">{spec.icon}</span>
                  <div>
                    <p className="text-sm text-gray-300">{spec.label}</p>
                    <p className="font-bold text-lg">{spec.value}</p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      ))}

      {/* Indicators */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {products.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-2 h-2 rounded-full transition-all ${i === current ? "bg-accent w-8" : "bg-border"}`}
          />
        ))}
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}