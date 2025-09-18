import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import SingleApplication from '../SingleApplication';

describe('SingleApplication Component', () => {
  const mockApplication = {
    id: 1,
    first_name: 'John',
    last_name: 'Doe',
    loan_amount: 10000,
    loan_type: 'Business Loan',
    email: 'john@example.com',
    company: 'Test Company',
    date_created: '2021-08-10',
    expiry_date: '2021-12-02',
    avatar: 'avatar.jpg',
    loan_history: []
  };

  it('should render application data correctly', () => {
    render(<SingleApplication application={mockApplication} />);

    expect(screen.getByText('Test Company')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
  });

  it('should format currency correctly', () => {
    render(<SingleApplication application={mockApplication} />);

    // Should display as £10,000.00
    expect(screen.getByText('£10,000.00')).toBeInTheDocument();
  });

  it('should format dates correctly', () => {
    render(<SingleApplication application={mockApplication} />);

    // Should display as DD/MM/YYYY format
    expect(screen.getByText('10/08/2021')).toBeInTheDocument();
    expect(screen.getByText('02/12/2021')).toBeInTheDocument();
  });

  it('should render email as a clickable link', () => {
    render(<SingleApplication application={mockApplication} />);

    const emailLink = screen.getByRole('link', { name: 'john@example.com' });
    expect(emailLink).toBeInTheDocument();
    expect(emailLink).toHaveAttribute('href', 'mailto:john@example.com');
  });

  it('should handle Date objects for dates', () => {
    const applicationWithDateObjects = {
      ...mockApplication,
      date_created: new Date('2021-08-10'),
      expiry_date: new Date('2021-12-02')
    };

    render(<SingleApplication application={applicationWithDateObjects} />);

    expect(screen.getByText('10/08/2021')).toBeInTheDocument();
    expect(screen.getByText('02/12/2021')).toBeInTheDocument();
  });

  it('should handle missing dates gracefully', () => {
    const applicationWithMissingDates = {
      ...mockApplication,
      date_created: '',
      expiry_date: null
    };

    render(<SingleApplication application={applicationWithMissingDates} />);

    // Should not crash and should render other data
    expect(screen.getByText('Test Company')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });
});
