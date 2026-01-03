"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { createContextMenuHandler } from "@/lib/context-menu";
import type { CybersecurityAssessmentFormData } from "@/types/cybersecurity-assessment";
import axios from "axios";
import {
  trackAssessmentStart,
  trackStepComplete,
  trackAssessmentComplete,
} from "@/lib/cybersecurity-assessment/analytics";

// Zod schema for validation
const cybersecurityAssessmentSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Please enter a valid email address"),
  company: z.string().min(1, "Company name is required"),
  role: z.enum([
    "CXO",
    "CTO_CIO",
    "CISO",
    "DIRECTOR",
    "SECURITY_DIRECTOR",
    "HEAD_OF_AI_DIGITAL",
    "ENTERPRISE_ARCHITECT",
    "OTHER",
  ]),
  industry: z.enum([
    "TELECOM",
    "BFSI",
    "MANUFACTURING",
    "EDUCATION",
    "GOVERNMENT",
    "HEALTHCARE",
    "TECHNOLOGY",
    "OTHER",
  ]),
  q1Score: z.coerce.number().min(1).max(4),
  q2Score: z.coerce.number().min(1).max(4),
  q3Score: z.coerce.number().min(1).max(4),
  q4Score: z.coerce.number().min(1).max(4),
  q5Score: z.coerce.number().min(1).max(4),
  q6Score: z.coerce.number().min(1).max(4),
  q7Score: z.coerce.number().min(1).max(4),
  q8Score: z.coerce.number().min(1).max(4),
  q9Score: z.coerce.number().min(1).max(4),
  q10Score: z.coerce.number().min(1).max(4),
  q11Score: z.coerce.number().min(1).max(4),
  q12Score: z.coerce.number().min(1).max(4),
  q13Score: z.coerce.number().min(1).max(4),
  q14Score: z.coerce.number().min(1).max(4),
  q15Score: z.coerce.number().min(1).max(4),
  openComments: z.string().optional(),
});

// 15 Cybersecurity Questions covering infrastructure, access controls, data protection, governance, and incident response
const CYBERSECURITY_QUESTIONS = [
  {
    id: "q1",
    category: "Infrastructure Security",
    text: "How well are your AI/LLM infrastructure components (compute, storage, networks) hardened and isolated from general IT systems?",
  },
  {
    id: "q2",
    category: "Infrastructure Security",
    text: "To what extent do you use encryption (in-transit and at-rest) and secure key management (HSM/KMS) for AI/LLM workloads?",
  },
  {
    id: "q3",
    category: "Infrastructure Security",
    text: "Do you maintain secure, version-controlled model registries with integrity checks and vulnerability scanning for AI/LLM models?",
  },
  {
    id: "q4",
    category: "Access Controls",
    text: "How comprehensively have you implemented identity and access management (IAM) with least-privilege principles for AI/LLM systems?",
  },
  {
    id: "q5",
    category: "Access Controls",
    text: "To what extent do you enforce multi-factor authentication (MFA) and single sign-on (SSO) for all AI/LLM platform access?",
  },
  {
    id: "q6",
    category: "Access Controls",
    text: "Do you have role-based access controls (RBAC) and audit logging for who can deploy, modify, or access AI/LLM models and data?",
  },
  {
    id: "q7",
    category: "Data Protection",
    text: "How effectively do you classify and protect sensitive data (PII, PHI, IP) used in AI/LLM training and inference?",
  },
  {
    id: "q8",
    category: "Data Protection",
    text: "To what extent do you implement data anonymization, tokenization, or differential privacy techniques for AI/LLM workloads?",
  },
  {
    id: "q9",
    category: "Data Protection",
    text: "Do you have controls to prevent data leakage through AI/LLM outputs, including prompt injection and model extraction attacks?",
  },
  {
    id: "q10",
    category: "Governance",
    text: "How well-defined are your AI/LLM security policies, standards, and compliance requirements (SOC2, ISO 27001, GDPR, HIPAA)?",
  },
  {
    id: "q11",
    category: "Governance",
    text: "To what extent do you conduct security reviews, threat modeling, and risk assessments for AI/LLM projects before deployment?",
  },
  {
    id: "q12",
    category: "Governance",
    text: "Do you maintain an inventory of all AI/LLM models, APIs, and third-party integrations with associated security classifications?",
  },
  {
    id: "q13",
    category: "Incident Response",
    text: "How prepared is your security operations team to detect, respond to, and recover from AI/LLM-specific security incidents?",
  },
  {
    id: "q14",
    category: "Incident Response",
    text: "To what extent do you have monitoring, alerting, and logging in place for anomalous AI/LLM behavior and security events?",
  },
  {
    id: "q15",
    category: "Incident Response",
    text: "Do you conduct regular security drills, penetration testing, and red-team exercises specifically targeting AI/LLM systems?",
  },
];

