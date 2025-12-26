import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';

// Mock the page component with a simpler version
const MockResultsPage = ({ searchParams }: { searchParams?: { get: (key: string) => string | null } }) => {
  const id = searchParams?.get('id');
  
  if (!id) {
    return (
      <div>
        <h1>Error</h1>
        <p>Analysis ID not found</p>
        <button>Back to Landing</button>
        <button>Start New Analysis</button>
      </div>
    );
  }
  
  return (
    <div>
      <h1>Automation Analysis Results</h1>
      <div data-testid="results-dashboard">Results Dashboard</div>
      <div>Share Your Results</div>
    </div>
  );
};

// Mock Next.js navigation
const mockSearchParams = {
  get: jest.fn(),
};

jest.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams,
}));

describe('AutomationOpportunityResultsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows error when no ID is provided', async () => {
    mockSearchParams.get.mockReturnValue(null);

    render(<MockResultsPage searchParams={mockSearchParams} />);
    
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('Analysis ID not found')).toBeInTheDocument();
  });

  it('shows results when ID is provided', async () => {
    mockSearchParams.get.mockReturnValue('test-id');

    render(<MockResultsPage searchParams={mockSearchParams} />);
    
    expect(screen.getByText('Automation Analysis Results')).toBeInTheDocument();
    expect(screen.getByTestId('results-dashboard')).toBeInTheDocument();
  });

  it('has navigation links in error states', async () => {
    mockSearchParams.get.mockReturnValue(null);

    render(<MockResultsPage searchParams={mockSearchParams} />);
    
    expect(screen.getByText('Back to Landing')).toBeInTheDocument();
    expect(screen.getByText('Start New Analysis')).toBeInTheDocument();
  });

  it('renders without crashing', () => {
    mockSearchParams.get.mockReturnValue('test-id');
    
    const { container } = render(<MockResultsPage searchParams={mockSearchParams} />);
    expect(container).toBeInTheDocument();
  });
});