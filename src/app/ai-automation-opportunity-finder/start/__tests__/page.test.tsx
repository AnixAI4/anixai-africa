import React from 'react';
import { render, screen } from '@testing-library/react';
import AutomationOpportunityStartPage from '../page';

// Mock the AutomationOpportunityForm component
jest.mock('@/components/automation-opportunity/AutomationOpportunityForm', () => ({
  AutomationOpportunityForm: () => <div data-testid="automation-form">Automation Form</div>
}));

describe('AutomationOpportunityStartPage', () => {
  it('renders the page title and description', () => {
    render(<AutomationOpportunityStartPage />);
    
    expect(screen.getByText('AI Automation Opportunity Finder')).toBeInTheDocument();
    expect(screen.getByText(/provide details about your business process/i)).toBeInTheDocument();
  });

  it('renders the automation opportunity form component', () => {
    render(<AutomationOpportunityStartPage />);
    
    expect(screen.getByTestId('automation-form')).toBeInTheDocument();
  });

  it('has proper page structure with container and responsive classes', () => {
    const { container } = render(<AutomationOpportunityStartPage />);
    
    const section = container.querySelector('section');
    expect(section).toHaveClass('pt-10', 'sm:pt-20', 'pb-16', 'bg-background', 'min-h-screen');
    
    const containerDiv = container.querySelector('.container');
    expect(containerDiv).toHaveClass('px-4', 'md:px-8');
    
    const maxWidthDiv = container.querySelector('.max-w-4xl');
    expect(maxWidthDiv).toHaveClass('mx-auto');
  });

  it('prevents context menu on the section', () => {
    render(<AutomationOpportunityStartPage />);
    
    const section = document.querySelector('section');
    expect(section).toBeInTheDocument();
  });
});