// 4-point scale for cybersecurity assessment
const SCALE_OPTIONS = [
  { value: 4, label: "Fully & well-executed" },
  { value: 3, label: "Done but needs improvement" },
  { value: 2, label: "Partially addressed" },
  { value: 1, label: "Not addressed" },
];

export function CybersecurityAssessmentForm() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const totalSteps = 17; // 1 contact + 15 questions + 1 comments

  // Track analytics events for assessment start and step completion
  useEffect(() => {
    if (currentStep === 1) {
      trackAssessmentStart();
    }
    if (currentStep > 1) {
      trackStepComplete(currentStep, totalSteps);
    }
  }, [currentStep, totalSteps]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    trigger,
  } = useForm<CybersecurityAssessmentFormData>({
    resolver: zodResolver(cybersecurityAssessmentSchema),
    mode: "onChange",
  });

  const watchedValues = watch();

  // Restore progress from localStorage on mount
  useEffect(() => {
    const savedProgress = localStorage.getItem("cybersecurityAssessmentProgress");
    if (savedProgress && currentStep === 1) {
      try {
        const data = JSON.parse(savedProgress);
        Object.keys(data).forEach((key) => {
          setValue(key as keyof CybersecurityAssessmentFormData, data[key]);
        });
      } catch (e) {
        // Ignore parse errors
      }
    }
  }, [setValue, currentStep]);

  // Save progress to localStorage
  useEffect(() => {
    localStorage.setItem(
      "cybersecurityAssessmentProgress",
      JSON.stringify(watchedValues)
    );
  }, [watchedValues]);

  const progress = (currentStep / totalSteps) * 100;

  const handleNext = async () => {
    let isValid = false;

    if (currentStep === 1) {
      // Validate contact information
      isValid = await trigger([
        "firstName",
        "lastName",
        "email",
        "company",
        "role",
        "industry",
      ]);
    } else if (currentStep >= 2 && currentStep <= 16) {
      // Validate question scores (Q1-Q15)
      const qNumber = currentStep - 1;
      isValid = await trigger(`q${qNumber}Score` as keyof CybersecurityAssessmentFormData);
    } else if (currentStep === 17) {
      // Comments step - no validation required
      isValid = true;
    }

    if (isValid && currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const onSubmit = async (data: CybersecurityAssessmentFormData) => {
    setIsSubmitting(true);
    try {
      // Convert string values to numbers for Q1-Q15 scores
      const transformedData = {
        ...data,
        q1Score: Number(data.q1Score),
        q2Score: Number(data.q2Score),
        q3Score: Number(data.q3Score),
        q4Score: Number(data.q4Score),
        q5Score: Number(data.q5Score),
        q6Score: Number(data.q6Score),
        q7Score: Number(data.q7Score),
        q8Score: Number(data.q8Score),
        q9Score: Number(data.q9Score),
        q10Score: Number(data.q10Score),
        q11Score: Number(data.q11Score),
        q12Score: Number(data.q12Score),
        q13Score: Number(data.q13Score),
        q14Score: Number(data.q14Score),
        q15Score: Number(data.q15Score),
      };

      const response = await axios.post(
        "/api/cybersecurity-assessment/submit",
        transformedData
      );

      // Track assessment completion
      trackAssessmentComplete(
        response.data.segment,
        response.data.totalScore,
        response.data.scorePercentage
      );

      localStorage.removeItem("cybersecurityAssessmentProgress");
      router.push(`/ai-cybersecurity-assessment/results?id=${response.data.id}`);
    } catch (error: any) {
      console.error("Submission error:", error);
      alert(
        error.response?.data?.error ||
          "Failed to submit assessment. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  const handleOptionClick = async (qNumber: number, value: number) => {
    const fieldName = `q${qNumber}Score` as keyof CybersecurityAssessmentFormData;
    setValue(fieldName as any, value);
    // Auto-advance to next step after a short delay
    setTimeout(async () => {
      const isValid = await trigger(fieldName);
      if (isValid && currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 300);
  };

  return (
    <Card className="border-border/40 bg-card/60" onContextMenu={createContextMenuHandler()}>
      <CardContent className="p-6 md:p-8">
        {/* Progress Indicator */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-muted-foreground">
              Step {currentStep} of {totalSteps}
            </span>
            <span className="text-sm font-medium text-muted-foreground">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div
          role="form"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (currentStep < totalSteps) {
                void handleNext();
              }
            }
          }}
        >
          {/* Step 1: Contact Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Contact Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    {...register("firstName")}
                    className="mt-1"
                  />
                  {errors.firstName && (
                    <p className="text-sm text-red-600 mt-1">
                      {errors.firstName.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    {...register("lastName")}
                    className="mt-1"
                  />
                  {errors.lastName && (
                    <p className="text-sm text-red-600 mt-1">
                      {errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>
              <div>
                <Label htmlFor="email">Work Email *</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  className="mt-1"
                />
                {errors.email && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="company">Company Name *</Label>
                <Input id="company" {...register("company")} className="mt-1" />
                {errors.company && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.company.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="role">Role *</Label>
                <select
                  id="role"
                  {...register("role")}
                  className="mt-1 flex h-9 w-full rounded-md border border-input bg-black text-white px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option className="bg-black text-white" value="">
                    Select your role
                  </option>
                  <option className="bg-black text-white" value="CXO">
                    CXO
                  </option>
                  <option className="bg-black text-white" value="CTO_CIO">
                    CTO/CIO
                  </option>
                  <option className="bg-black text-white" value="CISO">
                    CISO
                  </option>
                  <option className="bg-black text-white" value="DIRECTOR">
                    Director
                  </option>
                  <option className="bg-black text-white" value="SECURITY_DIRECTOR">
                    Security Director
                  </option>
                  <option className="bg-black text-white" value="HEAD_OF_AI_DIGITAL">
                    Head of AI/Digital
                  </option>
                  <option className="bg-black text-white" value="ENTERPRISE_ARCHITECT">
                    Enterprise Architect
                  </option>
                  <option className="bg-black text-white" value="OTHER">
                    Other
                  </option>
                </select>
                {errors.role && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.role.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="industry">Industry *</Label>
                <select
                  id="industry"
                  {...register("industry")}
                  className="mt-1 flex h-9 w-full rounded-md border border-input bg-black text-white px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option className="bg-black text-white" value="">
                    Select your industry
                  </option>
                  <option className="bg-black text-white" value="TELECOM">
                    Telecom
                  </option>
                  <option className="bg-black text-white" value="BFSI">
                    BFSI
                  </option>
                  <option className="bg-black text-white" value="MANUFACTURING">
                    Manufacturing
                  </option>
                  <option className="bg-black text-white" value="EDUCATION">
                    Education
                  </option>
                  <option className="bg-black text-white" value="GOVERNMENT">
                    Government
                  </option>
                  <option className="bg-black text-white" value="HEALTHCARE">
                    Healthcare
                  </option>
                  <option className="bg-black text-white" value="TECHNOLOGY">
                    Technology
                  </option>
                  <option className="bg-black text-white" value="OTHER">
                    Other
                  </option>
                </select>
                {errors.industry && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.industry.message}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Steps 2-16: Q1-Q15 (4-point scale) */}
          {currentStep >= 2 && currentStep <= 16 && (
            <div className="space-y-6">
              <div className="mb-4">
                <span className="text-sm font-medium text-primary">
                  {CYBERSECURITY_QUESTIONS[currentStep - 2].category}
                </span>
              </div>
              <h2 className="text-2xl font-bold mb-2">
                Question {currentStep - 1} of 15
              </h2>
              <p className="text-lg mb-6">
                {CYBERSECURITY_QUESTIONS[currentStep - 2].text}
              </p>
              <div className="space-y-3">
                {SCALE_OPTIONS.map((option) => {
                  const qNumber = currentStep - 1;
                  const fieldName =
                    `q${qNumber}Score` as keyof CybersecurityAssessmentFormData;
                  return (
                    <label
                      key={option.value}
                      className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-800 transition-colors"
                    >
                      <input
                        type="radio"
                        {...register(fieldName as any, {
                          valueAsNumber: true,
                        })}
                        value={option.value}
                        checked={
                          Number(watchedValues[fieldName]) ===
                          Number(option.value)
                        }
                        onChange={() => handleOptionClick(qNumber, option.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-base text-foreground">
                        {option.label}
                      </span>
                    </label>
                        
                  );
                })}
              </div>
              {errors[`q${currentStep - 1}Score` as keyof typeof errors] && (
                <p className="text-sm text-red-600 mt-1">
                  Please select an option to continue
                </p>
              )}
            </div>
          )}

          {/* Step 17: Open Comments */}
          {currentStep === 17 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-2">Additional Comments</h2>
              <p className="text-lg mb-6">
                Anything else we should know about your AI/LLM cybersecurity posture or specific challenges?
              </p>
              <Textarea
                {...register("openComments")}
                placeholder="For example: specific security incidents, compliance requirements, planned security initiatives, or areas of particular concern."
                className="min-h-[120px]"
              />
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1}
            >
              Back
            </Button>
            {/* Hide Next button for question steps 2-16, show for other steps */}
            {currentStep >= 2 && currentStep <= 16 ? null : currentStep < totalSteps ? (
              <Button
                type="button"
                onClick={handleNext}
                className="bg-gradient"
              >
                Next
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => void handleSubmit(onSubmit)()}
                disabled={isSubmitting}
                className="bg-gradient"
              >
                {isSubmitting ? "Submitting..." : "Submit Assessment"}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
