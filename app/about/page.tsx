"use client"

import Link from "next/link"
import { Award, Zap, Users, Globe } from "lucide-react"
import Navigation from "@/components/navigation"
import Footer from "@/components/footer"

export default function AboutPage() {
  const milestones = [
    { year: "2015", title: "Founded", desc: "SEON Energy Systems established" },
    { year: "2017", title: "First Product", desc: "Launched SEON 5KX UPS system" },
    { year: "2019", title: "Expansion", desc: "Opened regional offices across Asia" },
    { year: "2022", title: "Innovation", desc: "Introduced IoT monitoring platform" },
    { year: "2024", title: "Global Leader", desc: "Serving 300+ businesses worldwide" },
  ]

  const values = [
    {
      icon: Zap,
      title: "Innovation",
      desc: "Cutting-edge technology for tomorrow's power needs",
    },
    {
      icon: Users,
      title: "Reliability",
      desc: "24/7 support and unmatched service quality",
    },
    {
      icon: Globe,
      title: "Sustainability",
      desc: "Eco-friendly solutions for a better future",
    },
    {
      icon: Award,
      title: "Excellence",
      desc: "Industry-leading efficiency and performance",
    },
  ]

  return (
    <main className="bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative min-h-96 flex items-center justify-center pt-32 pb-16 px-4">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/30 to-accent/20 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 text-center space-y-6">
          <h1 className="text-5xl md:text-6xl font-mono font-bold">Innovation. Engineered.</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Empowering industries with intelligent energy systems since 2015.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-4xl font-mono font-bold">Our Story</h2>
              <p className="text-muted-foreground leading-relaxed">
                Founded in 2015, SEON Energy Systems emerged from a simple vision: to revolutionize how industries
                access reliable, intelligent power. What started as a small team of engineers has grown into a global
                leader in UPS technology.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Today, we power over 300 businesses across multiple continents, from small enterprises to large
                industrial operations. Our commitment to innovation, reliability, and sustainability drives everything
                we do.
              </p>
            </div>

            {/* Timeline */}
            <div className="space-y-6">
              {milestones.map((milestone, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-4 h-4 bg-accent rounded-full" />
                    {i < milestones.length - 1 && <div className="w-1 h-16 bg-border mt-2" />}
                  </div>
                  <div className="pb-6">
                    <p className="font-mono font-bold text-accent">{milestone.year}</p>
                    <p className="font-mono font-bold">{milestone.title}</p>
                    <p className="text-sm text-muted-foreground">{milestone.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-20 px-4 bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto">
          <h2 className="text-4xl font-mono font-bold text-center mb-16">Our Core Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, i) => (
              <div key={i} className="glass p-8 rounded-2xl text-center">
                <value.icon className="w-12 h-12 text-accent mx-auto mb-4" />
                <h3 className="font-mono font-bold text-lg mb-2">{value.title}</h3>
                <p className="text-sm text-muted-foreground">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <h2 className="text-4xl font-mono font-bold text-center mb-16">Certifications & Awards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { cert: "ISO 9001:2015", desc: "Quality Management" },
              { cert: "ISO 14001:2015", desc: "Environmental Management" },
              { cert: "IEC 62040-1", desc: "UPS Safety Standards" },
            ].map((item, i) => (
              <div
                key={i}
                className="glass p-8 rounded-2xl text-center hover:shadow-lg hover:shadow-accent/20 transition-all duration-500 ease-in-out"
              >
                <Award className="w-12 h-12 text-accent mx-auto mb-4" />
                <p className="font-mono font-bold mb-2">{item.cert}</p>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary/5 to-accent/5">
        <div className="container mx-auto text-center space-y-6">
          <h2 className="text-4xl font-mono font-bold">Ready to Power Your World?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join hundreds of businesses that trust SEON for their power needs.
          </p>
          <Link href="/contact" className="w-full px-6 py-3 bg-accent text-accent-foreground rounded-lg font-mono font-semibold hover:shadow-lg hover:shadow-accent/50  hover:scale-102 hover:font-extrabold hover transition-all duration-300 disabled:opacity-50" >
            Get in Touch
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  )
}
