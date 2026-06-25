"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowLeft,
  Download,
  Check,
  // Settings, // Removed
  // Zap, // Removed
  // Shield, // Removed
  // Cpu, // Removed
} from "lucide-react" // Icons for other sections
import Navigation from "@/components/navigation"
import Footer from "@/components/footer"
import EnquiryForm from "@/components/enquiry-form"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import { type Product, type PowerModel } from "@prisma/client"

// This type includes the relation
type ProductWithModels = Product & {
  powerModels: PowerModel[]
}

// This type matches the 'select' in the parent page component
type RelatedProduct = {
  id: string
  name: string
  powerRange: string | null
  imageUrl: string | null
}

export default function ProductDetailContent({
  product,
  relatedProducts,
}: {
  product: ProductWithModels
  relatedProducts: RelatedProduct[]
}) {
  const [showEnquiryForm, setShowEnquiryForm] = useState(false)

  return (
    <main className="bg-background text-foreground relative overflow-hidden">
      <Navigation />

      {/* --- Background Gradient Glows (Added Orange) --- */}
      <div className="absolute inset-0 -z-10 opacity-40 overflow-hidden">
        <div className="absolute top-0 left-0 w-[50rem] h-[50rem] bg-gradient-to-r from-primary/30 to-accent/30 rounded-full blur-3xl animate-pulse -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-[50rem] h-[50rem] bg-gradient-to-l from-accent/30 to-primary/30 rounded-full blur-3xl animate-pulse delay-2000 translate-x-1/2 translate-y-1/2" />
        {/* --- NEW ORANGE GRADIENT --- */}
        <div className="absolute top-1/3 right-1/4 w-[40rem] h-[40rem] bg-gradient-to-r from-orange-500/30 to-orange-400/30 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* --- 1. Hero Section --- */}
      <section className="container mx-auto px-4 pt-32 lg:pt-40 pb-16 text-center relative z-10">
        {/* Back Button */}
        <div className="text-left mb-8">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-accent hover:text-accent/80 transition-colors text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Products
          </Link>
        </div>

        {/* Product Info */}
        <div className="max-w-3xl mx-auto mb-8">
          <Badge
            variant="outline"
            className="mb-4 bg-accent/10 border-accent/30 text-accent"
          >
            {product.category}
          </Badge>
          <h1 className="text-5xl md:text-6xl font-extrabold font-mono tracking-tighter mb-4">
            {product.name}
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            {product.description || "No description available."}
          </p>
        </div>

        {/* CTAs (Enhanced) */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <button
            onClick={() => setShowEnquiryForm(true)}
            className="px-8 py-3 bg-accent text-accent-foreground rounded-lg font-semibold hover:bg-accent/90 transition-all duration-300 shadow-lg hover:shadow-accent/40 transform hover:-translate-y-0.5"
          >
            Enquire Now
          </button>
          {product.brochureUrl && (
            <a
              href={product.brochureUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3 border-2 border-accent text-accent rounded-lg font-semibold hover:bg-accent/10 transition-all duration-300 inline-flex items-center justify-center gap-2 shadow-sm transform hover:-translate-y-0.5"
            >
              <Download className="w-4 h-4" />
              Download Brochure
            </a>
          )}
        </div>

        {/* Product Image (Enhanced "Glass" Panel) */}
        <div className="relative max-w-4xl mx-auto flex items-center justify-center p-8 bg-white/5 dark:bg-black/10 rounded-3xl overflow-hidden backdrop-blur-sm border border-white/10">
          <Image
            src={product.imageUrl || "/placeholder.jpg"}
            alt={product.name}
            width={700}
            height={450}
            className="w-full h-auto max-h-[500px] object-contain"
            priority
          />
        </div>
      </section>

      {/* --- 2. Specs Section (REMOVED) --- */}

      {/* --- 3. Key Features Section (Redesigned) --- */}
      <section className="container mx-auto py-20 lg:py-24 px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24 items-center max-w-6xl mx-auto">
          {/* Left: Image (Enhanced "Glass" Panel) */}
          <div className="relative flex items-center justify-center p-8 bg-white/5 dark:bg-black/10 rounded-2xl aspect-[4/3] backdrop-blur-sm border border-white/10">
            <Image
              src={product.imageUrl || "/placeholder.jpg"}
              alt="Key Features"
              width={400}
              height={300}
              className="w-full h-full object-contain"
            />
          </div>

          {/* Right: HEADING + Feature List (Redesigned) */}
          <div className="flex flex-col justify-center gap-8">
            <h2
              className="text-5xl md:text-6xl font-extrabold font-mono tracking-tight text-accent"
              style={{ fontStyle: "italic" }}
            >
              Key Features
            </h2>

            {product.features.length > 0 ? (
              <ul className="space-y-3">
                {product.features.slice(0, 4).map((feature: string, i: number) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 bg-accent/5 border border-accent/10 rounded-lg p-4 transition-all hover:bg-accent/10 hover:border-accent/30"
                  >
                    <Check className="w-5 h-5 text-accent flex-shrink-0" />
                    <span className="text-base text-foreground/90">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-lg">
                No features listed for this product.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* --- 4. Models Section (Enhanced) --- */}
      {product.powerModels.length > 0 && (
        <section className="py-20 lg:py-24 px-4 bg-background border-t border-border/50 relative z-10">
          <div className="container mx-auto">
            <h2 className="text-4xl font-extrabold font-mono tracking-tight mb-12 text-center">
              Available Models
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {product.powerModels.map((model: PowerModel) => (
                <Card
                  key={model.id}
                  className="bg-card border-border/50 hover:shadow-xl hover:border-accent/50 hover:bg-accent/5 transition-all duration-300"
                >
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold text-accent">
                      {model.name}
                    </CardTitle>
                    {model.power && (
                      <p className="text-muted-foreground text-base pt-1">
                        Power: {model.power}
                      </p>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {model.details &&
                    typeof model.details === "object" &&
                    !Array.isArray(model.details) ? (
                      <ul className="space-y-2 text-sm">
                        {Object.entries(model.details).map(
                          ([key, value]) => (
                            <li
                              key={key}
                              className="flex items-center gap-2 text-muted-foreground"
                            >
                              <Check className="w-4 h-4 text-accent" />
                              <strong className="text-foreground capitalize">
                                {key}:
                              </strong>{" "}
                              {String(value)}
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No additional details.
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* --- 5. Other Products Section (Enhanced) --- */}
      {relatedProducts.length > 0 && (
        <section className="py-20 lg:py-24 px-4 bg-background border-t border-border/50 relative z-10">
          <div className="container mx-auto">
            <h2 className="text-4xl font-extrabold font-mono tracking-tight mb-12 text-center">
              Other Products
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {relatedProducts.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.id}`}
                  className="group block bg-card p-6 rounded-2xl border border-border/50 hover:border-accent/50 hover:shadow-lg hover:bg-accent/5 transition-all duration-300 h-full flex flex-col"
                >
                  <div className="w-full aspect-[4/3] bg-muted/50 rounded-lg mb-4 flex items-center justify-center overflow-hidden border border-border/50">
                    <Image
                      src={p.imageUrl || "/placeholder.jpg"}
                      alt={p.name}
                      width={300}
                      height={225}
                      className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="font-bold text-xl text-foreground mb-2 group-hover:text-accent transition-colors duration-300">
                    {p.name}
                  </h3>
                  <p className="text-base text-muted-foreground flex-grow">
                    Power: {p.powerRange || "N/A"}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Enquiry Modal */}
      <Dialog open={showEnquiryForm} onOpenChange={setShowEnquiryForm}>
        <DialogContent className="sm:max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold font-mono">
              Enquire About {product.name}
            </DialogTitle>
          </DialogHeader>
          <EnquiryForm
            productName={product.name}
            onClose={() => setShowEnquiryForm(false)}
          />
        </DialogContent>
      </Dialog>

      <Footer />
    </main>
  )
}