"use client"

import { useState } from "react"
// --- NEW IMPORTS ---
import { useForm, SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { contactFormSchema } from "@/lib/schemas" // Import the validation schema
import { z } from "zod"
// --- END NEW IMPORTS ---
import { Mail, Phone, MapPin, Send } from "lucide-react"
import Navigation from "@/components/navigation"
import Footer from "@/components/footer"

// Define the shape of our form data based on the Zod schema
type ContactFormInputs = z.infer<typeof contactFormSchema>

export default function ContactPage() {
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // --- Initialize react-hook-form ---
  const {
    register, // Connects inputs to the form state
    handleSubmit, // Handles form submission and validation
    reset, // Clears the form after successful submission
    formState: { errors }, // Contains validation errors
  } = useForm<ContactFormInputs>({
    resolver: zodResolver(contactFormSchema), // Use Zod for validation
  })
  // ---

  // --- Function to run when the form is submitted (and valid) ---
  const onSubmit: SubmitHandler<ContactFormInputs> = async (data) => {
    setIsSubmitting(true)
    setSubmitError(null) // Clear previous errors

    try {
      // Send data to our new API route
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data), // Send validated data as JSON
      })

      // Check if the API request was successful
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to send message. Please try again.")
      }

      // Show success message, clear form
      setShowConfirmation(true)
      reset()
      setTimeout(() => setShowConfirmation(false), 3000)

    } catch (error: any) {
      // Show error message if fetch fails
      setSubmitError(error.message)
    } finally {
      setIsSubmitting(false) // Re-enable submit button
    }
  }
  // ---

  return (
    <main className="bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative min-h-96 flex items-center justify-center pt-32 pb-16 px-4">
        {/* ... (rest of hero section) ... */}
         <div className="absolute inset-0 opacity-30">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/30 to-accent/20 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 text-center space-y-6">
          <h1 className="text-5xl md:text-6xl font-mono font-bold">Get in Touch</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We're always here to power your world. Reach out to us today.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div className="glass p-8 rounded-2xl">
              <h2 className="text-2xl font-mono font-bold mb-6">Send us a Message</h2>
              {showConfirmation ? (
                // --- Confirmation Message ---
                <div className="text-center py-12 space-y-4">
                  <div className="text-5xl">✓</div>
                  <h3 className="text-xl font-mono font-bold">Thank You!</h3>
                  <p className="text-muted-foreground">We have received your message and will get back to you soon.</p>
                </div>
              ) : (
                // --- Form with react-hook-form ---
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4"> {/* Use handleSubmit */}
                  {/* Name Input */}
                  <div>
                    <label className="block text-sm font-mono mb-2">Name</label>
                    <input
                      type="text"
                      {...register("name")} // Register this input with react-hook-form
                      className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent pointer-events-auto ${errors.name ? 'border-destructive' : 'border-border'}`} // Add error styling
                    />
                    {/* Display validation error if exists */}
                    {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
                  </div>

                  {/* Email Input */}
                  <div>
                    <label className="block text-sm font-mono mb-2">Email</label>
                    <input
                      type="email"
                      {...register("email")} // Register input
                      className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent pointer-events-auto ${errors.email ? 'border-destructive' : 'border-border'}`}
                    />
                    {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
                  </div>

                  {/* Phone Input */}
                  <div>
                    <label className="block text-sm font-mono mb-2">Phone (Optional)</label>
                    <input
                      type="tel"
                      {...register("phone")} // Register input
                      className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent pointer-events-auto ${errors.phone ? 'border-destructive' : 'border-border'}`}
                    />
                    {errors.phone && <p className="text-sm text-destructive mt-1">{errors.phone.message}</p>}
                  </div>

                  {/* Message Input */}
                  <div>
                    <label className="block text-sm font-mono mb-2">Message</label>
                    <textarea
                      {...register("message")} // Register input
                      className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent h-32 resize-none pointer-events-auto ${errors.message ? 'border-destructive' : 'border-border'}`}
                    />
                    {errors.message && <p className="text-sm text-destructive mt-1">{errors.message.message}</p>}
                  </div>

                  {/* Display general submission error */}
                  {submitError && <p className="text-sm text-destructive">{submitError}</p>}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting} // Disable while submitting
                    className="w-full px-6 py-4 bg-accent hover:scale-102 hover:shadow-2xl hover:shadow-accent/50 hover:bg-accent/90 text-accent-foreground font-mono font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 text-lg pointer-events-auto cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? "Sending..." : "Send Message"} {/* Change text while submitting */}
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              )}
            </div>

            {/* Contact Info and Map */}
            <div className="space-y-8">
               {/* ... (rest of contact info/map section - no changes needed here) ... */}
                <div>
                <h2 className="text-2xl font-mono font-bold mb-6">Contact Information</h2>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <Phone className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-mono font-bold">Phone</p>
                      <a
                        href="tel:+919876543210"
                        className="text-muted-foreground hover:text-accent transition-colors pointer-events-auto cursor-pointer"
                      >
                        +91 98765 43210
                      </a>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <Mail className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-mono font-bold">Email</p>
                      <a
                        href="mailto:hello@seon.in"
                        className="text-muted-foreground hover:text-accent transition-colors pointer-events-auto cursor-pointer"
                      >
                        hello@seon.in
                      </a>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <MapPin className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-mono font-bold">Address</p>
                      <p className="text-muted-foreground">jaipur, India</p>
                    
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass p-6 rounded-2xl overflow-hidden">
                <h3 className="font-mono font-bold mb-4">Find Us on Map</h3>
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3503.5892374892!2d77.2099!3d28.6139!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce2cc00000001%3A0x5f3d5f5f5f5f5f5f!2sNew%20Delhi%2C%20India!5e0!3m2!1sen!2sin!4v1234567890"
                  width="100%"
                  height="300"
                  style={{ border: 0, borderRadius: "0.5rem" }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              {/* Quick Links */}
              <div className="glass p-6 rounded-2xl">
                <h3 className="font-mono font-bold mb-4">Quick Support</h3>
                <div className="space-y-2">
                  <a
                    href="tel:+911140505050"
                    className="w-full text-left px-4 py-2 hover:bg-muted rounded-lg transition-all duration-300 text-sm block pointer-events-auto cursor-pointer"
                  >
                    📞 Call Support
                  </a>
                  <a
                    href="https://wa.me/911140505050"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full text-left px-4 py-2 hover:bg-muted rounded-lg transition-all duration-300 text-sm block pointer-events-auto cursor-pointer"
                  >
                    💬 WhatsApp Chat
                  </a>
                  <a
                    href="https://www.whatsapp.com/"
                    className="w-full text-left px-4 py-2 hover:bg-muted rounded-lg transition-all duration-300 text-sm block pointer-events-auto cursor-pointer"
                  >
                    📧 Email Support
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}