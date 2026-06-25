import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { supportFormSchema } from "@/lib/schemas"; // Support schema
import { ZodError } from "zod";

// --- IMPORTANT: CHANGE THIS TO YOUR EMAIL ---
const NOTIFICATION_EMAIL = "v98798728@gmail.com";
// --- IMPORTANT: CHANGE THIS TO YOUR EMAIL ---

export async function POST(req: Request) {
  try {
    // Now we expect JSON data, not FormData
    const body = await req.json();

    // 1. Validate the text fields using the Zod schema
    const data = supportFormSchema.parse(body);

    // 2. Save ticket details to your database (no image URL)
    await prisma.supportTicket.create({ // Save to 'SupportTicket' table
      data: {
        name: data.name,
        email: data.email,
        productType: data.productType,
        issue: data.issue,
        // imageUrl field is optional in the schema, so we just don't include it
      },
    });

    // 3. Send email notification (without attachment link)
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: NOTIFICATION_EMAIL,
      subject: "New Support Ticket - SEON Project",
      html: `
        <h1>New Support Ticket</h1>
        <p><strong>Name:</strong> ${data.name}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Product Type:</strong> ${data.productType}</p>
        <p><strong>Issue:</strong> ${data.issue}</p>
        <p><strong>Attachment:</strong> None</p>
      `,
    });

    return NextResponse.json({ message: "Support ticket submitted successfully!" }, { status: 200 });

  } catch (error) {
    console.error("Error processing support form:", error);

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