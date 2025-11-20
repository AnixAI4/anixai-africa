"use client";

import { useEffect, useState, useRef } from "react";
import type { Segment } from "@/types/assessment";

interface ScoreGaugeProps {
  score: number;
  percentage: number;
  segment: Segment;
  maxScore?: number; // Optional max score, defaults to 50 for AI readiness
}

export function ScoreGauge({ score, percentage, segment, maxScore = 50 }: ScoreGaugeProps) {
  const [animatedPercentage, setAnimatedPercentage] = useState(0);
  const pathRef = useRef<SVGPathElement | null>(null);
  const [pathLength, setPathLength] = useState(0);

  useEffect(() => {
    // Animate the percentage
    const duration = 1000; // 1 second
    const steps = 60;
    const increment = percentage / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(increment * step, percentage);
      setAnimatedPercentage(current);

      if (step >= steps) {
        clearInterval(timer);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [percentage]);

  useEffect(() => {
    // Measure the actual length of the arc path once mounted
    if (pathRef.current) {
      const total = pathRef.current.getTotalLength();
      setPathLength(total);
    }
  }, []);

  const getSegmentColor = () => {
    switch (segment) {
      case "RED":
        return "text-red-500";
      case "AMBER":
        return "text-amber-500";
      case "GREEN":
        return "text-green-500";
    }
  };

  const getSegmentBgColor = () => {
    switch (segment) {
      case "RED":
        return "bg-red-500";
      case "AMBER":
        return "bg-amber-500";
      case "GREEN":
        return "bg-green-500";
    }
  };

  // Fraction of the semicircle to show based on percentage (0 to 1)
  const fraction = animatedPercentage / 100;
  const dashOffset = pathLength > 0 ? pathLength * (1 - fraction) : 0;

  return (
    <div className="flex flex-col items-center justify-center">
      {/* Circular Gauge */}
      <div className="relative w-64 h-40 mb-4">
        <svg
          className="w-full h-full"
          viewBox="0 0 200 100"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background arc */}
          <path
            d="M 20 80 A 80 80 0 0 1 180 80"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="20"
            strokeLinecap="round"
          />
          {/* Progress arc */}
          <path
            ref={pathRef}
            d="M 20 80 A 80 80 0 0 1 180 80"
            fill="none"
            stroke={segment === "RED" ? "#ef4444" : segment === "AMBER" ? "#f59e0b" : "#10b981"}
            strokeWidth="20"
            strokeLinecap="round"
            // Draw only the portion of the path that corresponds to the percentage
            strokeDasharray={pathLength}
            strokeDashoffset={dashOffset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        {/* Score text in center */}
        <div className="absolute inset-0 flex items-center justify-center mt-6">
          <div className="text-center">
            <div className={`text-5xl font-bold ${getSegmentColor()}`}>
              {Math.round(animatedPercentage)}%
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              Score: {score}/{maxScore}
            </div>
          </div>
        </div>
      </div>

      {/* Segment indicator */}
      <div className="flex items-center gap-2">
        <div
          className={`w-4 h-4 rounded-full ${getSegmentBgColor()}`}
        />
        <span className={`text-lg font-semibold ${getSegmentColor()}`}>
          {segment} Readiness
        </span>
      </div>
    </div>
  );
}


