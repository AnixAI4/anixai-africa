"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { createContextMenuHandler } from "@/lib/context-menu";
import type {
  AssessmentFormData,
  Role,
  Industry,
  CurrentReality,
  DesiredReality,
  PreferredSolution,
} from "@/types/assessment";
import axios from "axios";
import {
  trackAssessmentStart,
  trackStepComplete,
  trackAssessmentComplete,
} from "@/lib/assessment/analytics";

// Zod schema for validation
const assessmentSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Please enter a valid email address"),
  company: z.string().min(1, "Company name is required"),
  role: z.enum([
    "CXO",
    "CTO_CIO",
    "DIRECTOR",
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
    "LOGISTICS",
    "OTHER",
  ]),
  marketingConsent: z.boolean(),
  q1Score: z.coerce.number().min(1).max(5),
  q2Score: z.coerce.number().min(1).max(5),
  q3Score: z.coerce.number().min(1).max(5),
  q4Score: z.coerce.number().min(1).max(5),
  q5Score: z.coerce.number().min(1).max(5),
  q6Score: z.coerce.number().min(1).max(5),
  q7Score: z.coerce.number().min(1).max(5),
  q8Score: z.coerce.number().min(1).max(5),
  q9Score: z.coerce.number().min(1).max(5),
  q10Score: z.coerce.number().min(1).max(5),
  currentReality: z.enum([
    "JUST_EXPLORING",
    "FEW_PILOTS",
    "SOME_IN_PRODUCTION",
    "CORE_PRODUCTS_PROCESSES",
    "AI_NATIVE",
  ]),
  desiredReality: z.enum([
    "CLEAR_STRATEGY",
    "THREE_TO_FIVE_SOLUTIONS",
    "CENTER_OF_EXCELLENCE",
    "MULTI_AGENT_AUTOMATION",
    "AI_NATIVE_ORGANISATION",
  ]),
  obstacles: z.array(z.string()).min(1, "Please select at least one obstacle"),
  preferredSolution: z.enum([
    "SELF_PACED_PLAYBOOKS",
    "EXECUTIVE_WORKSHOPS",
    "HANDS_ON_CONSULTING",
    "END_TO_END_PROGRAMME",
    "NOT_SURE",
  ]),
  openComments: z.string().optional(),
});

const QUESTIONS = [
  {
    id: "q1",
    text: "To what extent do you have a clear, documented AI & GenAI vision and strategy that your leadership team understands and supports?",
  },
  {
    id: "q2",
    text: "Do you maintain a prioritised portfolio of AI/GenAI use cases linked to clear business outcomes (revenue, cost, risk, customer experience)?",
  },
  {
    id: "q3",
    text: "How well are your data, cloud, and GenAI platforms set up to support scalable AI (governed data sources, APIs, model access, security controls)?",
  },
  {
    id: "q4",
    text: "Do you run controlled AI/GenAI experiments or pilots with clear hypotheses, metrics, and learnings — instead of ad-hoc PoCs?",
  },
  {
    id: "q5",
    text: "Do you have (or plan to build) the right mix of skills — data, ML/GenAI engineering, architecture, domain experts, product owners, and change leaders?",
  },
  {
    id: "q6",
    text: "To what extent do you have policies and guardrails for responsible AI (privacy, bias, security, compliance, human-in-the-loop review)?",
  },
  {
    id: "q7",
    text: "Is there a defined operating model for AI (who owns AI strategy, platforms, use cases, and success metrics across business and IT)?",
  },
  {
    id: "q8",
    text: "Do you systematically measure ROI and business impact of AI / GenAI initiatives (e.g., time saved, revenue uplift, NPS, error reduction)?",
  },
  {
    id: "q9",
    text: "Have you identified processes where multi-agent AI / advanced automation could significantly reduce manual work or decision bottlenecks?",
  },
  {
    id: "q10",
    text: "To what extent do you have and follow a structured plan to drive user adoption, training, and culture change for AI/GenAI solutions?",
  },
];

