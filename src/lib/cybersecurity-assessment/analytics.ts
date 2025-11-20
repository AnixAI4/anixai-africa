/**
 * Analytics tracking utility for cybersecurity assessment system
 * Integrates with Google Analytics or similar services
 */

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

export type CyberAnalyticsEvent =
  | "cyber_assessment_landing_view"
  | "cyber_assessment_start"
  | "cyber_assessment_step_complete"
  | "cyber_assessment_complete"
  | "cyber_assessment_results_view"
  | "cyber_assessment_cta_click"
  | "cyber_assessment_call_booked";

interface EventParams {
  event_category?: string;
  event_label?: string;
  value?: number;
  [key: string]: any;
}

/**
 * Track an analytics event
 */
export function trackEvent(
  eventName: CyberAnalyticsEvent,
  params?: EventParams
): void {
  // Google Analytics 4
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", eventName, {
      ...params,
    });
  }

  // Log to console in development
  if (process.env.NODE_ENV === "development") {
    console.log("Cybersecurity Analytics Event:", eventName, params);
  }

  // You can also send to your own analytics endpoint
  // fetch('/api/analytics', { method: 'POST', body: JSON.stringify({ event: eventName, params }) })
}

/**
 * Track landing page view
 */
export function trackLandingView(): void {
  trackEvent("cyber_assessment_landing_view");
}

/**
 * Track assessment start
 */
export function trackAssessmentStart(): void {
  trackEvent("cyber_assessment_start");
}

/**
 * Track step completion
 */
export function trackStepComplete(step: number, totalSteps: number): void {
  trackEvent("cyber_assessment_step_complete", {
    event_category: "cybersecurity_assessment",
    event_label: `step_${step}`,
    value: step,
    step_number: step,
    total_steps: totalSteps,
    progress_percentage: Math.round((step / totalSteps) * 100),
  });
}

/**
 * Track assessment completion
 */
export function trackAssessmentComplete(
  segment: string,
  score: number,
  scorePercentage: number
): void {
  trackEvent("cyber_assessment_complete", {
    event_category: "cybersecurity_assessment",
    event_label: segment,
    value: score,
    segment,
    score,
    score_percentage: scorePercentage,
  });
}

/**
 * Track results page view
 */
export function trackResultsView(segment: string, score: number): void {
  trackEvent("cyber_assessment_results_view", {
    event_category: "cybersecurity_assessment",
    event_label: segment,
    segment,
    score,
  });
}

/**
 * Track CTA click
 */
export function trackCTAClick(
  ctaText: string,
  ctaType: "primary" | "secondary",
  segment?: string
): void {
  trackEvent("cyber_assessment_cta_click", {
    event_category: "cta",
    event_label: ctaText,
    cta_type: ctaType,
    segment,
  });
}

/**
 * Track call booking intent
 */
export function trackCallBooked(assessmentId: string): void {
  trackEvent("cyber_assessment_call_booked", {
    event_category: "conversion",
    event_label: assessmentId,
  });
}
