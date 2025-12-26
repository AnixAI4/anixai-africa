import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProcessStepsInput } from '../ProcessStepsInput';

describe('ProcessStepsInput', () => {
  const defaultProps = {
    steps: ['Step 1', 'Step 2', 'Step 3'],
    onChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all provided steps', () => {
    render(<ProcessStepsInput {...defaultProps} />);
    
    expect(screen.getByDisplayValue('Step 1')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Step 2')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Step 3')).toBeInTheDocument();
  });

  it('shows step count and validation status', () => {
    render(<ProcessStepsInput {...defaultProps} />);
    
    expect(screen.getByText('3/15 steps')).toBeInTheDocument();
    expect(screen.getByText('Need 2 more steps')).toBeInTheDocument();
  });

  it('shows minimum steps met when 5 or more steps', () => {
    const props = {
      ...defaultProps,
      steps: ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5'],
    };
    
    render(<ProcessStepsInput {...props} />);
    
    expect(screen.getByText('5/15 steps')).toBeInTheDocument();
    expect(screen.getByText('✓ Minimum steps met')).toBeInTheDocument();
  });

  it('calls onChange when step content is modified', () => {
    const mockOnChange = jest.fn();
    
    render(<ProcessStepsInput {...defaultProps} onChange={mockOnChange} />);
    
    const firstStepInput = screen.getByDisplayValue('Step 1');
    fireEvent.change(firstStepInput, { target: { value: 'Modified Step 1' } });
    
    expect(mockOnChange).toHaveBeenCalledWith([
      'Modified Step 1',
      'Step 2',
      'Step 3'
    ]);
  });

  it('adds new step when Add Step button is clicked', () => {
    const mockOnChange = jest.fn();
    
    render(<ProcessStepsInput {...defaultProps} onChange={mockOnChange} />);
    
    const addButton = screen.getByRole('button', { name: /add step/i });
    fireEvent.click(addButton);
    
    expect(mockOnChange).toHaveBeenCalledWith([
      'Step 1',
      'Step 2', 
      'Step 3',
      ''
    ]);
  });

  it('disables Add Step button when maximum steps reached', () => {
    const props = {
      ...defaultProps,
      steps: new Array(15).fill('').map((_, i) => `Step ${i + 1}`),
    };
    
    render(<ProcessStepsInput {...props} />);
    
    const addButton = screen.getByRole('button', { name: /add step/i });
    expect(addButton).toBeDisabled();
    expect(screen.getByText('(Max reached)')).toBeInTheDocument();
  });

  it('does not show remove button when only one step exists', () => {
    const props = {
      ...defaultProps,
      steps: ['Only Step'],
    };
    
    render(<ProcessStepsInput {...props} />);
    
    // Look for X buttons (remove buttons)
    const removeButtons = screen.queryAllByRole('button');
    const xButtons = removeButtons.filter(button => 
      button.querySelector('svg') && button.getAttribute('class')?.includes('hover:text-red-600')
    );
    expect(xButtons).toHaveLength(0);
  });

  it('displays step numbers correctly', () => {
    render(<ProcessStepsInput {...defaultProps} />);
    
    const stepNumbers = screen.getAllByText(/^[1-3]$/);
    expect(stepNumbers[0]).toHaveTextContent('1');
    expect(stepNumbers[1]).toHaveTextContent('2');
    expect(stepNumbers[2]).toHaveTextContent('3');
  });

  it('displays error messages for individual steps', () => {
    const props = {
      ...defaultProps,
      errors: {
        0: { message: 'Step 1 error' },
        2: { message: 'Step 3 error' },
      },
    };
    
    render(<ProcessStepsInput {...props} />);
    
    expect(screen.getByText('Step 1 error')).toBeInTheDocument();
    expect(screen.getByText('Step 3 error')).toBeInTheDocument();
  });

  it('displays global error message', () => {
    const props = {
      ...defaultProps,
      globalError: 'Global validation error',
    };
    
    render(<ProcessStepsInput {...props} />);
    
    expect(screen.getByText('Global validation error')).toBeInTheDocument();
  });

  it('shows help text with tips', () => {
    render(<ProcessStepsInput {...defaultProps} />);
    
    expect(screen.getByText(/Tip:/)).toBeInTheDocument();
    expect(screen.getByText(/Be specific about each step/)).toBeInTheDocument();
  });

  it('filters out empty steps when counting', () => {
    const props = {
      ...defaultProps,
      steps: ['Step 1', '', 'Step 3', '', 'Step 5'],
    };
    
    render(<ProcessStepsInput {...props} />);
    
    // Should count only non-empty steps (3 out of 5)
    expect(screen.getByText('3/15 steps')).toBeInTheDocument();
    expect(screen.getByText('Need 2 more steps')).toBeInTheDocument();
  });

  it('handles empty steps array', () => {
    const props = {
      ...defaultProps,
      steps: [],
    };
    
    render(<ProcessStepsInput {...props} />);
    
    expect(screen.getByText('0/15 steps')).toBeInTheDocument();
    expect(screen.getByText('Need 5 more steps')).toBeInTheDocument();
  });

  it('has draggable elements for reordering', () => {
    render(<ProcessStepsInput {...defaultProps} />);
    
    const draggableElements = document.querySelectorAll('[draggable="true"]');
    expect(draggableElements.length).toBe(3); // One for each step
  });
});