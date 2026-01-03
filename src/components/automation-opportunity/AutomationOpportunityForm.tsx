"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { AutomationOpportunityFormSchema } from "@/types/automation-opportunity";
import type { AutomationOpportunityForm } from "@/types/automation-opportunity";
import { ProcessStepsInput } from "./ProcessStepsInput";
import { createContextMenuHandler } from "@/lib/context-menu";
import axios from "axios";

export function AutomationOpportunityForm() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const totalSteps = 12; // Contact + 10 process fields + Summary

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors },
    trigger,
  } = useForm<AutomationOpportunityForm>({
    resolver: zodResolver(AutomationOpportunityFormSchema),
    mode: "onChange",
    defaultValues: {
      steps: [""],
      painPoints: [""],
      systemsUsed: [""],
      constraints: [""],
      budgetRange: {
        min: 0,
        max: 0,
        currency: "USD"
      },
      volumes: {
        frequency: "daily",
        volume: 1,
        unit: ""
      },
      peopleInvolved: {
        avgTimePerCase: 1,
        timeUnit: "minutes"
      }
    },
  });

  const watchedValues = watch();

  // Field arrays for dynamic lists
  const { fields: painPointFields, append: appendPainPoint, remove: removePainPoint } = useFieldArray({
    control,
    name: "painPoints",
  });

  const { fields: systemFields, append: appendSystem, remove: removeSystem } = useFieldArray({
    control,
    name: "systemsUsed",
  });

  const { fields: constraintFields, append: appendConstraint, remove: removeConstraint } = useFieldArray({
    control,
    name: "constraints",
  });

  // Ensure there's always at least one field for each array
  useEffect(() => {
    if (painPointFields.length === 0) {
      appendPainPoint("");
    }
    if (systemFields.length === 0) {
      appendSystem("");
    }
    if (constraintFields.length === 0) {
      appendConstraint("");
    }
  }, [painPointFields.length, systemFields.length, constraintFields.length, appendPainPoint, appendSystem, appendConstraint]);

  // Save and restore progress from localStorage
  useEffect(() => {
    const savedProgress = localStorage.getItem("automationOpportunityProgress");
    if (savedProgress && currentStep === 1) {
      try {
        const data = JSON.parse(savedProgress);
        // Restore form data
        Object.keys(data).forEach((key) => {
          if (data[key] !== undefined && data[key] !== null) {
            setValue(key as keyof AutomationOpportunityForm, data[key]);
          }
        });
        
        // Restore current step if it was saved
        const savedStep = localStorage.getItem("automationOpportunityCurrentStep");
        if (savedStep) {
          const stepNumber = parseInt(savedStep, 10);
          if (stepNumber > 1 && stepNumber <= totalSteps) {
            setCurrentStep(stepNumber);
          }
        }
      } catch (e) {
        // Clear corrupted data
        localStorage.removeItem("automationOpportunityProgress");
        localStorage.removeItem("automationOpportunityCurrentStep");
      }
    }
  }, [setValue, currentStep, totalSteps]);

  // Save progress to localStorage with debouncing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      localStorage.setItem("automationOpportunityProgress", JSON.stringify(watchedValues));
      localStorage.setItem("automationOpportunityCurrentStep", currentStep.toString());
    }, 500); // Debounce for 500ms

    return () => clearTimeout(timeoutId);
  }, [watchedValues, currentStep]);

  const progress = (currentStep / totalSteps) * 100;

  const handleNext = async () => {
    let isValid = false;
    let fieldsToValidate: (keyof AutomationOpportunityForm)[] = [];

    if (currentStep === 1) {
      // Contact information
      fieldsToValidate = ["firstName", "lastName", "email", "company", "role", "industry"];
    } else if (currentStep === 2) {
      // Process basics
      fieldsToValidate = ["processName", "processOwner"];
    } else if (currentStep === 3) {
      // Process flow
      fieldsToValidate = ["trigger", "endOutcome"];
    } else if (currentStep === 4) {
      // Process steps - validate that we have 5-15 non-empty steps
      fieldsToValidate = ["steps"];
      // Additional validation for step count
      const nonEmptySteps = watchedValues.steps?.filter(step => step.trim().length > 0) || [];
      if (nonEmptySteps.length < 5) {
        alert("Please provide at least 5 process steps.");
        return;
      }
    } else if (currentStep === 5) {
      // Process volumes
      fieldsToValidate = ["volumes"];
    } else if (currentStep === 6) {
      // People involved - only validate required fields
      fieldsToValidate = ["peopleInvolved.avgTimePerCase", "peopleInvolved.timeUnit"];
      // Additional validation for required fields
      if (!watchedValues.peopleInvolved?.avgTimePerCase || watchedValues.peopleInvolved?.avgTimePerCase < 1) {
        alert("Please provide a valid average time per case.");
        return;
      }
      if (!watchedValues.peopleInvolved?.timeUnit) {
        alert("Please select a time unit.");
        return;
      }
    } else if (currentStep === 7) {
      // Pain points - validate at least one non-empty pain point
      fieldsToValidate = ["painPoints"];
      const nonEmptyPainPoints = watchedValues.painPoints?.filter(point => point.trim().length > 0) || [];
      if (nonEmptyPainPoints.length === 0) {
        alert("Please provide at least one pain point.");
        return;
      }
    } else if (currentStep === 8) {
      // Systems used - validate at least one non-empty system
      fieldsToValidate = ["systemsUsed"];
      const nonEmptySystems = watchedValues.systemsUsed?.filter(system => system.trim().length > 0) || [];
      if (nonEmptySystems.length === 0) {
        alert("Please provide at least one system used in this process.");
        return;
      }
    } else if (currentStep === 9) {
      // Error/rework percentage (optional)
      isValid = true; // Optional field, no validation needed
    } else if (currentStep === 10) {
      // Constraints (optional)
      isValid = true; // Optional field, no validation needed
    } else if (currentStep === 11) {
      // Budget range
      fieldsToValidate = ["budgetRange"];
      // Additional validation for budget range
      if (watchedValues.budgetRange && watchedValues.budgetRange.max < watchedValues.budgetRange.min) {
        alert("Maximum budget must be greater than or equal to minimum budget.");
        return;
      }
    } else if (currentStep === 12) {
      // Final validation - validate entire form
      isValid = await trigger();
    }

    // Validate specified fields
    if (fieldsToValidate.length > 0) {
      isValid = await trigger(fieldsToValidate);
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

  const onSubmit = async (data: AutomationOpportunityForm) => {
    setIsSubmitting(true);
    try {
      // Clean up data before submission
      const cleanedData = {
        ...data,
        steps: data.steps.filter(step => step.trim().length > 0),
        painPoints: data.painPoints.filter(point => point.trim().length > 0),
        systemsUsed: data.systemsUsed.filter(system => system.trim().length > 0),
        constraints: data.constraints.filter(constraint => constraint.trim().length > 0),
      };

      const response = await axios.post("/api/automation-opportunity/submit", {
        formData: cleanedData,
      }, {
        timeout: 10000, // 10 second timeout for form submission
      });
      
      // Clear saved progress on successful submission
      localStorage.removeItem("automationOpportunityProgress");
      localStorage.removeItem("automationOpportunityCurrentStep");
      
      router.push(`/ai-automation-opportunity-finder/results?id=${response.data.id}`);
    } catch (error: any) {
      console.error("Submission error:", error);
      
      let errorMessage = "Failed to submit analysis request. Please try again.";
      
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        errorMessage = "Request timed out. Please check your connection and try again.";
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      alert(errorMessage);
      setIsSubmitting(false);
    }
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
                  <option className="bg-black text-white" value="">Select your role</option>
                  <option className="bg-black text-white" value="CXO">CXO</option>
                  <option className="bg-black text-white" value="CTO_CIO">CTO/CIO</option>
                  <option className="bg-black text-white" value="DIRECTOR">Director</option>
                  <option className="bg-black text-white" value="HEAD_OF_AI_DIGITAL">Head of AI/Digital</option>
                  <option className="bg-black text-white" value="ENTERPRISE_ARCHITECT">Enterprise Architect</option>
                  <option className="bg-black text-white" value="PROCESS_OWNER">Process Owner</option>
                  <option className="bg-black text-white" value="BUSINESS_ANALYST">Business Analyst</option>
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
                  <option className="bg-black text-white" value="HEALTHCARE">Healthcare</option>
                  <option className="bg-black text-white" value="LOGISTICS">Logistics</option>
                  <option className="bg-black text-white" value="TECHNOLOGY">Technology</option>
                  <option className="bg-black text-white" value="OTHER">Other</option>
                </select>
                {errors.industry && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.industry.message}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Process Basics */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Process Information</h2>
              <div>
                <Label htmlFor="processName">Process Name *</Label>
                <Input
                  id="processName"
                  {...register("processName")}
                  placeholder="e.g., Customer Support Ticket Resolution"
                  className="mt-1"
                />
                {errors.processName && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.processName.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="processOwner">Process Owner *</Label>
                <Input
                  id="processOwner"
                  {...register("processOwner")}
                  placeholder="e.g., Customer Service Manager"
                  className="mt-1"
                />
                {errors.processOwner && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.processOwner.message}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Process Flow */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Process Flow</h2>
              <div>
                <Label htmlFor="trigger">What triggers this process? *</Label>
                <Textarea
                  id="trigger"
                  {...register("trigger")}
                  placeholder="e.g., Customer submits a support ticket via email or web form"
                  className="mt-1 min-h-[80px]"
                />
                {errors.trigger && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.trigger.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="endOutcome">What is the end outcome? *</Label>
                <Textarea
                  id="endOutcome"
                  {...register("endOutcome")}
                  placeholder="e.g., Customer issue is resolved and ticket is closed with satisfaction survey completed"
                  className="mt-1 min-h-[80px]"
                />
                {errors.endOutcome && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.endOutcome.message}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Process Steps */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Process Steps</h2>
              <ProcessStepsInput
                steps={watchedValues.steps || [""]}
                onChange={(newSteps) => setValue("steps", newSteps)}
                errors={errors.steps as any}
                globalError={errors.steps?.message}
              />
            </div>
          )}

          {/* Step 5: Process Volumes */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Process Volumes</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="volumes.frequency">Frequency *</Label>
                  <select
                    id="volumes.frequency"
                    {...register("volumes.frequency")}
                    className="mt-1 flex h-9 w-full rounded-md border border-input bg-black text-white px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option className="bg-black text-white" value="daily">Daily</option>
                    <option className="bg-black text-white" value="weekly">Weekly</option>
                    <option className="bg-black text-white" value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="volumes.volume">Volume *</Label>
                  <Input
                    id="volumes.volume"
                    type="number"
                    min="1"
                    {...register("volumes.volume", { valueAsNumber: true })}
                    className="mt-1"
                  />
                  {errors.volumes?.volume && (
                    <p className="text-sm text-red-600 mt-1">
                      {errors.volumes.volume.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="volumes.unit">Unit *</Label>
                  <Input
                    id="volumes.unit"
                    {...register("volumes.unit")}
                    placeholder="e.g., tickets, orders, requests"
                    className="mt-1"
                  />
                  {errors.volumes?.unit && (
                    <p className="text-sm text-red-600 mt-1">
                      {errors.volumes.unit.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 6: People Involved */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">People Involved</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="peopleInvolved.l1Agents">L1 Agents (Optional)</Label>
                  <Input
                    id="peopleInvolved.l1Agents"
                    type="number"
                    min="0"
                    {...register("peopleInvolved.l1Agents", { 
                      valueAsNumber: true,
                      shouldUnregister: true
                    })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="peopleInvolved.l2Agents">L2 Agents (Optional)</Label>
                  <Input
                    id="peopleInvolved.l2Agents"
                    type="number"
                    min="0"
                    {...register("peopleInvolved.l2Agents", { 
                      valueAsNumber: true,
                      shouldUnregister: true
                    })}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="peopleInvolved.avgTimePerCase">Average Time Per Case *</Label>
                  <Input
                    id="peopleInvolved.avgTimePerCase"
                    type="number"
                    min="1"
                    {...register("peopleInvolved.avgTimePerCase", { valueAsNumber: true })}
                    className="mt-1"
                  />
                  {errors.peopleInvolved?.avgTimePerCase && (
                    <p className="text-sm text-red-600 mt-1">
                      {errors.peopleInvolved.avgTimePerCase.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="peopleInvolved.timeUnit">Time Unit *</Label>
                  <select
                    id="peopleInvolved.timeUnit"
                    {...register("peopleInvolved.timeUnit")}
                    className="mt-1 flex h-9 w-full rounded-md border border-input bg-black text-white px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option className="bg-black text-white" value="minutes">Minutes</option>
                    <option className="bg-black text-white" value="hours">Hours</option>
                  </select>
                </div>
              </div>
              <div>
                <Label htmlFor="peopleInvolved.escalationRate">Escalation Rate % (Optional)</Label>
                <Input
                  id="peopleInvolved.escalationRate"
                  type="number"
                  min="0"
                  max="100"
                  {...register("peopleInvolved.escalationRate", { 
                    valueAsNumber: true,
                    shouldUnregister: true
                  })}
                  placeholder="e.g., 15"
                  className="mt-1"
                />
              </div>
            </div>
          )}

          {/* Step 7: Pain Points */}
          {currentStep === 7 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Pain Points</h2>
              <p className="text-sm text-muted-foreground mb-4">
                What are the main challenges or inefficiencies in this process?
              </p>
              <div className="space-y-3">
                {painPointFields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 items-start">
                    <div className="flex-1">
                      <Textarea
                        {...register(`painPoints.${index}` as const)}
                        placeholder={`Pain point ${index + 1}: e.g., Manual data entry leads to errors and delays`}
                        className="mt-1 min-h-[60px]"
                      />
                      {errors.painPoints?.[index] && (
                        <p className="text-sm text-red-600 mt-1">
                          {errors.painPoints[index]?.message}
                        </p>
                      )}
                    </div>
                    {painPointFields.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removePainPoint(index)}
                        className="mt-1"
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => appendPainPoint("")}
              >
                Add Pain Point
              </Button>
              {errors.painPoints && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.painPoints.message}
                </p>
              )}
            </div>
          )}

          {/* Step 8: Systems Used */}
          {currentStep === 8 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Systems Used</h2>
              <p className="text-sm text-muted-foreground mb-4">
                What systems, tools, or applications are used in this process?
              </p>
              <div className="space-y-3">
                {systemFields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 items-start">
                    <div className="flex-1">
                      <Input
                        {...register(`systemsUsed.${index}` as const)}
                        placeholder={`System ${index + 1}: e.g., Salesforce CRM, Zendesk, Excel spreadsheets`}
                        className="mt-1"
                      />
                      {errors.systemsUsed?.[index] && (
                        <p className="text-sm text-red-600 mt-1">
                          {errors.systemsUsed[index]?.message}
                        </p>
                      )}
                    </div>
                    {systemFields.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeSystem(index)}
                        className="mt-1"
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => appendSystem("")}
              >
                Add System
              </Button>
              {errors.systemsUsed && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.systemsUsed.message}
                </p>
              )}
            </div>
          )}

          {/* Step 9: Error/Rework Percentage */}
          {currentStep === 9 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Quality Metrics</h2>
              <div>
                <Label htmlFor="errorReworkPercentage">Error/Rework Percentage (Optional)</Label>
                <Input
                  id="errorReworkPercentage"
                  type="number"
                  min="0"
                  max="100"
                  {...register("errorReworkPercentage", { 
                    valueAsNumber: true,
                    shouldUnregister: true
                  })}
                  placeholder="e.g., 10"
                  className="mt-1"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  What percentage of cases require rework or correction due to errors?
                </p>
              </div>
            </div>
          )}

          {/* Step 10: Constraints */}
          {currentStep === 10 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Constraints</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Are there any constraints or limitations we should be aware of? (Optional)
              </p>
              <div className="space-y-3">
                {constraintFields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 items-start">
                    <div className="flex-1">
                      <Textarea
                        {...register(`constraints.${index}` as const)}
                        placeholder={index === 0 ? "e.g., Regulatory compliance requirements, legacy system limitations, budget constraints, security policies" : `Constraint ${index + 1}: e.g., Data privacy regulations, integration limitations`}
                        className="mt-1 min-h-[60px]"
                      />
                    </div>
                    {constraintFields.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeConstraint(index)}
                        className="mt-1"
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => appendConstraint("")}
              >
                Add Constraint
              </Button>
            </div>
          )}

          {/* Step 11: Budget Range */}
          {currentStep === 11 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Budget Range</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="budgetRange.min">Minimum Budget *</Label>
                  <Input
                    id="budgetRange.min"
                    type="number"
                    min="0"
                    {...register("budgetRange.min", { valueAsNumber: true })}
                    className="mt-1"
                  />
                  {errors.budgetRange?.min && (
                    <p className="text-sm text-red-600 mt-1">
                      {errors.budgetRange.min.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="budgetRange.max">Maximum Budget *</Label>
                  <Input
                    id="budgetRange.max"
                    type="number"
                    min="0"
                    {...register("budgetRange.max", { valueAsNumber: true })}
                    className="mt-1"
                  />
                  {errors.budgetRange?.max && (
                    <p className="text-sm text-red-600 mt-1">
                      {errors.budgetRange.max.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="budgetRange.currency">Currency *</Label>
                  <select
                    id="budgetRange.currency"
                    {...register("budgetRange.currency")}
                    className="mt-1 flex h-9 w-full rounded-md border border-input bg-black text-white px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option className="bg-black text-white" value="USD">USD</option>
                    <option className="bg-black text-white" value="EUR">EUR</option>
                    <option className="bg-black text-white" value="GBP">GBP</option>
                    <option className="bg-black text-white" value="INR">INR</option>
                    <option className="bg-black text-white" value="AUD">AUD</option>
                    <option className="bg-black text-white" value="CAD">CAD</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 12: Summary */}
          {currentStep === 12 && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Review & Submit</h2>
              <div className="bg-gray-800 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Process Summary</h3>
                <p><strong>Process:</strong> {watchedValues.processName}</p>
                <p><strong>Owner:</strong> {watchedValues.processOwner}</p>
                <p><strong>Volume:</strong> {watchedValues.volumes?.volume} {watchedValues.volumes?.unit} {watchedValues.volumes?.frequency}</p>
                <p><strong>Steps:</strong> {watchedValues.steps?.filter(s => s.trim()).length} steps defined</p>
                <p><strong>Budget:</strong> {watchedValues.budgetRange?.currency} {watchedValues.budgetRange?.min} - {watchedValues.budgetRange?.max}</p>
              </div>
              <p className="text-sm text-muted-foreground">
                Click submit to analyze your process and generate automation opportunities with ROI calculations.
              </p>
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
            {currentStep < totalSteps ? (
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
                {isSubmitting ? "Analyzing..." : "Submit for Analysis"}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}