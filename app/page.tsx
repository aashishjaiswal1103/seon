"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ChevronRight, Zap, Shield, Headphones } from "lucide-react"
import Navigation from "@/components/navigation"
import ProductCarousel from "@/components/product-carousel"
import TestimonialCarousel from "@/components/testimonial-carousel"
import CustomersCarousel from "@/components/customers-carousel"
import Footer from "@/components/footer"

export default function Home() {
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <main className="bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Background gradient glow */}
        <div className="absolute inset-0 opacity-40">
          <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-gradient-to-r from-primary/30 to-accent/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-gradient-to-l from-accent/30 to-primary/20 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 container mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: Headline and CTA */}
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-4">
              <h1 className="text-6xl md:text-7xl font-mono font-bold tracking-tight text-balance">
                RELIABLE POWER.
                <br />
                <span className="text-accent">INTELLIGENT DESIGN.</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
                Smart UPS solutions built for industries that never stop. Power your world with precision and
                confidence.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/products"
                className="px-6 py-3 bg-accent text-accent-foreground rounded-lg font-mono font-semibold hover:shadow-lg hover:shadow-accent/50 transition-all duration-300 inline-flex items-center justify-center gap-2"
              >
                Explore Products
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                href="/partner"
                className="px-6 py-3 border-2 border-accent text-accent rounded-lg font-mono font-semibold hover:bg-accent/10 transition-all duration-300 inline-flex items-center justify-center gap-2"
              >
                Become a Partner
              </Link>
            </div>
          </div>

          {/* Right: Product Carousel */}
          <div className="relative h-154 md:h-full min-h-96">
            <ProductCarousel />
          </div>
        </div>
      </section>

      {/* Key Highlights */}
      <section className="py-20 px-4 bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Zap,
                title: "Energy Efficient",
                description: "Lower consumption, smarter delivery with adaptive load response.",
              },
              {
                icon: Shield,
                title: "Smart Power Management",
                description: "Adaptive load response and real-time monitoring for optimal performance.",
              },
              {
                icon: Headphones,
                title: "24/7 Support Network",
                description: "Human + AI assistance always ready to power your world.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="glass p-8 rounded-2xl hover:shadow-xl  hover:shadow-accent/20 transition-all duration-300 group cursor-pointer"
              >
                <item.icon className="w-12 h-12 text-primary group-hover:text-accent transition-all duration-300 mb-4" />
                <h3 className="text-xl font-mono font-bold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Types with Filter Bar */}
<section className="py-20 px-4">
  <div className="container mx-auto">
    <h2 className="text-4xl md:text-5xl font-mono font-bold text-center mb-16">Our Product Range</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[
        // STEP 1: Add a unique 'imageUrl' to each object
        { name: "Solar Products", desc: "Solar power solutions", id: "solar", imageUrl: "/crausal1.png" },
        { name: "UPS Systems", desc: "Uninterruptible power supply", id: "ups", imageUrl: "/crausal4.png" },
        { name: "Industrial UPS", desc: "Heavy-duty power systems", id: "industrial", imageUrl: "/crausal2.png" },
        { name: "Rack-Mount UPS", desc: "Data center solutions", id: "rack", imageUrl: "/cr1.png" },
        
      ].map((product, i) => (
        <Link
          key={i}
          href={`/products?category=${product.id}`}
          className="group glass p-8 rounded-2xl hover:border-accent transition-all duration-300"
        >
          <div className="w-full h-40 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg mb-4 flex items-center justify-center">
            <img
              // STEP 2: Use the unique 'product.imageUrl' here
              src={product.imageUrl}
              alt={product.name}
              className="w-50 h-50 object-cover"
            />
          </div>
          <h3 className="font-mono font-bold text-lg mb-1">{product.name}</h3>
          <p className="text-sm text-muted-foreground">{product.desc}</p>
        </Link>
      ))}
    </div>
  </div>
</section>

      {/* Featured Product */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary/5 to-accent/5">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative h-96 flex items-center justify-center">
              <img
                src="/crausal1.png"
                alt="SEON 5KX Pro"
                className="w-full h-full object-cover rounded-2xl"
              />
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="text-4xl font-mono text-accent mb-8 mt-[-10px] ">FEATURED PRODUCT</h3>
                <h2 className="text-xl md:text-3xl font-mono font-bold">SEON 5KX Pro</h2>
              </div>
              <ul className="space-y-3">
                {["98% Efficiency", "Pure Sine Wave Output", "Smart IoT Monitoring", "Modular Battery Expansion"].map(
                  (feature, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-accent rounded-full" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ),
                )}
              </ul>
              <Link
                href="/products/seon-5kx-pro"
                className="px-6 py-3 bg-accent text-accent-foreground rounded-lg font-mono font-semibold hover:shadow-lg hover:shadow-accent/50 transition-all duration-300 inline-block"
              >
                Enquire Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <h2 className="text-4xl md:text-5xl font-mono font-bold text-center mb-16">Trusted by Industry Leaders</h2>
          <TestimonialCarousel />
        </div>
      </section>

      {/* Customers Section with Logos */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <p className="text-center text-sm font-mono text-muted-foreground mb-12">
            TRUSTED BY 300+ BUSINESSES WORLDWIDE
          </p>
          <CustomersCarousel />
        </div>
      </section>

      <Footer />

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
      `}</style>
    </main>
  )
}
