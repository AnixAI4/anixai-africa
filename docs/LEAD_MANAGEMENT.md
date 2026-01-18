# Lead Management Feature

## Overview
Complete CRUD (Create, Read, Update, Delete) operations for managing leads in the Admin Panel.

## Features

### 1. Lead Creation
- Add new leads with comprehensive information
- Required fields: First Name, Last Name, Email, Company, Lead Source
- Optional fields: Phone, Job Title, Industry, Notes, Assigned To, Next Follow Up Date

### 2. Lead Viewing
- List all leads with pagination (50 per page)
- View detailed lead information in modal
- Quick actions: Email, Call, Edit

### 3. Lead Editing
- Update any lead information
- Auto-track last contacted date when status changes to "CONTACTED"
- Auto-track conversion date when status changes to "WON"

### 4. Lead Deletion
- Delete leads with confirmation prompt
- Permanent deletion from database

### 5. Advanced Filtering
- Search by: Name, Email, Company, Phone
- Filter by: Status, Source, Priority
- Clear filters option

### 6. Export Functionality
- Export filtered leads to CSV
- Includes all lead fields
- Filename includes export date

## Database Schema

```prisma
model Lead {
  id              String       @id @default(cuid())
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt
  firstName       String
  lastName        String
  email           String
  phone           String?
  company         String
  jobTitle        String?
  industry        String?
  leadSource      LeadSource
  leadStatus      LeadStatus   @default(NEW)
  priority        LeadPriority @default(MEDIUM)
  estimatedValue  Float?
  notes           String?
  assignedTo      String?
  lastContactedAt DateTime?
  nextFollowUpAt  DateTime?
  convertedAt     DateTime?
}
```

## Enums

### LeadSource
- WEBSITE
- REFERRAL
- SOCIAL_MEDIA
- EMAIL_CAMPAIGN
- COLD_OUTREACH
- EVENT
- PARTNER
- OTHER

### LeadStatus
- NEW
- CONTACTED
- QUALIFIED
- PROPOSAL_SENT
- NEGOTIATION
- WON
- LOST
- NURTURING

### LeadPriority
- LOW
- MEDIUM
- HIGH
- URGENT

## API Endpoints

### GET /api/admin/leads
Fetch leads with filtering and pagination
- Query params: search, status, source, priority, page, limit
- Returns: { leads: Lead[], pagination: { page, limit, total, totalPages } }

### POST /api/admin/leads
Create a new lead
- Body: Lead data (firstName, lastName, email, company, leadSource required)
- Returns: Created lead object

### GET /api/admin/leads/[id]
Get a single lead by ID
- Returns: Lead object

### PATCH /api/admin/leads/[id]
Update a lead
- Body: Partial lead data
- Returns: Updated lead object

### DELETE /api/admin/leads/[id]
Delete a lead
- Returns: Success message

### GET /api/admin/leads/export
Export leads to CSV
- Query params: search, status, source, priority (same as GET /api/admin/leads)
- Returns: CSV file

## UI Components

### Main Page (`/admin/leads`)
- Lead list table with sorting
- Filter panel
- Create/Edit modal
- View details modal
- Pagination controls

### Color Coding
- **Priority Colors:**
  - URGENT: Red
  - HIGH: Orange
  - MEDIUM: Yellow
  - LOW: Green

- **Status Colors:**
  - NEW: Blue
  - CONTACTED: Purple
  - QUALIFIED: Indigo
  - PROPOSAL_SENT: Cyan
  - NEGOTIATION: Amber
  - WON: Green
  - LOST: Red
  - NURTURING: Yellow

## Usage

1. Navigate to `/admin/leads` in the admin panel
2. Use filters to find specific leads
3. Click "Add Lead" to create new leads
4. Click eye icon to view details
5. Click edit icon to modify leads
6. Click trash icon to delete leads
7. Click "Export" to download CSV

## Authentication
All endpoints require admin authentication via Bearer token stored in localStorage.

## Future Enhancements
- Email integration for direct communication
- Activity timeline for each lead
- Lead scoring system
- Bulk operations (import, delete, update)
- Lead assignment notifications
- Follow-up reminders
- Conversion funnel analytics
