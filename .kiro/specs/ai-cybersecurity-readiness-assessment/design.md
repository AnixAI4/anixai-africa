# Design Document

## Overview

The AI-Cybersecurity Readiness Assessment is a web-based application that evaluates an organization's security posture for AI and LLM workloads. The system follows a proven pattern established by the existing AI-Readiness Assessment, adapted for cybersecurity-specific concerns.

The assessment flow consists of four main stages:
1. **Landing Page**: Marketing-focused introduction that explains the value proposition
2. **Quiz Interface**: Multi-step form collecting contact information and 15 cybersecurity questions
3. **Results Page**: Immediate display of score, segment classification, and personalized recommendations
4. **Email Sequence**: Automated nurture campaign with 5 emails over 14 days

The system leverages Next.js 14 with App Router, React Server Components, Prisma ORM with PostgreSQL, and integrates with existing email infrastructure.

## Architecture

### Technology Stack
- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL (via Prisma)
- **Email**: Existing email service infrastructure
- **Validation**: Zod schema validation
- **State Management**: React Hook Form for form state
- **Analytics**: Existing analytics infrastructure

### System Architecture Pattern

The system follows a client-server architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Landing    │  │     Quiz     │  │   Results    │      │
│  │     Page     │→ │  Interface   │→ │     Page     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
└─────────┼──────────────────┼──────────────────┼──────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────┐
│                      API Layer (Next.js)                     │
│  ┌──────────────────┐  ┌──────────────────┐                │
│  │  POST /submit    │  │  GET /results/:id│                │
│  └──────────────────┘  └──────────────────┘                │
│         │                       │                            │
└─────────┼───────────────────────┼────────────────────────────┘
          │                       │
          ▼                       ▼
┌─────────────────────────────────────────────────────────────┐
│                    Business Logic Layer                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Scoring    │  │  Validation  │  │    Email     │      │
│  │   Engine     │  │   (Zod)      │  │   Service    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                                     │              │
└─────────┼─────────────────────────────────────┼──────────────┘
          │                                     │
          ▼                                     ▼
┌─────────────────────────────────────────────────────────────┐
│                      Data Layer (Prisma)                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         CybersecurityAssessmentSubmission            │   │
│  └──────────────────────────────────────────────────────┘   │
│                           │                                  │
└───────────────────────────┼──────────────────────────────────┘
                            ▼
                    ┌──────────────┐
                    │  PostgreSQL  │
                    └──────────────┘
```

### Routing Structure


```
/ai-cybersecurity-assessment
├── page.tsx                    # Landing page
├── start/
│   └── page.tsx               # Quiz interface
├── results/
│   └── page.tsx               # Results display
└── /api/cybersecurity-assessment/
    ├── submit/
    │   └── route.ts           # POST endpoint for submission
    └── results/[id]/
        └── route.ts           # GET endpoint for results
