"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GripVertical, X } from "lucide-react";

interface ProcessStepsInputProps {
  steps: string[];
  onChange: (steps: string[]) => void;
  errors?: { [key: number]: { message?: string } };
  globalError?: string;
}

export function ProcessStepsInput({ steps, onChange, errors, globalError }: ProcessStepsInputProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleStepChange = (index: number, value: string) => {
    const newSteps = [...steps];
    newSteps[index] = value;
    onChange(newSteps);
  };

  const addStep = () => {
    if (steps.length < 15) {
      onChange([...steps, ""]);
    }
  };

  const removeStep = (index: number) => {
    if (steps.length > 1) {
      const newSteps = steps.filter((_, i) => i !== index);
      onChange(newSteps);
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/html", "");
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }

    const newSteps = [...steps];
    const draggedStep = newSteps[draggedIndex];
    
    // Remove the dragged item
    newSteps.splice(draggedIndex, 1);
    
    // Insert at new position
    const insertIndex = draggedIndex < dropIndex ? dropIndex - 1 : dropIndex;
    newSteps.splice(insertIndex, 0, draggedStep);
    
    onChange(newSteps);
    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const nonEmptySteps = steps.filter(step => step.trim().length > 0);
  const isMinimumMet = nonEmptySteps.length >= 5;
  const isMaximumReached = steps.length >= 15;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Label className="text-lg font-semibold">Process Steps *</Label>
        <div className="text-sm text-muted-foreground">
          {nonEmptySteps.length}/15 steps
          {!isMinimumMet && (
            <span className="text-red-500 ml-2">
              (Minimum 5 required)
            </span>
          )}
        </div>
      </div>
      
      <p className="text-sm text-muted-foreground">
        List the main steps in this process. You can drag and drop to reorder them.
      </p>

      <div className="space-y-3">
        {steps.map((step, index) => (
          <div
            key={index}
            className={`flex gap-2 items-start p-3 border rounded-lg transition-all ${
              draggedIndex === index 
                ? "opacity-50 bg-black dark:bg-gray-800" 
                : "bg-black dark:bg-gray-900"
            }`}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, index)}
            onDragEnd={handleDragEnd}
          >
            {/* Drag handle */}
            <div className="flex items-center justify-center w-6 h-9 cursor-grab active:cursor-grabbing">
              <GripVertical className="w-4 h-4 text-gray-400" />
            </div>
            
            {/* Step number */}
            <div className="flex items-center justify-center w-8 h-9 bg-black dark:bg-gray-700 rounded text-sm font-medium">
              {index + 1}
            </div>
            
            {/* Step input */}
            <div className="flex-1">
              <Input
                value={step}
                onChange={(e) => handleStepChange(index, e.target.value)}
                placeholder={`Step ${index + 1}: e.g., Agent reviews ticket details and categorizes issue`}
                className="border-0 bg-transparent  dark:focus:bg-gray-800 transition-colors"
              />
              {errors?.[index] && (
                <p className="text-sm text-red-600 mt-1">
                  {errors[index].message}
                </p>
              )}
            </div>
            
            {/* Remove button */}
            {steps.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeStep(index)}
                className="w-9 bg-red-800 h-9 p-0 hover:bg-red-900"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        ))}
      </div>

      {/* Add step button */}
      <div className="flex justify-between items-center">
        <Button
          type="button"
          variant="secondary"
          onClick={addStep}
          disabled={isMaximumReached}
          className="flex items-center gap-2"
        >
          Add Step
          {isMaximumReached && (
            <span className="text-xs text-muted-foreground">(Max reached)</span>
          )}
        </Button>
        
        {/* Validation status */}
        <div className="text-sm">
          {isMinimumMet ? (
            <span className="text-green-600">✓ Minimum steps met</span>
          ) : (
            <span className="text-red-600">
              Need {5 - nonEmptySteps.length} more step{5 - nonEmptySteps.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      {/* Global error */}
      {globalError && (
        <p className="text-sm text-red-600">
          {globalError}
        </p>
      )}

      {/* Help text */}
      <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
        <p className="text-sm text-blue-800 dark:text-blue-200">
          <strong>Tip:</strong> Be specific about each step. Include decision points, 
          data inputs/outputs, and any manual tasks. This helps our AI better identify 
          automation opportunities.
        </p>
      </div>
    </div>
  );
}