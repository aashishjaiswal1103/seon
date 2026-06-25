import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import ProductDetailContent from "./product-detail-content"
import type { Metadata } from "next"

type Props = {
  params: { id: string }
}

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // --- FIX IS HERE: We must await params ---
  const resolvedParams = await params;
  
  try {
    const product = await prisma.product.findUnique({
      where: { id: resolvedParams.id }, // Use the resolved ID
      select: { name: true, description: true },
    })

    if (!product) {
      return { title: "Product Not Found" }
    }

    return {
      title: `${product.name} | SEON`,
      description: product.description || "Explore SEON's high-quality power solutions.",
    }
  } catch (error) {
    return {
      title: "Error",
      description: "Could not load product details.",
    }
  }
}

// This is the main Server Component
export default async function ProductDetailPage({ params }: Props) {
  // --- FIX IS HERE: We must await params ---
  const resolvedParams = await params;
  const { id } = resolvedParams; // Get id from the resolved params

  const fetchProduct = async () => {
    try {
      const product = await prisma.product.findUnique({
        where: { id: id }, // This will now be a string
        include: {
          powerModels: { // Fetch all associated power models
            orderBy: { name: 'asc' }
          },
        },
      })

      // 2. NOW, check if the product exists and is active
      if (!product || product.status !== 'active') {
        notFound() // Triggers the 404 page
      }
      // --- END FIX ---

      // Fetch related products from the same category
      const relatedProducts = await prisma.product.findMany({
        where: {
          category: product.category,
          status: 'active',
          NOT: {
            id: product.id,
          },
        },
        take: 3,
        select: {
          id: true,
          name: true,
          powerRange: true,
          imageUrl: true,
        },
      })

      return { product, relatedProducts }
    } catch (error) {
      console.error("Failed to fetch product:", error)
      notFound()
    }
  }

  const { product, relatedProducts } = await fetchProduct()

  return (
    <ProductDetailContent product={product} relatedProducts={relatedProducts} />
  )
}