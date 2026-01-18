import { z } from "zod";

// Phone number validation - supports various formats
const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;

// Email validation schema
const emailSchema = z.string().email("Please enter a valid email address");

// Phone validation schema
const phoneSchema = z
  .string()
  .optional()
  .refine(
    (val) => !val || val.trim() === "" || phoneRegex.test(val),
    "Please enter a valid phone number"
  );

// Lead form validation schema
export const leadFormSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters"),
  
  lastName: z
    .string()
    .min(1, "Last name is required")
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters"),
  
  email: emailSchema,
  
  phone: phoneSchema,
  
  company: z
    .string()
    .min(1, "Company name is required")
    .min(2, "Company name must be at least 2 characters")
    .max(100, "Company name must be less than 100 characters"),
  
  jobTitle: z
    .string()
    .max(100, "Job title must be less than 100 characters")
    .optional(),
  
  industry: z
    .string()
    .max(100, "Industry must be less than 100 characters")
    .optional(),
  
  leadSource: z.enum([
    "WEBSITE",
    "REFERRAL",
    "SOCIAL_MEDIA",
    "EMAIL_CAMPAIGN",
    "COLD_OUTREACH",
    "EVENT",
    "PARTNER",
    "OTHER",
  ], {
    errorMap: () => ({ message: "Please select a valid lead source" }),
  }),
  
  leadStatus: z.enum([
    "NEW",
    "CONTACTED",
    "QUALIFIED",
    "PROPOSAL_SENT",
    "NEGOTIATION",
    "WON",
    "LOST",
    "NURTURING",
  ], {
    errorMap: () => ({ message: "Please select a valid status" }),
  }),
  
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"], {
    errorMap: () => ({ message: "Please select a valid priority" }),
  }),
  
  estimatedValue: z
    .number()
    .min(0, "Estimated value must be positive")
    .max(999999999, "Estimated value is too large")
    .optional()
    .nullable(),
  
  notes: z
    .string()
    .max(2000, "Notes must be less than 2000 characters")
    .optional(),
  
  assignedTo: z
    .string()
    .max(100, "Assigned to must be less than 100 characters")
    .optional(),
  
  nextFollowUpAt: z
    .string()
    .optional()
    .nullable()
    .refine(
      (val) => {
        if (!val) return true;
        const date = new Date(val);
        return !isNaN(date.getTime());
      },
      "Please enter a valid date"
    ),
});

export type LeadFormData = z.infer<typeof leadFormSchema>;

// Validation helper function
export function validateLeadForm(data: any): {
  success: boolean;
  errors?: Record<string, string>;
  data?: LeadFormData;
} {
  try {
    const validatedData = leadFormSchema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        const path = err.path.join(".");
        errors[path] = err.message;
      });
      return { success: false, errors };
    }
    return { success: false, errors: { general: "Validation failed" } };
  }
}
