# Lead Management Form Validation

## Overview
Comprehensive form validation with real-time error feedback and toast notifications for the Lead Management feature.

## Validation Library
- **Zod**: Schema-based validation
- **Sonner**: Toast notifications for user feedback

## Validation Rules

### Required Fields
- **First Name**: 2-50 characters
- **Last Name**: 2-50 characters
- **Email**: Valid email format (example@company.com)
- **Company**: 2-100 characters
- **Lead Source**: Must be one of the predefined sources
- **Lead Status**: Must be one of the predefined statuses
- **Priority**: Must be one of the predefined priorities

### Optional Fields with Validation
- **Phone**: Valid phone number format (supports international formats)
  - Examples: +1 (555) 123-4567, 555-123-4567, +44 20 1234 5678
- **Job Title**: Max 100 characters
- **Industry**: Max 100 characters
- **Estimated Value**: Positive number, max 999,999,999
- **Notes**: Max 2000 characters (with character counter)
- **Assigned To**: Max 100 characters
- **Next Follow Up**: Valid datetime

## User Experience Features

### Real-time Validation
- Errors clear as user types
- Red border highlights invalid fields
- Error messages appear below each field

### Toast Notifications
- **Success Messages**:
  - "Lead created successfully!"
  - "Lead updated successfully!"
  - "Lead deleted successfully!"
  - "Leads exported successfully!"

- **Error Messages**:
  - Specific validation errors (e.g., "Please enter a valid email address")
  - Generic errors (e.g., "Failed to save lead. Please try again.")

- **Loading States**:
  - "Creating lead..."
  - "Updating lead..."
  - "Deleting lead..."
  - "Exporting leads..."

### Form Features
1. **Placeholders**: Helpful examples for each field
2. **Character Counter**: Shows remaining characters for notes field
3. **Input Types**: Appropriate HTML5 input types (email, number, datetime-local)
4. **Min/Max Values**: Number inputs have proper constraints
5. **Auto-clear Errors**: Errors disappear when user starts typing

## Validation Schema

```typescript
const leadFormSchema = z.object({
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(2).max(50),
  email: z.string().email(),
  phone: z.string().optional().refine(phoneRegex),
  company: z.string().min(2).max(100),
  jobTitle: z.string().max(100).optional(),
  industry: z.string().max(100).optional(),
  leadSource: z.enum([...]),
  leadStatus: z.enum([...]),
  priority: z.enum([...]),
  estimatedValue: z.number().min(0).max(999999999).optional(),
  notes: z.string().max(2000).optional(),
  assignedTo: z.string().max(100).optional(),
  nextFollowUpAt: z.string().optional().refine(validDate),
});
```

## Error Handling

### Client-side Validation
- Validates before API call
- Shows first error in toast
- Highlights all invalid fields
- Prevents form submission if invalid

### Server-side Validation
- API returns detailed error messages
- Toast displays server errors
- User can retry after fixing issues

## Phone Number Validation
Supports various international formats:
- US: +1 (555) 123-4567
- UK: +44 20 1234 5678
- Simple: 555-123-4567
- International: +33 1 23 45 67 89

## Email Validation
- Standard RFC 5322 format
- Checks for @ symbol
- Validates domain structure
- Example: user@company.com

## Date Validation
- Uses HTML5 datetime-local input
- Validates date format
- Ensures valid date/time
- Stores as ISO 8601 string

## Accessibility
- Error messages linked to inputs
- ARIA labels for screen readers
- Keyboard navigation support
- Focus management on errors

## Best Practices
1. Validate on blur and submit
2. Clear errors on input change
3. Show specific error messages
4. Use appropriate input types
5. Provide helpful placeholders
6. Display character limits
7. Toast for async operations
8. Confirm destructive actions
