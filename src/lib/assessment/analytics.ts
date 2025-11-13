/**
 * Analytics tracking utility for assessment system
 * Integrates with Google Analytics or similar services
 */

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

export type AnalyticsEvent =
  | "assessment_landing_view"
  | "assessment_start"
  | "assessment_step_complete"
  | "assessment_complete"
  | "assessment_results_view"
  | "assessment_cta_click"
  | "assessment_call_booked";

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
  eventName: AnalyticsEvent,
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
    console.log("Analytics Event:", eventName, params);
  }

  // You can also send to your own analytics endpoint
  // fetch('/api/analytics', { method: 'POST', body: JSON.stringify({ event: eventName, params }) })
}

/**
 * Track landing page view
 */
export function trackLandingView(): void {
  trackEvent("assessment_landing_view");
}

/**
 * Track assessment start
 */
export function trackAssessmentStart(): void {
  trackEvent("assessment_start");
}

/**
 * Track step completion
 */
export function trackStepComplete(step: number, totalSteps: number): void {
  trackEvent("assessment_step_complete", {
    event_category: "assessment",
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
  trackEvent("assessment_complete", {
    event_category: "assessment",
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
export function trackResultsView(segment: string): void {
  trackEvent("assessment_results_view", {
    event_category: "assessment",
    event_label: segment,
    segment,
  });
}

/**
 * Track CTA click
 */
export function trackCTAClick(ctaText: string, ctaType: "primary" | "secondary"): void {
  trackEvent("assessment_cta_click", {
    event_category: "cta",
    event_label: ctaText,
    cta_type: ctaType,
  });
}

/**
 * Track call booking intent
 */
export function trackCallBooked(assessmentId: string): void {
  trackEvent("assessment_call_booked", {
    event_category: "conversion",
    event_label: assessmentId,
  });
}


