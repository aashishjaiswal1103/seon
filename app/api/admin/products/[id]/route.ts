import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth/next";
import { z } from "zod";
import { revalidatePath } from "next/cache"; // <-- IMPORT ADDED

// --- Zod schema for validating UPDATED product data ---
const powerModelUpdateSchema = z.object({
  id: z.string().optional(), // ID is needed for updates
  name: z.string().min(1),
  power: z.string().nullable().optional(),
  details: z.any().nullable().optional(),
});

const productUpdateSchema = z.object({
  name: z.string().min(3).optional(),
  category: z.string().min(1).optional(),
  powerRange: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  status: z.string().optional(),
  imageUrl: z.string().url().nullable().optional(),
  brochureUrl: z.string().url().nullable().optional(),
  features: z.array(z.string()).optional(),
  powerModels: z.array(powerModelUpdateSchema).optional(),
});
// ---

// --- GET Handler: Fetch a single product by ID (with relations) ---
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const productId = params.id;
  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        powerModels: true, // Include the models
      }
    });

    if (!product) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }
    return NextResponse.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
// ---

// --- PUT Handler: Update a product by ID (with relations) ---
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const productId = params.id;

  try {
    const body = await req.json();
    const data = productUpdateSchema.parse(body);
    
    const { powerModels, ...productData } = data;

    // We must handle power model updates in a transaction
    const transaction = [];

    // 1. Update the simple product data
    transaction.push(
      prisma.product.update({
        where: { id: productId },
        data: productData,
      })
    );

    if (powerModels) {
      // 2. Delete any models that are no longer in the list
      transaction.push(
        prisma.powerModel.deleteMany({
          where: {
            productId: productId,
            NOT: {
              id: { in: powerModels.map(m => m.id).filter(Boolean) as string[] },
            },
          },
        })
      );

      // 3. Upsert (Update or Create) all models in the new list
      for (const model of powerModels) {
        transaction.push(
          prisma.powerModel.upsert({
            where: { id: model.id || `new-${Math.random()}` }, // Use a dummy ID for creation
            create: {
              name: model.name,
              power: model.power,
              details: model.details,
              product: { connect: { id: productId } },
            },
            update: {
              name: model.name,
              power: model.power,
              details: model.details,
            },
          })
        );
      }
    }

    // Execute all operations in a single transaction
    const result = await prisma.$transaction(transaction);

    // --- ADDED THIS SECTION ---
    // Revalidate the product list page and this product's detail page
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    // --- END ---

    return NextResponse.json(result[0]); // Return the updated product

  } catch (error: any) {
    console.error("Error updating product:", error);
     if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid data", errors: error.errors }, { status: 400 });
    }
    if (error.code === 'P2025') {
        return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }
    if (error.code === 'P2002' && error.meta?.target?.includes('name')) {
        return NextResponse.json({ message: "A product with this name already exists." }, { status: 409 });
    }
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
// ---

// --- DELETE Handler: Delete a product by ID ---
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const productId = params.id;
  try {
    // Deleting the product will also delete all related power models (due to `onDelete: Cascade`)
    await prisma.product.delete({
      where: { id: productId },
    });

    // --- ADDED THIS SECTION ---
    // Revalidate the product list page and this product's (now deleted) page
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    // --- END ---

    return NextResponse.json({ message: "Product deleted successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("Error deleting product:", error);
    if (error.code === 'P2025') {
        return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
// ---