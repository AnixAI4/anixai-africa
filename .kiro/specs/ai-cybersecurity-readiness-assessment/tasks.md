# Implementation Plan

## Overview
This implementation plan breaks down the AI-Cybersecurity Readiness Assessment feature into discrete, manageable coding tasks. Each task builds incrementally on previous work, following the proven patterns from the existing AI-Readiness Assessment while adapting for cybersecurity-specific requirements.

## Task List

- [x] 1. Set up database schema and types







- [x] 1.1 Add CybersecurityAssessmentSubmission model to Prisma schema


  - Add model with all 15 question score fields (q1Score through q15Score)
  - Add enums for CyberSegment, CyberRole, CyberIndustry
  - Add indexes for email, segment, createdAt, industry
  - Add email sequence tracking fields
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 11.1_

- [x] 1.2 Create TypeScript types for cybersecurity assessment


  - Create src/types/cybersecurity-assessment.ts
  - Define CyberSegment, CyberRole, CyberIndustry types
  - Define CybersecurityAssessmentFormData interface
  - Define CybersecurityAssessmentResults interface
  - Define CyberSegmentContent interface
  - _Requirements: 11.2_

- [x] 1.3 Run database migration




  - Generate Prisma migration for new model
  - Apply migration to development database
  - Verify schema changes
  - _Requirements: 9.5_

- [-] 2. Implement scoring and segment logic


- [x] 2.1 Create cybersecurity scoring utility functions


  - Create src/lib/cybersecurity-assessment/scoring.ts
  - Implement calculateScore() for 15 questions (sum of q1-q15)
  - Implement calculatePercentage() (score/60 * 100)
  - Implement determineSegment() (RED: 15-29, AMBER: 30-44, GREEN: 45-60)
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ]* 2.2 Write property test for score calculation
  - **Property 4: Score calculation correctness**
  - **Validates: Requirements 5.1**

- [ ]* 2.3 Write property test for segment classification
  - **Property 5: Segment classification correctness**
  - **Validates: Requirements 5.2, 5.3, 5.4**

- [x] 2.4 Implement getSegmentContent() function



  - Create segment-specific content for RED (critical security gaps)
  - Create segment-specific content for AMBER (partial coverage)
  - Create segment-specific content for GREEN (strong posture)
  - Include 3-5 insights per segment
  - Include 5-7 recommendations per segment
  - Include primary and secondary CTAs
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [ ]* 2.5 Write property test for segment content completeness
  - **Property 6: Segment content completeness**
  - **Validates: Requirements 6.4, 6.5, 6.6**

- [-] 3. Create API endpoints




- [x] 3.1 Implement POST /api/cybersecurity-assessment/submit endpoint

  - Create src/app/api/cybersecurity-assessment/submit/route.ts
  - Implement Zod validation schema for 15 questions
  - Implement rate limiting (2 per hour per IP)
  - Calculate score and segment
  - Save to database with email sequence initialization
  - Return submission ID, score, percentage, segment
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 9.1, 9.2, 9.3, 9.4_

- [ ]* 3.2 Write property test for form validation
  - **Property 1: Form validation prevents invalid submissions**
  - **Validates: Requirements 2.2, 2.3, 3.4**

- [ ]* 3.3 Write property test for database persistence
  - **Property 10: Database persistence completeness**
  - **Validates: Requirements 9.1, 9.2, 9.3, 9.4**

- [x] 3.4 Implement GET /api/cybersecurity-assessment/results/[id] endpoint





  - Create src/app/api/cybersecurity-assessment/results/[id]/route.ts
  - Fetch submission by ID from database
  - Return submission data with segment content
  - Handle not found errors
  - _Requirements: 5.5, 6.1, 6.2, 6.3_

- [x] 4. Build email templates and sequence logic






- [x] 4.1 Create cybersecurity email templates

  - Create src/lib/cybersecurity-assessment/email-templates.ts
  - Implement sendCybersecurityWelcomeEmail() with segment-specific content
  - Implement sendCybersecurityFollowUpEmail() for 4 follow-up emails
  - Include score, segment, results link, CTAs in welcome email
  - Create distinct content for each follow-up (Day 2, 5, 10, 14)
  - _Requirements: 7.1, 7.2, 7.3, 8.3_

- [ ]* 4.2 Write property test for welcome email delivery
  - **Property 7: Welcome email delivery**
  - **Validates: Requirements 7.1, 7.2, 7.3**


- [x] 4.3 Create email sequence processor

  - Create src/lib/cybersecurity-assessment/email-sequence.ts
  - Implement processCybersecurityEmailSequence() function
  - Schedule emails at day 0, 2, 5, 10, 14
  - Track sequence progress in database
  - Stop sequence when callBooked is true
  - _Requirements: 8.1, 8.2, 8.4, 8.5_

- [ ]* 4.4 Write property test for email sequence scheduling
  - **Property 8: Email sequence scheduling**
  - **Validates: Requirements 8.1, 8.2, 8.3, 8.5**

- [ ]* 4.5 Write property test for email sequence termination
  - **Property 9: Email sequence termination on engagement**
  - **Validates: Requirements 8.4**