```

## Components and Interfaces

### Frontend Components

#### 1. CybersecurityLandingPageView
**Purpose**: Marketing page that introduces the assessment
**Props**: 
- `headlineVariant?: string` - For A/B testing different headlines

**Responsibilities**:
- Display value proposition and benefits
- Show estimated completion time
- Provide CTA button to start assessment
- Include SEO metadata

#### 2. CybersecurityAssessmentForm
**Purpose**: Multi-step form for collecting responses
**State Management**: React Hook Form with Zod validation

**Key Features**:
- 17 total steps (1 contact info + 15 questions + 1 optional comments)
- Progress indicator with percentage
- Local storage persistence
- Back/Next navigation
- Validation on each step

**Form Fields**:

- Contact: firstName, lastName, email, company, role, industry
- Questions 1-15: Each with 4-point scale (1-4)
- Optional: openComments

#### 3. CybersecurityResultsPage
**Purpose**: Display assessment results and recommendations
**Data Source**: API call to `/api/cybersecurity-assessment/results/[id]`

**Display Elements**:
- Score gauge visualization
- Segment badge (RED/AMBER/GREEN)
- Segment-specific headline and message
- Key insights list
- Recommended actions list
- Primary and secondary CTAs
- Share functionality

### Backend API Endpoints

#### POST /api/cybersecurity-assessment/submit
**Purpose**: Process assessment submission

**Request Body**:
```typescript
{
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: Role;
  industry: Industry;
  q1Score: number; // 1-4
  q2Score: number; // 1-4
  // ... q3-q15
  q15Score: number; // 1-4
  openComments?: string;
}
```

**Response**:
```typescript
{
  id: string;
  score: number;
  scorePercentage: number;
  segment: Segment;
}
```

**Processing Steps**:
1. Validate request body with Zod schema
2. Check rate limiting (2 submissions per hour per IP)
3. Calculate total score (sum of q1-q15)
4. Determine segment based on score
5. Create database record
6. Trigger welcome email (async)
7. Return results

#### GET /api/cybersecurity-assessment/results/[id]
**Purpose**: Retrieve assessment results

**Response**:
```typescript
{
  id: string;
  totalScore: number;
  scorePercentage: number;
  segment: Segment;
  firstName: string;
  lastName: string;
  company: string;
  createdAt: string;
  segmentContent: SegmentContent;
}
```

## Data Models

### CybersecurityAssessmentSubmission (Prisma Model)


```prisma
model CybersecurityAssessmentSubmission {
  id                   String            @id @default(uuid())
  createdAt            DateTime          @default(now())
  updatedAt            DateTime          @updatedAt
  
  // Contact Information
  firstName            String
  lastName             String
  email                String
  company              String
  role                 CyberRole
  industry             CyberIndustry
  
  // Question Scores (1-4 scale)
  q1Score              Int
  q2Score              Int
  q3Score              Int
  q4Score              Int
  q5Score              Int
  q6Score              Int
  q7Score              Int
  q8Score              Int
  q9Score              Int
  q10Score             Int
  q11Score             Int
  q12Score             Int
  q13Score             Int
  q14Score             Int
  q15Score             Int
  
  // Optional Comments
  openComments         String?
  
  // Calculated Results
  totalScore           Int
  scorePercentage      Float
  segment              CyberSegment
  
  // Email Sequence Tracking
  emailSequenceStarted Boolean           @default(false)
  emailSequenceStep    Int               @default(0)
  nextEmailDate        DateTime?
  lastEmailSentAt      DateTime?
  
  // Engagement Tracking
  callBooked           Boolean           @default(false)
  callBookedAt         DateTime?
  
  @@index([email])
  @@index([segment])
  @@index([createdAt])
  @@index([industry])
}

enum CyberSegment {
  RED
  AMBER
  GREEN
}

enum CyberRole {
  CXO
  CTO_CIO
  CISO
  DIRECTOR
  SECURITY_DIRECTOR
  HEAD_OF_AI_DIGITAL
  ENTERPRISE_ARCHITECT
  OTHER
}

enum CyberIndustry {
  TELECOM
  BFSI
  MANUFACTURING
  EDUCATION
  GOVERNMENT
  HEALTHCARE
  TECHNOLOGY
  OTHER
}
```

### TypeScript Interfaces


```typescript
// src/types/cybersecurity-assessment.ts

export type CyberSegment = "RED" | "AMBER" | "GREEN";

export type CyberRole =
  | "CXO"
  | "CTO_CIO"
  | "CISO"
  | "DIRECTOR"
  | "SECURITY_DIRECTOR"
  | "HEAD_OF_AI_DIGITAL"
  | "ENTERPRISE_ARCHITECT"
  | "OTHER";

export type CyberIndustry =
  | "TELECOM"
  | "BFSI"
  | "MANUFACTURING"
  | "EDUCATION"
  | "GOVERNMENT"
  | "HEALTHCARE"
  | "TECHNOLOGY"
  | "OTHER";

export interface CybersecurityAssessmentFormData {
  // Contact Information
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: CyberRole;
  industry: CyberIndustry;

  // Q1-Q15 Scores (1-4 scale)
  q1Score: number;
  q2Score: number;
  q3Score: number;
  q4Score: number;
  q5Score: number;
  q6Score: number;
  q7Score: number;
  q8Score: number;
  q9Score: number;
  q10Score: number;
  q11Score: number;
  q12Score: number;
  q13Score: number;
  q14Score: number;
  q15Score: number;

