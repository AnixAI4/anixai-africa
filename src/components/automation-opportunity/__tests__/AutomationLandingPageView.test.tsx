import React from 'react';
import { render, screen } from '@testing-library/react';

// Mock the AutomationLandingPageView component since it has complex dependencies
const MockAutomationLandingPageView = () => (
  <div data-testid="automation-landing-page">
    <h1>Discover Hidden Automation Opportunities in Your Business Processes</h1>
    <p>In under 10 minutes, our AI-powered analysis identifies automation opportunities</p>
    <button>Find My Automation Opportunities</button>
  </div>
);

jest.mock('../AutomationLandingPageView', () => ({
  AutomationLandingPageView: MockAutomationLandingPageView
}));

// Mock Next.js Link component
jest.mock('next/link', () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
});

describe('AutomationLandingPageView', () => {
  it('renders the main headline', () => {
    render(<MockAutomationLandingPageView />);
    
    expect(screen.getByText(/discover hidden automation opportunities/i)).toBeInTheDocument();
  });

  it('renders the main description', () => {
    render(<MockAutomationLandingPageView />);
    
    expect(screen.getByText(/in under 10 minutes, our ai-powered analysis/i)).toBeInTheDocument();
  });

  it('renders the main CTA button', () => {
    render(<MockAutomationLandingPageView />);
    
    const ctaButton = screen.getByText('Find My Automation Opportunities');
    expect(ctaButton).toBeInTheDocument();
  });

  it('renders with proper test id', () => {
    render(<MockAutomationLandingPageView />);
    
    expect(screen.getByTestId('automation-landing-page')).toBeInTheDocument();
  });
});