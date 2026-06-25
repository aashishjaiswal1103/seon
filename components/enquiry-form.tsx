"use client"

import type React from "react"
import { useState } from "react"
// --- NEW IMPORTS ---
import { useForm, SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { enquiryFormSchema } from "@/lib/schemas" // Import the validation schema
import { z } from "zod"
// --- END NEW IMPORTS ---
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface EnquiryFormProps {
  productName?: string
  onClose?: () => void
}

// Define the shape of our form data based on the Zod schema
type EnquiryFormInputs = z.infer<typeof enquiryFormSchema>

export default function EnquiryForm({ productName, onClose }: EnquiryFormProps) {
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // --- Initialize react-hook-form ---
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EnquiryFormInputs>({
    resolver: zodResolver(enquiryFormSchema),
    // Set default value for productName from the prop
    defaultValues: {
      productName: productName || "",
      name: "",
      email: "",
      phone: "",
      company: "",
      message: "",
    },
  })
  // ---

  // --- Function to run when the form is submitted (and valid) ---
  const onSubmit: SubmitHandler<EnquiryFormInputs> = async (data) => {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      // Send data to our new API route
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to submit enquiry. Please try again.")
      }

      // Show success, clear form, and call onClose after a delay
      setShowConfirmation(true)
      reset({ productName: productName || "" }); // Reset form but keep product name
      // No need for setIsSubmitting(false) here, confirmation dialog takes over

      setTimeout(() => {
        setShowConfirmation(false)
        onClose?.() // Call the onClose function passed from the parent page
      }, 3000)

    } catch (error: any) {
      setSubmitError(error.message)
      setIsSubmitting(false) // Re-enable button on error
    }
    // No finally block needed here because of the confirmation dialog flow
  }
  // ---

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Hidden input to ensure productName is always included */}
        <input type="hidden" {...register("productName")} />

        {/* Name Input */}
        <div>
          <label className="block text-sm font-mono font-semibold mb-2">Name *</label>
          <Input
            type="text"
            {...register("name")}
            placeholder="Your name"
            className={`w-full ${errors.name ? 'border-destructive' : 'border-border'}`}
          />
          {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
        </div>

        {/* Email Input */}
        <div>
          <label className="block text-sm font-mono font-semibold mb-2">Email *</label>
          <Input
            type="email"
            {...register("email")}
            placeholder="your@email.com"
            className={`w-full ${errors.email ? 'border-destructive' : 'border-border'}`}
          />
          {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
        </div>

        {/* Phone Input */}
        <div>
          <label className="block text-sm font-mono font-semibold mb-2">Phone (India) *</label>
          <Input
            type="tel"
            {...register("phone")}
            placeholder="+91 XXXXX XXXXX"
            className={`w-full ${errors.phone ? 'border-destructive' : 'border-border'}`}
          />
          {errors.phone && <p className="text-sm text-destructive mt-1">{errors.phone.message}</p>}
        </div>

        {/* Company Input */}
        <div>
          <label className="block text-sm font-mono font-semibold mb-2">Company</label>
          <Input
            type="text"
            {...register("company")}
            placeholder="Your company name"
            className={`w-full ${errors.company ? 'border-destructive' : 'border-border'}`} // Optional field, but still show error if invalid
          />
          {errors.company && <p className="text-sm text-destructive mt-1">{errors.company.message}</p>}
        </div>

        {/* Message Input */}
        <div>
          <label className="block text-sm font-mono font-semibold mb-2">Message</label>
          <Textarea
            {...register("message")}
            placeholder="Tell us about your requirements..."
            className={`w-full min-h-24 ${errors.message ? 'border-destructive' : 'border-border'}`} // Optional field
          />
          {errors.message && <p className="text-sm text-destructive mt-1">{errors.message.message}</p>}
        </div>

        {/* Display general submission error */}
        {submitError && <p className="text-sm text-destructive">{submitError}</p>}

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-mono font-semibold disabled:opacity-50"
        >
          {isSubmitting ? "Submitting..." : "Submit Enquiry"}
        </Button>
      </form>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Thank You!</DialogTitle>
          </DialogHeader>
          <div className="text-center space-y-4">
            <div className="text-5xl">✓</div>
            <p className="text-muted-foreground">
              Your enquiry has been received successfully. Our team will contact you shortly.
            </p>
            <p className="text-sm text-muted-foreground">Closing...</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}