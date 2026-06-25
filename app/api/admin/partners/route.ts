// app/api/admin/partners/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth/next";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const partners = await prisma.partnerApplication.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(partners);
}