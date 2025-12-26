import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AutomationOpportunityForm } from '../AutomationOpportunityForm';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock window.scrollTo
Object.defineProperty(window, 'scrollTo', {
  value: jest.fn(),
});

describe('AutomationOpportunityForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  it('renders contact information form on first step', () => {
    render(<AutomationOpportunityForm />);
    
    expect(screen.getByText('Contact Information')).toBeInTheDocument();
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/work email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/company name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/role/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/industry/i)).toBeInTheDocument();
  });

  it('shows progress indicator with correct step and percentage', () => {
    render(<AutomationOpportunityForm />);
    
    expect(screen.getByText('Step 1 of 12')).toBeInTheDocument();
    expect(screen.getByText('8%')).toBeInTheDocument();
  });

  it('validates required fields on contact information step', async () => {
    render(<AutomationOpportunityForm />);
    
    const nextButton = screen.getByRole('button', { name: /next/i });
    fireEvent.click(nextButton);
    
    await waitFor(() => {
      expect(screen.getByText('First name is required')).toBeInTheDocument();
    });
  });

  it('advances to next step when contact information is valid', async () => {
    render(<AutomationOpportunityForm />);
    
    // Fill in contact information
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: 'John' } });
    fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'john.doe@example.com' } });
    fireEvent.change(screen.getByLabelText(/company name/i), { target: { value: 'Test Company' } });
    fireEvent.change(screen.getByLabelText(/role/i), { target: { value: 'CXO' } });
    fireEvent.change(screen.getByLabelText(/industry/i), { target: { value: 'TECHNOLOGY' } });
    
    const nextButton = screen.getByRole('button', { name: /next/i });
    fireEvent.click(nextButton);
    
    await waitFor(() => {
      expect(screen.getByText('Process Information')).toBeInTheDocument();
    });
  });

  it('saves form progress to localStorage', async () => {
    render(<AutomationOpportunityForm />);
    
    fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: 'John' } });
    
    await waitFor(() => {
      expect(localStorageMock.setItem).toHaveBeenCalled();
    }, { timeout: 1000 });
  });

  it('restores form progress from localStorage', () => {
    const savedData = JSON.stringify({
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      company: 'Saved Company'
    });
    
    localStorageMock.getItem.mockReturnValue(savedData);
    
    render(<AutomationOpportunityForm />);
    
    expect(screen.getByDisplayValue('Jane')).toBeInTheDocument();
  });

  it('prevents Enter key from submitting form prematurely', () => {
    render(<AutomationOpportunityForm />);
    
    const firstNameInput = screen.getByLabelText(/first name/i);
    fireEvent.change(firstNameInput, { target: { value: 'John' } });
    
    // Press Enter
    fireEvent.keyDown(firstNameInput, { key: 'Enter', code: 'Enter' });
    
    // Should still be on step 1 since form is incomplete
    expect(screen.getByText('Step 1 of 12')).toBeInTheDocument();
  });
});