- [x] 5. Checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Create landing page




- [x] 6.1 Implement landing page component


  - Create src/app/ai-cybersecurity-assessment/page.tsx
  - Add metadata for SEO (title, description, OpenGraph)
  - Create src/components/cybersecurity-assessment/CybersecurityLandingPageView.tsx
  - Display value proposition focused on AI/LLM security
  - Show estimated completion time (3-5 minutes)
  - Add prominent "Start Assessment" CTA button
  - _Requirements: 1.1, 1.3, 1.4_

- [x] 6.2 Implement CTA navigation


  - Link CTA button to /ai-cybersecurity-assessment/start
  - Track "assessment_started" analytics event
  - _Requirements: 1.2, 13.1_

- [ ]* 6.3 Write unit tests for landing page rendering
  - Test metadata presence
  - Test CTA button presence
  - Test completion time display
  - _Requirements: 1.1, 1.3, 1.4_

- [x] 7. Build quiz interface




- [x] 7.1 Create quiz page and form component


  - Create src/app/ai-cybersecurity-assessment/start/page.tsx
  - Create src/components/cybersecurity-assessment/CybersecurityAssessmentForm.tsx
  - Set up React Hook Form with Zod validation
  - Implement 17-step flow (1 contact + 15 questions + 1 comments)
  - Add progress indicator with percentage calculation
  - _Requirements: 2.1, 3.1, 3.2, 3.5_

- [x] 7.2 Implement contact information step

  - Add fields: firstName, lastName, email, company, role, industry
  - Add role dropdown with 8 options (including CISO, Security Director)
  - Add industry dropdown with 8 options (including Healthcare, Technology)
  - Implement validation for required fields and email format
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 7.3 Implement 15 cybersecurity questions

  - Add all 15 questions with exact wording from requirements
  - Implement 4-point scale: Not addressed (1), Partially addressed (2), Done but needs improvement (3), Fully & well-executed (4)
  - Display one question per step
  - Implement validation to require selection before proceeding
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 7.4 Implement navigation and state management

  - Add Back button (disabled on first step)
  - Add Next button (changes to Submit on last step)
  - Preserve responses when navigating back
  - Save progress to localStorage after each response
  - Restore progress from localStorage on page load
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ]* 7.5 Write property test for navigation preservation
  - **Property 2: Navigation preserves user responses**
  - **Validates: Requirements 4.2, 4.5**

- [ ]* 7.6 Write property test for progress calculation
  - **Property 3: Progress calculation accuracy**
  - **Validates: Requirements 3.5**

- [x] 7.7 Implement form submission

  - Call POST /api/cybersecurity-assessment/submit
  - Handle loading state during submission
  - Handle submission errors with user-friendly messages
  - Navigate to results page on success
  - Clear localStorage on successful submission
  - Track "assessment_completed" analytics event
  - _Requirements: 5.5, 13.3_

- [ ]* 7.8 Write integration test for complete submission flow
  - Test end-to-end from contact info through all questions to submission
  - Verify database record creation
  - Verify navigation to results page
  - _Requirements: 5.5_

- [x] 8. Create results page






- [x] 8.1 Implement results page component

  - Create src/app/ai-cybersecurity-assessment/results/page.tsx
  - Fetch results from GET /api/cybersecurity-assessment/results/[id]
  - Display loading state while fetching
  - Handle errors (ID not found, network errors)
  - Track "results_viewed" analytics event
  - _Requirements: 5.5, 6.1, 6.2, 6.3_

- [x] 8.2 Create score visualization component


  - Reuse or adapt ScoreGauge component for cybersecurity context
  - Display total score (15-60)
  - Display percentage
  - Display segment badge with color coding
  - _Requirements: 5.5_

- [x] 8.3 Display segment-specific content

  - Show segment-specific headline
  - Show segment-specific message
  - Display 3-5 key insights in list format
  - Display 5-7 recommendations in numbered list
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 8.4 Implement CTAs and sharing

  - Display primary CTA button with segment-specific text
  - Display secondary CTA button (phone contact)
  - Add query parameters to CTA links (submission ID, segment)
  - Add social sharing buttons (LinkedIn, Twitter)
  - Add "Copy link" functionality
  - Track "cta_clicked" analytics events
  - _Requirements: 6.6, 13.4, 15.1, 15.2, 15.3, 15.4_

- [ ]* 8.5 Write property test for CTA navigation with context
  - **Property 18: CTA navigation with context**
  - **Validates: Requirements 15.3**

- [x] 8.6 Implement PDF download functionality


  - Add "Download PDF Report" button
  - Generate PDF with score, segment, insights, recommendations
  - Include branding and formatting
  - _Requirements: 15.5_

- [ ]* 8.7 Write property test for PDF generation
  - **Property 19: PDF generation completeness**
  - **Validates: Requirements 15.5**

- [x] 9. Integrate with admin dashboard










- [x] 9.1 Add cybersecurity assessments to admin dashboard






  - Update src/app/admin/assessments/page.tsx or create separate page
  - Display list of cybersecurity assessment submissions
  - Show key fields: name, company, email, score, segment, date
  - Show email sequence status
  - _Requirements: 10.1, 10.2_

