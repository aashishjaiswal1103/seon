"use client"

import { useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { ChevronRight } from "lucide-react"
import ProductFilterBar from "@/components/product-filter-bar"

// This type matches the 'select' in the parent page component
type Product = {
  id: string;
  name: string;
  category: string;
  powerRange: string | null;
  imageUrl: string | null;
}

export default function ProductsContent({ allProducts }: { allProducts: Product[] }) {
  const searchParams = useSearchParams()
  const activeCategory = searchParams.get("category")

  // New categories from your image
  const categories = [
    { id: "UPS", name: "UPS" },
    { id: "Cooling", name: "Cooling & Modular Data Center" },
    { id: "Battery", name: "Battery" },
    { id: "PV Inverter", name: "PV Inverter" },
    { id: "Energy Storage", name: "Energy Storage System" },
    { id: "EV Charger", name: "EV Charger" },
  ];

  const displayProducts = activeCategory
    ? allProducts.filter(p => p.category === activeCategory)
    : allProducts

  return (
    <>
      <ProductFilterBar categories={categories} activeCategory={activeCategory || undefined} />

      {/* Product Grid */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          {displayProducts.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              <h3 className="text-xl font-semibold">No Products Found</h3>
              <p>No active products match this category.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayProducts.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  className="glass p-8 rounded-2xl hover:shadow-lg hover:shadow-accent/20 transition-all duration-300 cursor-pointer group pointer-events-auto"
                >
                  <div className="w-full h-48 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg mb-6 flex items-center justify-center group-hover:from-primary/20 group-hover:to-accent/20 transition-all duration-300 overflow-hidden">
                    <Image
                      src={product.imageUrl || "/placeholder.jpg"}
                      alt={product.name}
                      width={160}
                      height={160}
                      className="w-32 h-32 object-contain"
                    />
                  </div>
                  <h3 className="text-xl font-mono font-bold mb-2">{product.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Power: <span className="text-accent font-semibold">{product.powerRange || 'N/A'}</span>
                  </p> {/* <-- THIS IS THE CORRECTED LINE (was </Lp>) */}
                  <div className="text-accent font-mono text-sm hover:gap-2 flex items-center gap-1 transition-all duration-300">
                    View Details
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}