"use client"

import { useState } from "react"
// --- NEW IMPORTS ---
import { useForm, SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { partnerFormSchema } from "@/lib/schemas" // Import the validation schema
import { z } from "zod"
// --- END NEW IMPORTS ---
import { TrendingUp, Users, Zap, Award } from "lucide-react"
import Navigation from "@/components/navigation"
import Footer from "@/components/footer"

// Define the shape of our form data based on the Zod schema
type PartnerFormInputs = z.infer<typeof partnerFormSchema>

export default function PartnerPage() {
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // --- Initialize react-hook-form ---
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PartnerFormInputs>({
    resolver: zodResolver(partnerFormSchema),
  })
  // ---

  // --- Function to run when the form is submitted (and valid) ---
  const onSubmit: SubmitHandler<PartnerFormInputs> = async (data) => {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      // Send data to our new API route
      const response = await fetch("/api/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to submit application. Please try again.")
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
      <section className="relative min-h-96 flex items-center justify-center pt-32 pb-16 px-4">
        {/* ... (rest of hero section) ... */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-primary/30 to-accent/20 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 text-center space-y-6">
          <h1 className="text-5xl md:text-6xl font-mono font-bold">Join Our Network</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Expand your business with trusted UPS solutions and grow with SEON.
          </p>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-background to-muted/20">
        {/* ... (rest of benefits section - no changes) ... */}
         <div className="container mx-auto">
          <h2 className="text-4xl font-mono font-bold text-center mb-16">Partner Benefits</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: TrendingUp,
                title: "High Profit Margins",
                desc: "Competitive pricing with excellent margins for partners",
              },
              {
                icon: Users,
                title: "Training & Support",
                description: "Comprehensive technical training and ongoing support",
              },
              {
                icon: Award,
                title: "Marketing Assistance",
                desc: "Co-marketing opportunities and promotional materials",
              },
            ].map((benefit, i) => (
              <div
                key={i}
                className="glass p-8 rounded-2xl hover:shadow-lg hover:shadow-accent/20 transition-all duration-500 ease-in-out"
              >
                <benefit.icon className="w-12 h-12 text-accent mb-4" />
                <h3 className="font-mono font-bold text-lg mb-2">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground">{benefit.desc || (benefit as any).description}</p> {/* Adjusted key access */}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Application Form */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-2xl">
          <div className="glass p-8 rounded-2xl">
            <h2 className="text-2xl font-mono font-bold mb-6">Partner Application</h2>

            {submitted ? (
              // --- Confirmation Message ---
              <div className="text-center py-12 space-y-4">
                <Zap className="w-16 h-16 text-accent mx-auto" />
                <h3 className="text-xl font-mono font-bold">Thank You!</h3>
                <p className="text-muted-foreground">
                  Your application has been received. Our team will contact you within 48 hours.
                </p>
              </div>
            ) : (
              // --- Form with react-hook-form ---
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Company Name Input */}
                <div>
                  <label className="block text-sm font-mono mb-2">Company Name</label>
                  <input
                    type="text"
                    {...register("company")} // Register input
                    className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent ${errors.company ? 'border-destructive' : 'border-border'}`}
                  />
                  {errors.company && <p className="text-sm text-destructive mt-1">{errors.company.message}</p>}
                </div>

                {/* Business Type Select */}
                <div>
                  <label className="block text-sm font-mono mb-2">Business Type</label>
                  <select
                    {...register("businessType")} // Register select
                    className={`w-full px-4 py-2  bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent ${errors.businessType ? 'border-destructive' : 'border-border'}`}
                  >
                    <option value="">Select business type</option>
                    <option value="distributor">Distributor</option>
                    <option value="retailer">Retailer</option>
                    <option value="installer">Installer</option>
                    <option value="reseller">Reseller</option>
                  </select>
                  {errors.businessType && <p className="text-sm text-destructive mt-1 ">{errors.businessType.message}</p>}
                </div>

                {/* Location Input */}
                <div>
                  <label className="block text-sm font-mono mb-2">Location</label>
                  <input
                    type="text"
                    {...register("location")} // Register input
                    className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent ${errors.location ? 'border-destructive' : 'border-border'}`}
                  />
                  {errors.location && <p className="text-sm text-destructive mt-1">{errors.location.message}</p>}
                </div>

                {/*  Person & Phone Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-mono mb-2"> Person name </label>
                    <input
                      type="text"
                      {...register("contact")} // Register input
                      className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent ${errors.contact ? 'border-destructive' : 'border-border'}`}
                    />
                    {errors.contact && <p className="text-sm text-destructive mt-1">{errors.contact.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-mono mb-2">Phone</label>
                    <input
                      type="tel"
                      {...register("phone")} // Register input
                      className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent ${errors.phone ? 'border-destructive' : 'border-border'}`}
                    />
                    {errors.phone && <p className="text-sm text-destructive mt-1">{errors.phone.message}</p>}
                  </div>
                </div>

                {/* Email Input */}
                <div>
                  <label className="block text-sm font-mono mb-2">Email</label>
                  <input
                    type="email"
                    {...register("email")} // Register input
                    className={`w-full px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent ${errors.email ? 'border-destructive' : 'border-border'}`}
                  />
                  {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
                </div>

                {/* Display general submission error */}
                {submitError && <p className="text-sm text-destructive">{submitError}</p>}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting} // Disable while submitting
                  className="w-full px-6 py-3 bg-accent text-accent-foreground rounded-lg font-mono font-semibold hover:shadow-lg hover:shadow-accent/50  hover:scale-102 hover:font-extrabold hover transition-all duration-300 disabled:opacity-50" // Assuming btn-primary uses accent color
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"} {/* Change text */}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}