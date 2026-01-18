# Admin Dashboard

## Overview
Comprehensive dashboard providing real-time statistics and insights across all admin features.

## Features

### 1. Overview Statistics (6 Cards)
- **Total Leads**: Count of all leads with monthly growth
- **Contacts**: Total contact submissions with monthly growth
- **AI Assessments**: AI Readiness Assessment submissions with monthly growth
- **Cyber Assessments**: Cybersecurity Assessment submissions with monthly growth
- **Automation Analyses**: Automation Opportunity analyses with monthly growth
- **Total Entries**: Combined count of all records

### 2. Performance Metrics

#### Lead Performance Card
- New Leads count
- Qualified Leads count
- Won Deals count
- **Conversion Rate**: Percentage of leads converted to won deals

#### Contact Performance Card
- Replied contacts count
- Pending contacts count
- Total contacts count
- **Response Rate**: Percentage of contacts that have been replied to

### 3. Recent Activity

#### Recent Leads (Last 5)
- Name
- Company
- Creation date
- Hover effect for better UX

#### Recent Contacts (Last 5)
- Name
- Company
- Creation date
- Hover effect for better UX

### 4. Industry Breakdown

#### AI Assessments by Industry
- Top 5 industries
- Visual progress bars
- Percentage distribution
- Gradient styling (cyan to blue)

#### Cyber Assessments by Industry
- Top 5 industries
- Visual progress bars
- Percentage distribution
- Gradient styling (red to orange)

## API Endpoint

### GET /api/admin/dashboard/stats

Returns comprehensive dashboard statistics:

```typescript
{
  overview: {
    totalLeads: number;
    totalContacts: number;
    totalAIAssessments: number;
    totalCyberAssessments: number;
    totalAutomationAnalyses: number;
    totalEntries: number;
  };
  recentActivity: {
    leads: number;          // Last 30 days
    contacts: number;       // Last 30 days
    aiAssessments: number;  // Last 30 days
    cyberAssessments: number; // Last 30 days
    automationAnalyses: number; // Last 30 days
  };
  leadStats: {
    new: number;
    qualified: number;
    won: number;
    conversionRate: string; // Percentage
  };
  contactStats: {
    replied: number;
    pending: number;
    responseRate: string; // Percentage
  };
  recentEntries: {
    leads: Array<{...}>;    // Last 5
    contacts: Array<{...}>; // Last 5
  };
  industryBreakdown: {
    aiAssessments: Array<{...}>; // Top 5
    cyberAssessments: Array<{...}>; // Top 5
  };
}
```

## UI Components

### Color Scheme
- **Leads**: Blue (#3B82F6)
- **Contacts**: Purple (#A855F7)
- **AI Assessments**: Cyan (#06B6D4)
- **Cyber Assessments**: Red (#EF4444)
- **Automation**: Amber (#F59E0B)
- **Total**: Green (#10B981)

### Icons
- Dashboard: LayoutDashboard
- Leads: Users
- Contacts: Mail
- AI Assessments: FileText
- Cyber Assessments: Shield
- Automation: Cog
- Performance: TrendingUp
- Activity: Clock
- Stats: BarChart3

### Card Styles
- Dark theme with semi-transparent backgrounds
- Hover effects for better interactivity
- Consistent padding and spacing
- Responsive grid layouts

## Responsive Design

### Desktop (xl: 1280px+)
- 6 columns for overview cards
- 2 columns for performance metrics
- 2 columns for recent activity
- 2 columns for industry breakdown

### Tablet (lg: 1024px+)
- 3 columns for overview cards
- 2 columns for all sections

### Mobile (md: 768px+)
- 2 columns for overview cards
- 1 column for all sections

### Small Mobile (< 768px)
- 1 column for all sections
- Stacked layout

## Loading States
- Animated pulse icon
- Loading message
- Centered layout

## Error Handling
- Failed to load message
- Automatic redirect to login on 401
- Console error logging

## Navigation
- Default admin route redirects to dashboard
- Dashboard is first item in sidebar
- Active state highlighting

## Performance Optimizations
- Single API call for all statistics
- Efficient database queries with Promise.all
- Grouped queries for industry breakdown
- Indexed database fields for fast queries

## Calculations

### Conversion Rate
```
(Won Leads / Total Leads) × 100
```

### Response Rate
```
(Replied Contacts / Total Contacts) × 100
```

### Monthly Growth
```
Count of records created in last 30 days
```

### Industry Distribution
```
(Industry Count / Total Assessments) × 100
```

## Future Enhancements
- Date range filters
- Export dashboard as PDF
- Real-time updates with WebSocket
- Comparison with previous periods
- Charts and graphs (line, pie, bar)
- Customizable widgets
- Email digest of daily/weekly stats
- Goal tracking and alerts
- User activity logs
- Revenue tracking for leads