- [x] 9.2 Implement filtering and sorting


  - Add filters for segment, industry, date range, email sequence status
  - Implement sorting by date, score, segment
  - _Requirements: 10.4_

- [ ]* 9.3 Write property test for admin filtering
  - **Property 11: Admin filtering functionality**
  - **Validates: Requirements 10.4**

- [x] 9.4 Implement detail view


  - Add click handler to view full submission details
  - Display all 15 question responses
  - Display calculated scores and segment
  - Display email sequence history
  - _Requirements: 10.3_

- [x] 9.5 Implement export functionality


  - Add "Export to CSV" button
  - Generate CSV with all submission fields
  - Include all 15 question scores
  - Handle large datasets efficiently
  - _Requirements: 10.5_

- [ ]* 9.6 Write property test for export data integrity
  - **Property 12: Export data integrity**
  - **Validates: Requirements 10.5**

- [ ] 10. Implement analytics tracking













- [x] 10.1 Add analytics events throughout the flow


  - Track "assessment_started" on landing page
  - Track "step_completed" on each quiz step
  - Track "assessment_completed" on submission
  - Track "cta_clicked" on CTA button clicks
  - Track "results_viewed" on results page load
  - Include relevant metadata (step number, segment, score)
  - _Requirements: 13.1, 13.2, 13.3, 13.4_

- [ ]* 10.2 Write property test for analytics event tracking
  - **Property 16: Analytics event tracking**
  - **Validates: Requirements 13.1, 13.2, 13.3, 13.4**

- [ ] 11. Implement accessibility features
- [ ] 11.1 Add ARIA labels and semantic HTML
  - Add ARIA labels to all form inputs
  - Add ARIA labels to all buttons
  - Use semantic HTML elements (nav, main, section, article)
  - Add role attributes where appropriate
  - _Requirements: 12.5_

- [ ]* 11.2 Write property test for ARIA labeling
  - **Property 15: ARIA labeling completeness**
  - **Validates: Requirements 12.5**

- [ ] 11.3 Implement keyboard navigation
  - Ensure all interactive elements are keyboard accessible
  - Implement proper tab order
  - Add visible focus indicators
  - Support Enter key for form submission
  - _Requirements: 12.4_

- [ ]* 11.4 Write property test for keyboard accessibility
  - **Property 14: Keyboard accessibility**
  - **Validates: Requirements 12.4**

- [ ] 11.5 Verify color contrast and responsive design
  - Test color contrast ratios meet WCAG 2.1 AA standards
  - Test responsive layouts at 320px, 768px, 1024px, 1920px
  - Ensure no horizontal scrolling at any viewport width
  - _Requirements: 12.1, 12.3_

- [ ]* 11.6 Write property test for responsive rendering
  - **Property 13: Responsive rendering**
  - **Validates: Requirements 12.1**

- [ ] 12. Implement GDPR compliance features
- [ ] 12.1 Add data deletion endpoint
  - Create DELETE /api/cybersecurity-assessment/data-deletion endpoint
  - Verify user identity before deletion
  - Remove all personal data from database
  - Log deletion requests for audit trail
  - _Requirements: 14.5_

- [ ]* 12.2 Write property test for GDPR data deletion
  - **Property 17: GDPR data deletion**
  - **Validates: Requirements 14.5**

- [ ] 12.3 Add privacy policy links
  - Add privacy policy link to contact information step
  - Add privacy policy link to footer
  - Ensure links are visible and accessible
  - _Requirements: 14.4_

- [ ] 13. Final testing and polish
- [ ] 13.1 Run full accessibility audit
  - Run axe-core automated tests
  - Run Lighthouse accessibility audit
  - Test with screen readers (NVDA or JAWS)
  - Fix any identified issues
  - _Requirements: 12.3, 12.4, 12.5_

- [ ] 13.2 Test error handling scenarios
  - Test network failures during submission
  - Test invalid submission data
  - Test rate limiting behavior
  - Test email delivery failures
  - Verify user-friendly error messages
  - _Requirements: 7.4_

- [ ] 13.3 Performance testing
  - Test page load times
  - Test form submission response times
  - Test database query performance
  - Optimize any slow operations
  - _Requirements: 9.5_

- [ ] 13.4 Cross-browser testing
  - Test in Chrome, Firefox, Safari, Edge
  - Test on mobile devices (iOS Safari, Chrome Android)
  - Fix any browser-specific issues
  - _Requirements: 12.1_

- [ ] 14. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- All property-based tests should run a minimum of 100 iterations
- Each property test must include the tagging comment format specified in the design
- Optional tasks marked with * can be skipped for MVP but are recommended for production
- The implementation follows the proven patterns from the existing AI-Readiness Assessment
- All 15 cybersecurity questions use a 4-point scale (1-4) instead of the 5-point scale (1-5) used in AI-Readiness
- Total possible score is 60 (15 questions × 4 points) instead of 50
- Segment thresholds are adjusted: RED (15-29), AMBER (30-44), GREEN (45-60)
