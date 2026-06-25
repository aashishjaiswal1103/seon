import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft } from "lucide-react"

// This component will be rendered by Suspense as a fallback
export default function Loading() {
  const specs = Array(4).fill(0)
  const features = Array(8).fill(0)

  return (
    <main className="bg-background">
      {/* Fake Navigation */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border h-16" />

      {/* Skeleton Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        <div className="relative z-10 container mx-auto px-4">
          {/* Back Button */}
          <div className="inline-flex items-center gap-2 text-accent/50 mb-8">
            <ArrowLeft className="w-4 h-4" />
            Back to Products
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Image Skeleton */}
            <Skeleton className="relative h-96 w-full rounded-2xl" />

            {/* Product Info Skeleton */}
            <div className="space-y-8">
              <div>
                <Skeleton className="h-14 w-3/4 mb-3" />
                <Skeleton className="h-8 w-1/3" />
              </div>

              <div className="space-y-3">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-3/4" />
              </div>

              {/* Specs Grid Skeleton */}
              <div className="grid grid-cols-2 gap-4">
                {specs.map((_, i) => (
                  <Skeleton key={i} className="h-24 w-full rounded-lg" />
                ))}
              </div>

              {/* Button Skeleton */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Skeleton className="h-12 w-48" />
                <Skeleton className="h-12 w-40" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Skeleton */}
      <section className="py-20 px-4 bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto">
          <Skeleton className="h-12 w-1/2 mx-auto mb-12" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}