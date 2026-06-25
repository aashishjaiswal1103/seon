import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth/next";
import { z } from "zod";
import { revalidatePath } from "next/cache"; // <-- IMPORT ADDED

// --- Zod schema for validating NEW product data ---
const powerModelSchema = z.object({
  name: z.string().min(1),
  power: z.string().nullable().optional(),
  details: z.any().nullable().optional(),
});

const productSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  category: z.string().min(1, "Category is required"),
  powerRange: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  status: z.string().optional().default("active"),
  imageUrl: z.string().url("Invalid image URL").nullable().optional(),
  brochureUrl: z.string().url("Invalid brochure URL").nullable().optional(),
  features: z.array(z.string()).optional().default([]),
  powerModels: z.array(powerModelSchema).optional().default([]),
});
// ---

// --- GET Handler: Fetch all products (with relations) ---
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        powerModels: true, // Include the models
      }
    });
    return NextResponse.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
// ---

// --- POST Handler: Create a new product (with nested models) ---
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  // ---

  try {
    const body = await req.json();
    const data = productSchema.parse(body);

    const newProduct = await prisma.product.create({
      data: {
        name: data.name,
        category: data.category,
        powerRange: data.powerRange,
        description: data.description,
        status: data.status,
        imageUrl: data.imageUrl,
        brochureUrl: data.brochureUrl,
        features: data.features,
        // Create the nested power models at the same time
        powerModels: {
          create: data.powerModels.map(model => ({
            name: model.name,
            power: model.power,
            details: model.details,
          })),
        },
      },
    });

    // --- ADDED THIS SECTION ---
    // Revalidate the product list page and the new product's detail page
    revalidatePath("/products");
    revalidatePath(`/products/${newProduct.id}`);
    // --- END ---

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error: any) {
    console.error("Error creating product:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid data", errors: error.errors }, { status: 400 });
    }
    if (error.code === 'P2002' && error.meta?.target?.includes('name')) {
        return NextResponse.json({ message: "A product with this name already exists." }, { status: 409 });
    }
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
// ---