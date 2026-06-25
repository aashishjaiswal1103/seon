import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Your database client
import { resend } from "@/lib/resend";   // Your email client
import { contactFormSchema } from "@/lib/schemas"; // Your validation schema
import { ZodError } from "zod";         // For handling validation errors

// --- IMPORTANT: CHANGE THIS TO YOUR EMAIL ---
const NOTIFICATION_EMAIL = "v98798728@gmail.com";
// --- IMPORTANT: CHANGE THIS TO YOUR EMAIL ---

export async function POST(req: Request) {
  try {
    // 1. Get the data from the request body
    const body = await req.json();

    // 2. Validate the data using the Zod schema
    const data = contactFormSchema.parse(body);

    // 3. Save the validated data to your database
    await prisma.contactMessage.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        message: data.message,
      },
    });

    // 4. Send an email notification using Resend
    await resend.emails.send({
      from: "onboarding@resend.dev", // Use your verified domain in production
      to: NOTIFICATION_EMAIL,         // Sends email TO YOU
      subject: "New Contact Form Submission - SEON Project",
      html: `
        <h1>New Contact Message</h1>
        <p><strong>Name:</strong> ${data.name}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Phone:</strong> ${data.phone || 'N/A'}</p>
        <hr>
        <p><strong>Message:</strong></p>
        <p>${data.message}</p>
      `,
    });

    // 5. Send a success response back to the form
    return NextResponse.json({ message: "Message received successfully!" }, { status: 200 });

  } catch (error) {
    console.error("Error processing contact form:", error);

    // Handle validation errors specifically
    if (error instanceof ZodError) {
      return NextResponse.json(
        { message: "Invalid form data", errors: error.errors },
        { status: 400 } // Bad Request
      );
    }

    // Handle other potential errors
    return NextResponse.json(
      { message: "An internal server error occurred." },
      { status: 500 } // Internal Server Error
    );
  }
}