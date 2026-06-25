import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { partnerFormSchema } from "@/lib/schemas"; // Import the partner schema
import { ZodError } from "zod";

// --- IMPORTANT: CHANGE THIS TO YOUR EMAIL ---
const NOTIFICATION_EMAIL = "v98798728@gmail.com";
// --- IMPORTANT: CHANGE THIS TO YOUR EMAIL ---

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = partnerFormSchema.parse(body); // Use the partner schema

    // 1. Save to database
    await prisma.partnerApplication.create({ // Save to the 'PartnerApplication' table
      data: {
        // Prisma expects the data to match the schema exactly
        company: data.company,
        businessType: data.businessType,
        location: data.location,
        contact: data.contact,
        phone: data.phone,
        email: data.email,
      },
    });

    // 2. Send email notification
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: NOTIFICATION_EMAIL,
      subject: "New Partner Application - SEON Project",
      html: `
        <h1>New Partner Application</h1>
        <p><strong>Company:</strong> ${data.company}</p>
        <p><strong>Business Type:</strong> ${data.businessType}</p>
        <p><strong>Location:</strong> ${data.location}</p>
        <p><strong>Contact Person:</strong> ${data.contact}</p>
        <p><strong>Phone:</strong> ${data.phone}</p>
        <p><strong>Email:</strong> ${data.email}</p>
      `,
    });

    return NextResponse.json({ message: "Application received successfully!" }, { status: 200 });

  } catch (error) {
    console.error("Error processing partner form:", error);

    if (error instanceof ZodError) {
      return NextResponse.json(
        { message: "Invalid form data", errors: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "An internal server error occurred." },
      { status: 500 }
    );
  }
}