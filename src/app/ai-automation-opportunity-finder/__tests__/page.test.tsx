import React from 'react';
import { render, screen } from '@testing-library/react';
import AutomationOpportunityFinderPage from '../page';

// Mock the AutomationLandingPageView component
jest.mock('@/components/automation-opportunity/AutomationLandingPageView', () => ({
  AutomationLandingPageView: () => <div data-testid="automation-landing-page">Automation Landing Page</div>
}));

describe('AutomationOpportunityFinderPage', () => {
  it('renders the automation landing page component', () => {
    render(<AutomationOpportunityFinderPage />);
    
    expect(screen.getByTestId('automation-landing-page')).toBeInTheDocument();
  });

  it('renders without crashing', () => {
    const { container } = render(<AutomationOpportunityFinderPage />);
    expect(container).toBeInTheDocument();
  });
});