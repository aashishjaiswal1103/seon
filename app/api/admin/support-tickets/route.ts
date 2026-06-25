// app/api/admin/support-tickets/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth/next";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
      const tickets = await prisma.supportTicket.findMany({ 
          orderBy: { createdAt: 'desc' } 
      });
      return NextResponse.json(tickets);
  } catch (error) {
      console.error("Error fetching support tickets:", error);
      return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
