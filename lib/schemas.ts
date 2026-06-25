import { z } from 'zod';

// Schema for the Contact Form
export const contactFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(), // Optional phone number
  message: z.string().min(10, "Message must be at least 10 characters"),
});

// Schema for the Product Enquiry Form
export const enquiryFormSchema = z.object({
  productName: z.string(), // This will be sent from the form
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "A valid phone number is required"),
  company: z.string().optional(), // Optional company name
  message: z.string().optional(), // Optional message
});

// Schema for the Partner Application Form
export const partnerFormSchema = z.object({
  company: z.string().min(2, "Company name is required"),
  businessType: z.string().min(1, "Please select a business type"),
  location: z.string().min(2, "Location is required"),
  contact: z.string().min(2, "Contact person name is required"),
  phone: z.string().min(10, "A valid phone number is required"),
  email: z.string().email("Invalid email address"),
});

// Schema for the Support Ticket Form (text fields only)
export const supportFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  productType: z.string().min(1, "Please select a product type"),
  issue: z.string().min(10, "Please describe the issue (at least 10 characters)"),
  // We don't validate the file here; we'll handle that in the API route itself
});