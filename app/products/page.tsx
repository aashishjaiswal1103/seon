import { prisma } from "@/lib/prisma"
import Navigation from "@/components/navigation"
import Footer from "@/components/footer"
import ProductsContent from "./products-content"

export default async function ProductsPage() {

  // Fetch all products from the database on the server
  const allProducts = await prisma.product.findMany({
    where: { status: 'active' }, // Only show active products
    orderBy: { createdAt: 'desc' },
    select: { // Only select fields needed for the list page
      id: true,
      name: true,
      category: true,
      powerRange: true, // <-- CHANGED
      imageUrl: true,
    }
  });

  return (
    <main className="bg-background">
      <Navigation />

      <section className="relative min-h-80 flex items-center justify-center pt-32 pb-16 px-4">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/30 to-accent/20 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 text-center space-y-6">
          <h1 className="text-5xl md:text-6xl font-mono font-bold">Explore SEON's Range</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Reliable, intelligent, and efficient power solutions for every industry.
          </p>
        </div>
      </section>
      
      {/* We pass the simplified product list to the client component */}
      <ProductsContent allProducts={allProducts} />

      <Footer />
    </main>
  )
}