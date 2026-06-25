import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth/next";
import { supabaseAdmin } from "@/lib/supabase";

// --- Make sure this matches the bucket name in Supabase ---
const SUPABASE_BUCKET = "product-files"; // Or "support-uploads" if reusing
// ---

export async function POST(req: Request) {
  // --- Protect Route ---
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  // ---

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ message: "No file provided." }, { status: 400 });
    }

    // Optional: Add size/type validation here if needed
    // if (file.size > 10 * 1024 * 1024) { // 10MB limit example
    //    return NextResponse.json({ message: "File exceeds 10MB limit." }, { status: 400 });
    // }
    // if (!['image/jpeg', 'image/png', 'application/pdf'].includes(file.type)) {
    //    return NextResponse.json({ message: "Invalid file type." }, { status: 400 });
    // }


    // Create a unique file name (e.g., using timestamp and original name)
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${fileName}`; // Store directly in the bucket root for simplicity

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from(SUPABASE_BUCKET)
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false, // Don't overwrite existing files (optional)
      });

    if (uploadError) {
      console.error("Supabase upload error:", uploadError);
      throw new Error(`Storage Error: ${uploadError.message}`);
    }

    // Get the public URL
    const { data: publicUrlData } = supabaseAdmin.storage
      .from(SUPABASE_BUCKET)
      .getPublicUrl(uploadData.path);

    if (!publicUrlData || !publicUrlData.publicUrl) {
       throw new Error("Could not get public URL after upload.");
    }

    // Return the public URL to the frontend
    return NextResponse.json({ url: publicUrlData.publicUrl }, { status: 200 });

  } catch (error: any) {
    console.error("Upload API Error:", error);
    return NextResponse.json({ message: error.message || "File upload failed." }, { status: 500 });
  }
}