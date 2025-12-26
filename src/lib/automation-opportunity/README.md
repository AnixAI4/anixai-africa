# AI Automation Opportunity Finder

This directory contains the core services and utilities for the AI Automation Opportunity Finder feature.

## Directory Structure

```
src/lib/automation-opportunity/
├── README.md                    # This file
├── ai-analysis.ts              # AI Analysis Service (Gemini integration)
├── roi-calculation.ts          # ROI Calculation Service
├── roadmap-generator.ts        # Implementation Roadmap Generator
├── pdf-generator.ts            # PDF Report Generation Service
├── test-utils.ts               # Property-based testing utilities
└── __tests__/                  # Test files
    └── test-utils.test.ts      # Tests for testing utilities
```

## Services Overview

### AIAnalysisService
- Integrates with Gemini AI for process analysis
- Identifies automation opportunities
- Generates technology recommendations
- Provides automation scoring and prioritization

### ROICalculationService
- Calculates financial impact across multiple scenarios
- Generates Conservative, Expected, and Aggressive projections
- Computes payback periods and net ROI
- Tracks assumptions and quality metrics

### RoadmapGeneratorService
- Creates phased implementation roadmaps
- Assesses technical, operational, and change management risks
- Provides vendor and technology recommendations
- Defines success metrics and KPIs

### AutomationPDFGeneratorService
- Generates comprehensive PDF reports
- Integrates with existing @react-pdf/renderer infrastructure
- Creates executive summaries and detailed analysis reports

## Testing Framework

The project uses Jest with fast-check for property-based testing:

- **Unit Tests**: Verify specific examples and edge cases
- **Property Tests**: Validate universal properties across generated inputs
- **Integration Tests**: Test component interactions and workflows

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Property-Based Testing

The `test-utils.ts` file provides arbitraries for generating test data:

- `automationOpportunityFormArbitrary`: Complete form data generation
- `processVolumesArbitrary`: Process volume data generation
- `peopleInvolvedArbitrary`: People involvement data generation
- `budgetRangeArbitrary`: Budget range data generation

Each property test runs 100 iterations by default to ensure statistical confidence.

## Type Definitions

All TypeScript interfaces are defined in `src/types/automation-opportunity.ts`:

- `AutomationOpportunityForm`: Main form interface
- `AutomationAnalysisResult`: Complete analysis result structure
- `ROIAnalysis`: Financial analysis interfaces
- `ImplementationRoadmap`: Roadmap and planning interfaces

## Integration Points

The automation opportunity finder integrates with:

- **Gemini AI**: For intelligent process analysis
- **Prisma Database**: For data persistence
- **PDF Generation**: For report creation
- **Email Services**: For result delivery
- **Admin Interface**: For management and export

## Development Guidelines

1. **Testing**: Write both unit tests and property-based tests for new functionality
2. **Type Safety**: Use TypeScript interfaces for all data structures
3. **Error Handling**: Implement graceful error handling with meaningful messages
4. **Performance**: Consider caching and optimization for AI processing
5. **Security**: Validate all inputs and sanitize data before processing

## Next Steps

This directory structure and testing framework is ready for implementation of the core services. Each service should be implemented following the patterns established in the existing codebase.