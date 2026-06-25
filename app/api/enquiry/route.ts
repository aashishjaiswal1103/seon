import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { enquiryFormSchema } from "@/lib/schemas"; // Import the correct schema
import { ZodError } from "zod";

// --- IMPORTANT: CHANGE THIS TO YOUR EMAIL ---
const NOTIFICATION_EMAIL = "v98798728@gmail.com";
// --- IMPORTANT: CHANGE THIS TO YOUR EMAIL ---

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = enquiryFormSchema.parse(body); // Use the enquiry schema

    // 1. Save to database
    await prisma.enquiry.create({ // Save to the 'Enquiry' table
      data: {
        productName: data.productName,
        name: data.name,
        email: data.email,
        phone: data.phone,
        company: data.company,
        message: data.message,
      },
    });

    // 2. Send email notification
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: NOTIFICATION_EMAIL,
      subject: `New Enquiry for ${data.productName} - SEON Project`, // Dynamic subject
      html: `
        <h1>New Product Enquiry</h1>
        <p><strong>Product:</strong> ${data.productName}</p>
        <p><strong>Name:</strong> ${data.name}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Phone:</strong> ${data.phone}</p>
        <p><strong>Company:</strong> ${data.company || 'N/A'}</p>
        <hr>
        <p><strong>Message:</strong></p>
        <p>${data.message || 'N/A'}</p>
      `,
    });

    return NextResponse.json({ message: "Enquiry received successfully!" }, { status: 200 });

  } catch (error) {
    console.error("Error processing enquiry form:", error);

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