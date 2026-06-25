"use client"

import Link from "next/link"

interface ProductFilterBarProps {
  categories: Array<{ id: string; name: string }>
  activeCategory?: string
}

export default function ProductFilterBar({ categories, activeCategory }: ProductFilterBarProps) {
  return (
    <div className="sticky top-20 z-40 bg-background/95 backdrop-blur-md border-b border-border py-4 pointer-events-auto">
      <div className="container mx-auto px-4">
        <div className="flex gap-2 justify-center overflow-x-auto pb-2">
          <Link
            href="/products"
            className={`px-4 py-2 rounded-lg font-mono text-sm whitespace-nowrap transition-all duration-300 pointer-events-auto cursor-pointer ${
              !activeCategory ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            All Products
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.id}`}
              className={`px-4 py-2 rounded-lg font-mono text-sm whitespace-nowrap transition-all duration-300 pointer-events-auto cursor-pointer ${
                activeCategory === category.id
                  ? "bg-accent text-accent-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