const SCALE_OPTIONS = [
  { value: 5, label: "Always" },
  { value: 4, label: "Often" },
  { value: 3, label: "Sometimes" },
  { value: 2, label: "Rarely" },
  { value: 1, label: "Never" },
];

const OBSTACLES_OPTIONS = [
  "No clear AI strategy or leadership alignment.",
  "Data quality / data availability issues.",
  "Lack of internal skills and capacity.",
  "Too many vendors / tools, not sure what to choose.",
  "Difficulty proving ROI and building the business case.",
  "Risk, compliance, and security concerns.",
  "Change management and adoption from business teams.",
  "Previous AI initiatives failed or never moved beyond PoC.",
  "Budget constraints or competing priorities.",
];

export function AssessmentForm() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const totalSteps = 16;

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
  } = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentSchema),
    mode: "onChange",
    defaultValues: {
      marketingConsent: true,
      obstacles: [],
    },
  });

  const watchedValues = watch();

  // Save progress to localStorage
  useEffect(() => {
    const savedProgress = localStorage.getItem("assessmentProgress");
    if (savedProgress && currentStep === 1) {
      try {
        const data = JSON.parse(savedProgress);
        Object.keys(data).forEach((key) => {
          if (key !== "marketingConsent") {
            setValue(key as keyof AssessmentFormData, data[key]);
          }
        });
        // Enforce marketing consent to always be true
        setValue("marketingConsent", true);
      } catch (e) {
        // Ignore parse errors
      }
    }
  }, [setValue, currentStep]);

  useEffect(() => {
    localStorage.setItem("assessmentProgress", JSON.stringify(watchedValues));
  }, [watchedValues]);

  const progress = (currentStep / totalSteps) * 100;

  const handleNext = async () => {
    let isValid = false;

    if (currentStep === 1) {
      isValid = await trigger([
        "firstName",
        "lastName",
        "email",
        "company",
        "role",
        "industry",
      ]);
    } else if (currentStep >= 2 && currentStep <= 11) {
      const qNumber = currentStep - 1;
      isValid = await trigger(`q${qNumber}Score` as keyof AssessmentFormData);
    } else if (currentStep === 12) {
      isValid = await trigger("currentReality");
    } else if (currentStep === 13) {
      isValid = await trigger("desiredReality");
    } else if (currentStep === 14) {
      isValid = await trigger("obstacles");
    } else if (currentStep === 15) {
      isValid = await trigger("preferredSolution");
    } else if (currentStep === 16) {
      // Last step, validate all
      isValid = await trigger();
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

  const onSubmit = async (data: AssessmentFormData) => {
    setIsSubmitting(true);
    try {
      // Convert string values to numbers for Q1-Q10 scores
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
      };

      const response = await axios.post(
        "/api/assessment/submit",
        transformedData
      );
      trackAssessmentComplete(
        response.data.segment,
        response.data.score,
        response.data.scorePercentage
      );
      localStorage.removeItem("assessmentProgress");
      router.push(`/ai-readiness-assessment/results?id=${response.data.id}`);
    } catch (error: any) {
      console.error("Submission error:", error);
      alert(
        error.response?.data?.error ||
          "Failed to submit assessment. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  const toggleObstacle = (obstacle: string) => {
    const current = watchedValues.obstacles || [];
    const updated = current.includes(obstacle)
      ? current.filter((o) => o !== obstacle)
      : [...current, obstacle];
    setValue("obstacles", updated);
  };

  const handleOptionClick = async (qNumber: number, value: number) => {
    const fieldName = `q${qNumber}Score` as keyof AssessmentFormData;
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

  const handleCurrentRealityClick = async (value: string) => {
    setValue("currentReality" as any, value);
    setTimeout(async () => {
      const isValid = await trigger("currentReality");
      if (isValid && currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 300);
  };

  const handleDesiredRealityClick = async (value: string) => {
    setValue("desiredReality" as any, value);
    setTimeout(async () => {
      const isValid = await trigger("desiredReality");
      if (isValid && currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 300);
  };

  const handlePreferredSolutionClick = async (value: string) => {
    setValue("preferredSolution" as any, value);
    setTimeout(async () => {
      const isValid = await trigger("preferredSolution");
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
              // Block Enter from submitting on any step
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
                  <option className="bg-black text-white" value="">Select your role</option>
                  <option className="bg-black text-white" value="CXO">CXO</option>
                  <option className="bg-black text-white" value="CTO_CIO">CTO/CIO</option>
                  <option className="bg-black text-white" value="DIRECTOR">Director</option>
                  <option className="bg-black text-white" value="HEAD_OF_AI_DIGITAL">Head of AI/Digital</option>
                  <option className="bg-black text-white" value="ENTERPRISE_ARCHITECT">
                    Enterprise Architect
                  </option>
                  <option className="bg-black text-white" value="OTHER">Other</option>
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
                  <option className="bg-black text-white" value="">Select your industry</option>
                  <option className="bg-black text-white" value="TELECOM">Telecom</option>
                  <option className="bg-black text-white" value="BFSI">BFSI</option>
                  <option className="bg-black text-white" value="MANUFACTURING">Manufacturing</option>
                  <option className="bg-black text-white" value="EDUCATION">Education</option>
                  <option className="bg-black text-white" value="GOVERNMENT">Government</option>
                  <option className="bg-black text-white" value="LOGISTICS">Logistics</option>
                  <option className="bg-black text-white" value="OTHER">Other</option>
                </select>
                {errors.industry && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.industry.message}
                  </p>
                )}
              </div>
              {/* Marketing consent removed */}
            </div>
          )}

          {/* Steps 2-11: Q1-Q10 (5-point scale) */}
          {currentStep >= 2 && currentStep <= 11 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-2">
                Question {currentStep - 1} of 10
              </h2>
              <p className="text-lg mb-6">{QUESTIONS[currentStep - 2].text}</p>
              <div className="space-y-3">
                {SCALE_OPTIONS.map((option) => {
                  const qNumber = currentStep - 1;
                  const fieldName =
                    `q${qNumber}Score` as keyof AssessmentFormData;
                  return (
                    <label
                      key={option.value}
                      className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer  hover:bg-gray-800  transition-colors"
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
                  {
                    errors[`q${currentStep - 1}Score` as keyof typeof errors]
                      ?.message as string
                  }
                </p>
              )}
            </div>
          )}

          {/* Step 12: Current Reality */}
          {currentStep === 12 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-2">Question 11</h2>
              <p className="text-lg mb-6">
                Where are you today with AI & GenAI?
              </p>
              <div className="space-y-3">
                {[
                  {
                    value: "JUST_EXPLORING",
                    label:
                      "We're just exploring ideas; no real AI projects yet.",
                  },
                  {
                    value: "FEW_PILOTS",
                    label:
                      "We've run a few pilots / PoCs but nothing at scale.",
                  },
                  {
                    value: "SOME_IN_PRODUCTION",
                    label:
                      "We have some AI solutions in production in specific areas.",
                  },
                  {
                    value: "CORE_PRODUCTS_PROCESSES",
                    label:
                      "AI/GenAI is becoming part of our core products/processes.",
                  },
                  {
                    value: "AI_NATIVE",
                    label:
                      "We operate as an AI-enabled / AI-native organisation across multiple functions.",
                  },
                ].map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-800 transition-colors"
                  >
                    <input
                      type="radio"
                      {...register("currentReality")}
                      value={option.value}
                      onChange={() => handleCurrentRealityClick(option.value)}
                      className="w-4 h-4"
                    />
                    <span className="text-base text-foreground">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
              {errors.currentReality && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.currentReality.message}
                </p>
              )}
            </div>
          )}

          {/* Step 13: Desired Reality */}
          {currentStep === 13 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-2">Question 12</h2>
              <p className="text-lg mb-6">
                Where would you like to be in 12–24 months?
              </p>
              <div className="space-y-3">
                {[
                  {
                    value: "CLEAR_STRATEGY",
                    label:
                      "Have a clear, board-aligned AI & GenAI strategy and roadmap.",
                  },
                  {
                    value: "THREE_TO_FIVE_SOLUTIONS",
                    label:
                      "Run 3–5 AI/GenAI solutions in production delivering measurable ROI.",
                  },
                  {
                    value: "CENTER_OF_EXCELLENCE",
                    label:
                      "Build an AI / GenAI Centre of Excellence and standardised platform.",
                  },
                  {
                    value: "MULTI_AGENT_AUTOMATION",
                    label:
                      "Use multi-agent AI to automate complex processes and decision flows.",
                  },
                  {
                    value: "AI_NATIVE_ORGANISATION",
                    label:
                      "Become an AI-native organisation where AI is embedded into most products and operations.",
                  },
                ].map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-800 transition-colors"
                  >
                    <input
                      type="radio"
                      {...register("desiredReality")}
                      value={option.value}
                      onChange={() => handleDesiredRealityClick(option.value)}
                      className="w-4 h-4"
                    />
                    <span className="text-base text-foreground">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
              {errors.desiredReality && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.desiredReality.message}
                </p>
              )}
            </div>
          )}

          {/* Step 14: Obstacles */}
          {currentStep === 14 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-2">Question 13</h2>
              <p className="text-lg mb-6">
                What are your biggest obstacles with AI & GenAI today? (Select
                all that apply)
              </p>
              <div className="space-y-3">
                {OBSTACLES_OPTIONS.map((obstacle) => (
                  <label
                    key={obstacle}
                    className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-800 transition-colors"
                  >
                    <Checkbox
                      checked={(watchedValues.obstacles || []).includes(
                        obstacle
                      )}
                      onCheckedChange={() => toggleObstacle(obstacle)}
                    />
                    <span className="text-base text-foreground">
                      {obstacle}
                    </span>
                  </label>
                ))}
              </div>
              {errors.obstacles && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.obstacles.message}
                </p>
              )}
            </div>
          )}

          {/* Step 15: Preferred Solution */}
          {currentStep === 15 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-2">Question 14</h2>
              <p className="text-lg mb-6">
                If you decided to move forward, what style of support would be
                most useful to you now?
              </p>
              <div className="space-y-3">
                {[
                  {
                    value: "SELF_PACED_PLAYBOOKS",
                    label:
                      "Self-paced playbooks, templates and tools to use with my team.",
                  },
                  {
                    value: "EXECUTIVE_WORKSHOPS",
                    label:
                      "Executive workshops and coaching to align leadership and define a roadmap.",
                  },
                  {
                    value: "HANDS_ON_CONSULTING",
                    label:
                      "Hands-on consulting to design and implement key AI / GenAI use cases.",
                  },
                  {
                    value: "END_TO_END_PROGRAMME",
                    label:
                      "End-to-end programme: strategy, platform, use cases, and ongoing support.",
                  },
                  {
                    value: "NOT_SURE",
                    label: "Not sure yet — I'd like to discuss options.",
                  },
                ].map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-800 transition-colors"
                  >
                    <input
                      type="radio"
                      {...register("preferredSolution")}
                      value={option.value}
                      onChange={() => handlePreferredSolutionClick(option.value)}
                      className="w-4 h-4"
                    />
                    <span className="text-base text-foreground">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
              {errors.preferredSolution && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.preferredSolution.message}
                </p>
              )}
            </div>
          )}

          {/* Step 16: Open Comments */}
          {currentStep === 16 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-2">Question 15</h2>
              <p className="text-lg mb-6">
                Anything else we should know about your AI & GenAI plans or
                challenges?
              </p>
              <Textarea
                {...register("openComments")}
                placeholder="For example: timelines, critical projects, existing vendors, budget ranges, or specific business problems you're under pressure to solve."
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
            {/* Hide Next button for question steps 2-11 (Q1-Q10), 12 (currentReality), 13 (desiredReality), 15 (preferredSolution) */}
            {/* Keep Next button for step 14 (obstacles - multi-choice) */}
            {(currentStep >= 2 && currentStep <= 13) || currentStep === 15 ? null : currentStep < totalSteps ? (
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
