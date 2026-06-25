"use client"

import { useState } from "react"
// --- NEW IMPORTS ---
import { useForm, SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { supportFormSchema } from "@/lib/schemas" // Import the validation schema
import { z } from "zod"
// --- END NEW IMPORTS ---
import { AlertCircle, CheckCircle, Clock, Phone, Mail, MapPin } from "lucide-react"
import Navigation from "@/components/navigation"
import Footer from "@/components/footer"

// Define the shape of our form data based on the Zod schema
type SupportFormInputs = z.infer<typeof supportFormSchema>

export default function SupportPage() {
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // --- Initialize react-hook-form ---
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SupportFormInputs>({
    resolver: zodResolver(supportFormSchema),
  })
  // ---

  // --- Function to run when the form is submitted (and valid) ---
  const onSubmit: SubmitHandler<SupportFormInputs> = async (data) => {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      // Send data to our simplified API route (expects JSON now)
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" }, // Send JSON
        body: JSON.stringify(data), // Send validated data as JSON
      })

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to submit ticket. Please try again.")
      }

      // Show success message, clear form
      setSubmitted(true)
      reset()
      setTimeout(() => {
        setSubmitted(false)
      }, 3000)

    } catch (error: any) {
      setSubmitError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }
  // ---

  return (
    <main className="bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative min-h-96 flex items-center justify-center pt-32 pb-16 px-4 overflow-hidden">
        {/* ... (rest of hero section) ... */}
         <div className="absolute inset-0 opacity-30">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/30 to-accent/20 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 text-center space-y-6">
          <div className="inline-block">
            <h1 className="text-5xl md:text-6xl font-mono font-bold">Support Center</h1>
            <div className="h-1 bg-gradient-to-r from-transparent via-accent to-transparent mt-4 animate-pulse" />
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We're here to help. Submit your issue and our team will respond within 24 hours.
          </p>
        </div>
      </section>

      {/* Support Options */}
      <section className="py-20 px-4 bg-gradient-to-b from-background to-muted/20">
        {/* ... (rest of support options - no changes) ... */}
         <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {[
              { icon: AlertCircle, title: "Raise Enquiry", desc: "Submit a general inquiry", action: "raise" },
              { icon: Clock, title: "Request Service", desc: "Schedule maintenance", action: "service" },
              { icon: CheckCircle, title: "Contact Support", desc: "Get immediate help", action: "contact" },
            ].map((option, i) => (
              <button
                key={i}
                onClick={() => {
                  const element = document.getElementById("complaint-form")
                  element?.scrollIntoView({ behavior: "smooth" })
                }}
                className="glass p-8 rounded-2xl text-center hover:shadow-lg hover:shadow-accent/20 transition-all duration-500 ease-in-out hover:scale-105 cursor-pointer group"
              >
                <option.icon className="w-12 h-12 text-accent mx-auto mb-4 group-hover:scale-110 transition-transform duration-300" />
                <h3 className="font-mono font-bold mb-2">{option.title}</h3>
                <p className="text-sm text-muted-foreground">{option.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Complaint Form */}
      <section className="py-20 px-4" id="complaint-form">
        <div className="container mx-auto max-w-2xl">
          <div className="glass p-8 rounded-2xl">
            <h2 className="text-2xl font-mono font-bold mb-6">Submit a Support Ticket</h2>

            {submitted ? (
              // --- Confirmation Message ---
              <div className="text-center py-12 space-y-4">
                <CheckCircle className="w-16 h-16 text-accent mx-auto animate-bounce" />
                <h3 className="text-xl font-mono font-bold">Thank You!</h3>
                <p className="text-muted-foreground">Your support ticket has been received. We will reach you soon.</p>
              </div>
            ) : (
              // --- Form with react-hook-form ---
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Name & Email Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-mono mb-2">Name</label>
                    <input
                      type="text"
                      {...register("name")} // Register input
                      className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent transition-all duration-300 ${errors.name ? 'border-destructive' : 'border-border'}`}
                    />
                    {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-mono mb-2">Email</label>
                    <input
                      type="email"
                      {...register("email")} // Register input
                      className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent transition-all duration-300 ${errors.email ? 'border-destructive' : 'border-border'}`}
                    />
                    {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
                  </div>
                </div>

                {/* Product Type Select */}
                <div>
                  <label className="block text-sm font-mono mb-2">Product Type</label>
                  <select
                    {...register("productType")} // Register select
                    className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent transition-all duration-300 ${errors.productType ? 'border-destructive' : 'border-border'}`}
                  >
                    <option value="">Select a product</option>
                    <option value="5kx">SEON 5KX</option>
                    <option value="10kx">SEON 10KX</option>
                    <option value="20kx">SEON 20KX</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.productType && <p className="text-sm text-destructive mt-1">{errors.productType.message}</p>}
                </div>

                {/* Issue Description Textarea */}
                <div>
                  <label className="block text-sm font-mono mb-2">Issue Description</label>
                  <textarea
                    {...register("issue")} // Register textarea
                    className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent transition-all duration-300 h-32 resize-none ${errors.issue ? 'border-destructive' : 'border-border'}`}
                  />
                  {errors.issue && <p className="text-sm text-destructive mt-1">{errors.issue.message}</p>}
                </div>

                
                {/*
                <div>
                  <label className="block text-sm font-mono mb-2">Upload Image or Invoice (Optional)</label>
                  <input type="file" ... /> // THIS WHOLE DIV IS GONE
                </div>
                */}

                {/* Display general submission error */}
                {submitError && <p className="text-sm text-destructive">{submitError}</p>}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting} // Disable while submitting
                  className="w-full px-6 py-3 bg-accent text-accent-foreground rounded-lg font-mono font-semibold hover:shadow-lg hover:shadow-accent/50  hover:scale-102 hover:font-extrabold hover transition-all duration-300 disabled:opacity-50" 
                >
                  {isSubmitting ? "Submitting..." : "Submit Ticket"} {/* Change text */}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Contact Info Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-background to-muted/20">
        {/* ... (rest of contact info section - no changes) ... */}
         <div className="container mx-auto">
          <h2 className="text-3xl font-mono font-bold text-center mb-12">Get in Touch</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Phone, title: "Phone", value: "+91 98765 43210", color: "primary" },
              { icon: Mail, title: "Email", value: "support@seon.in", color: "primary" },
              { icon: MapPin, title: "Location", value: "New Delhi, India", color: "primary" },
            ].map((contact, i) => (
              <div
                key={i}
                className="glass p-8 rounded-2xl text-center group hover:shadow-lg hover:shadow-accent/20 transition-all duration-300"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border-2 border-primary mb-4 group-hover:border-accent group-hover:shadow-lg group-hover:shadow-accent/50 transition-all duration-300">
                  <contact.icon className="w-8 h-8 text-primary group-hover:text-accent transition-colors duration-300" />
                </div>
                <h3 className="font-mono font-bold mb-2">{contact.title}</h3>
                <p className="text-muted-foreground">{contact.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}