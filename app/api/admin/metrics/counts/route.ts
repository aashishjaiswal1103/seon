import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth/next";

export async function GET(req: Request) {
  // --- Protect Route ---
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  // ---

  try {
    const enquiryCount = await prisma.enquiry.count();
    // Count only tickets that haven't been marked 'resolved' (adjust status value if needed)
    const openSupportTicketCount = await prisma.supportTicket.count({
      // where: { status: { not: 'resolved' } } // Add status field to SupportTicket model if needed
    });
    // Count only applications marked 'pending' (adjust status value if needed)
    const pendingPartnerCount = await prisma.partnerApplication.count({
     // where: { status: 'pending' } // Add status field to PartnerApplication model if needed
    });
     const productCount = await prisma.product.count({
       where: { status: 'active' }
     });


    return NextResponse.json({
      totalEnquiries: enquiryCount,
      openSupportTickets: openSupportTicketCount, // Adjust if you add status filtering
      pendingPartnerApplications: pendingPartnerCount, // Adjust if you add status filtering
      activeProducts: productCount,
    });
  } catch (error) {
    console.error("Error fetching metric counts:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}