  // Optional Comments
  openComments?: string;
}

export interface CybersecurityAssessmentResults {
  id: string;
  totalScore: number;
  scorePercentage: number;
  segment: CyberSegment;
}

export interface CyberSegmentContent {
  headline: string;
  message: string;
  insights: string[];
  recommendations: string[];
  primaryCTA: {
    text: string;
    href: string;
  };
  secondaryCTA: {
    text: string;
    href: string;
  };
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Before defining the correctness properties, let me analyze the acceptance criteria for testability:


### Property Reflection

After reviewing all testable criteria, I've identified the following consolidations to eliminate redundancy:

- Properties 5.2, 5.3, 5.4 can be combined into a single comprehensive segment classification property
- Properties 6.4, 6.5, 6.6 can be combined into a single segment content validation property
- Properties 7.1, 7.2, 7.3 can be combined into a single welcome email property
- Properties 8.1, 8.2, 8.3, 8.5 can be combined into a single email sequence property
- Properties 9.1, 9.2, 9.3, 9.4 can be combined into a single database persistence property
- Properties 13.1, 13.2, 13.3, 13.4 can be combined into a single analytics tracking property

### Correctness Properties

Property 1: Form validation prevents invalid submissions
*For any* incomplete or invalid form data (missing required fields, invalid email format), the system should display appropriate validation errors and prevent form submission
**Validates: Requirements 2.2, 2.3, 3.4**

Property 2: Navigation preserves user responses
*For any* sequence of forward and backward navigation through the quiz, previously selected responses should be preserved in form state and local storage
**Validates: Requirements 4.2, 4.5**

Property 3: Progress calculation accuracy
*For any* step in the assessment, the progress percentage should equal (currentStep / totalSteps) * 100
**Validates: Requirements 3.5**

Property 4: Score calculation correctness
*For any* set of 15 question responses (each 1-4), the total score should equal the sum of all individual question scores
**Validates: Requirements 5.1**

Property 5: Segment classification correctness
*For any* total score between 15-60, the system should assign RED for scores 15-29, AMBER for scores 30-44, and GREEN for scores 45-60
**Validates: Requirements 5.2, 5.3, 5.4**

Property 6: Segment content completeness
*For any* segment classification (RED, AMBER, GREEN), the results page should display 3-5 insights, 5-7 recommendations, and both primary and secondary CTAs with segment-specific content
**Validates: Requirements 6.4, 6.5, 6.6**

Property 7: Welcome email delivery
*For any* completed assessment submission, the system should send an immediate email containing the score, segment, results link, contact information, and CTAs
**Validates: Requirements 7.1, 7.2, 7.3**

Property 8: Email sequence scheduling
*For any* assessment submission, the system should schedule 5 emails at days 0, 2, 5, 10, and 14, with each email containing distinct segment-specific content, and track sequence progress in the database
**Validates: Requirements 8.1, 8.2, 8.3, 8.5**

Property 9: Email sequence termination on engagement
*For any* submission where callBooked is set to true, no further automated emails should be sent
**Validates: Requirements 8.4**

Property 10: Database persistence completeness
*For any* assessment submission, the system should create a database record with a unique ID, all form data, calculated scores, segment classification, timestamps, and email sequence state
**Validates: Requirements 9.1, 9.2, 9.3, 9.4**

Property 11: Admin filtering functionality
*For any* combination of filter criteria (segment, industry, date range, email sequence status), the admin dashboard should return only submissions matching all applied filters
**Validates: Requirements 10.4**

Property 12: Export data integrity
*For any* set of submissions exported to CSV/Excel, the exported file should contain all submission records with all fields accurately represented
**Validates: Requirements 10.5**

Property 13: Responsive rendering
*For any* viewport width between 320px and 2560px, all pages should render without horizontal scrolling and maintain usable layouts
**Validates: Requirements 12.1**

Property 14: Keyboard accessibility
*For any* interactive element (buttons, inputs, links), the element should be reachable and operable using only keyboard navigation
**Validates: Requirements 12.4**

Property 15: ARIA labeling completeness
*For any* interactive element or form field, the element should have appropriate ARIA labels or semantic HTML for screen reader compatibility
**Validates: Requirements 12.5**

Property 16: Analytics event tracking
*For any* user action (page load, step completion, submission, CTA click), the system should track the corresponding analytics event with appropriate metadata
**Validates: Requirements 13.1, 13.2, 13.3, 13.4**

Property 17: GDPR data deletion
*For any* user data deletion request, the system should remove all associated personal data from the database
**Validates: Requirements 14.5**

Property 18: CTA navigation with context
*For any* CTA button click on the results page, the system should navigate to the target page with query parameters containing the submission ID and segment
**Validates: Requirements 15.3**

Property 19: PDF generation completeness
*For any* assessment result, the generated PDF should contain the score, segment, insights, and recommendations in a formatted layout
**Validates: Requirements 15.5**

## Error Handling


### Client-Side Error Handling

**Form Validation Errors**:
- Display inline error messages below invalid fields
- Prevent form submission until all validation passes
- Maintain error state across navigation

**Network Errors**:
- Display user-friendly error messages for failed API calls
- Provide retry mechanisms for transient failures
- Maintain form state to prevent data loss

**Local Storage Errors**:
- Gracefully handle quota exceeded errors
- Continue functionality even if local storage is unavailable
- Log errors for debugging

### Server-Side Error Handling

**Validation Errors** (400 Bad Request):
- Return detailed Zod validation errors
- Include field-level error messages
- Maintain consistent error response format

**Rate Limiting** (429 Too Many Requests):
- Track submissions per IP address
- Return clear rate limit messages
- Implement exponential backoff suggestions

**Database Errors** (500 Internal Server Error):
- Log detailed error information
- Return generic user-facing messages
- Implement retry logic for transient failures

**Email Delivery Errors**:
- Log email failures without blocking submission
- Queue failed emails for retry
- Alert administrators of persistent failures

### Error Response Format

```typescript
{
  error: string;           // User-facing error message
  details?: any;           // Additional error details (dev mode only)
  code?: string;           // Error code for client handling
}
```

## Testing Strategy

### Unit Testing

**Scoring Logic**:
- Test `calculateScore()` with various score combinations
- Test `calculatePercentage()` with edge cases (min/max scores)
- Test `determineSegment()` with boundary values (29/30, 44/45)
- Test `getSegmentContent()` for all three segments

**Validation Logic**:
- Test Zod schema with valid and invalid inputs
- Test email format validation
- Test required field validation
- Test score range validation (1-4)

**Email Template Generation**:
- Test welcome email content for each segment
- Test follow-up email content for each step
- Test email personalization with user data
- Test URL generation in emails

**Admin Filtering**:
- Test filter logic with various combinations
- Test date range filtering
- Test segment filtering
- Test industry filtering

### Property-Based Testing

The system will use **fast-check** (JavaScript/TypeScript property-based testing library) to verify universal properties across randomly generated inputs.

**Configuration**:
- Minimum 100 iterations per property test
- Seed-based reproducibility for failed tests
- Shrinking to find minimal failing examples

**Test Tagging Convention**:
Each property-based test must include a comment with this exact format:
```typescript
// **Feature: ai-cybersecurity-readiness-assessment, Property {number}: {property_text}**
```

**Property Test Implementations**:

1. **Property 1: Form validation** - Generate random incomplete/invalid form data and verify validation errors
2. **Property 2: Navigation preservation** - Generate random navigation sequences and verify state preservation
3. **Property 3: Progress calculation** - Generate random step numbers and verify percentage calculation
4. **Property 4: Score calculation** - Generate random score arrays (15 values, 1-4 each) and verify sum
5. **Property 5: Segment classification** - Generate random scores 15-60 and verify correct segment assignment
6. **Property 6: Segment content** - For each segment, verify content structure and completeness
7. **Property 7: Welcome email** - Generate random submissions and verify email content
8. **Property 8: Email sequence** - Generate random submissions and verify schedule calculation
9. **Property 9: Email termination** - Generate submissions with callBooked=true and verify no emails sent
10. **Property 10: Database persistence** - Generate random submissions and verify all fields stored
11. **Property 11: Admin filtering** - Generate random filter combinations and verify results
12. **Property 12: Export integrity** - Generate random submission sets and verify export accuracy
13. **Property 13: Responsive rendering** - Generate random viewport widths and verify layout
14. **Property 14: Keyboard accessibility** - Verify all interactive elements are keyboard accessible
15. **Property 15: ARIA labeling** - Verify all interactive elements have ARIA labels
16. **Property 16: Analytics tracking** - Generate random user actions and verify events tracked
17. **Property 17: Data deletion** - Generate random deletion requests and verify data removed
18. **Property 18: CTA navigation** - Generate random CTA clicks and verify navigation with context
19. **Property 19: PDF generation** - Generate random results and verify PDF completeness

### Integration Testing

**End-to-End Flow**:
- Complete assessment submission from landing page to results
- Verify database record creation
- Verify email sending
- Verify results page display

**Admin Dashboard**:
- Test submission list display
- Test filtering and sorting
- Test detail view
- Test export functionality

**Email Sequence**:
- Test email scheduling
- Test email content generation
- Test sequence termination on engagement

### Accessibility Testing

**Automated Tools**:
- axe-core for WCAG compliance
- Lighthouse accessibility audits
- Color contrast verification

**Manual Testing**:
- Keyboard-only navigation
- Screen reader compatibility (NVDA, JAWS)
- Focus management
- ARIA label verification

## Security Considerations

### Input Validation
- All user inputs validated with Zod schemas
- Email format validation
- Score range validation (1-4)
- SQL injection prevention via Prisma parameterized queries

### Rate Limiting
- 2 submissions per hour per IP address
- In-memory rate limiting (upgrade to Redis for production)
- Clear error messages for rate-limited requests

### Data Protection
- HTTPS for all data transmission
- Database encryption at rest (PostgreSQL configuration)
- No storage of sensitive credentials
- Secure session management for admin access

### GDPR Compliance
- Data deletion endpoint for user requests
- Privacy policy links on data collection pages
- Consent tracking (implicit via submission)
- Data retention policies

## Performance Considerations

### Frontend Optimization
- Code splitting for route-based chunks
- Lazy loading of heavy components
- Image optimization with Next.js Image component
- Minimal JavaScript bundle size

### Backend Optimization
- Database indexing on frequently queried fields (email, segment, createdAt, industry)
- Connection pooling via Prisma
- Async email sending to avoid blocking responses
- Caching of segment content

### Database Queries
- Indexed queries for admin filtering
- Pagination for large result sets
- Efficient aggregation queries for analytics

### Email Delivery
- Async processing to avoid blocking
- Queue-based retry for failed deliveries
- Batch processing for scheduled emails

## Deployment Considerations

### Environment Variables
```
DATABASE_URL=postgresql://...
NEXT_PUBLIC_BASE_URL=https://...
EMAIL_SERVICE_API_KEY=...
RATE_LIMIT_WINDOW=3600000
RATE_LIMIT_MAX=2
```

### Database Migrations
- Prisma migration for new CybersecurityAssessmentSubmission model
- Enum additions for CyberRole, CyberIndustry, CyberSegment
- Index creation for performance

### Monitoring
- Error logging for failed submissions
- Email delivery monitoring
- Rate limit tracking
- Performance metrics (response times, database query times)

### Backup and Recovery
- Regular database backups
- Point-in-time recovery capability
- Email queue persistence for retry

## Future Enhancements

### Phase 2 Features
- PDF report generation with branding
- Comparison with industry benchmarks
- Detailed question-level analysis
- Integration with CRM systems

### Phase 3 Features
- Multi-language support
- Custom branding for white-label partners
- Advanced analytics dashboard
- A/B testing framework for email content

### Technical Debt
- Migrate rate limiting to Redis for distributed systems
- Implement proper email queue (e.g., Bull, BullMQ)
- Add comprehensive logging infrastructure
- Implement feature flags for gradual rollouts
